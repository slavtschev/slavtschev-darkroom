/**
 * Which navigation item a route belongs to.
 *
 * Every page under a section marks that section's nav item, but a page deeper
 * than the section's own index — a case study, a note, one piece — marks it
 * without claiming to *be* it: the link stays a link back to the section, and
 * `aria-current` says "true" rather than "page".
 */
import type { NavItem } from './settings';

export type NavState = {
  /** The `key` of the nav item this route sits under, if any. */
  current: string | null;
  /** True on a page below a section's own index. */
  deep: boolean;
};

/**
 * Case studies and notes are Work's; the viewer's own URLs are Pieces'. The
 * map is here rather than in `settings` because it is a fact about the routes,
 * not something to edit (CLAUDE.md §3.1).
 */
const SECTIONS: ReadonlyArray<{ prefix: string; key: string }> = [
  { prefix: '/work/', key: 'work' },
  { prefix: '/notes', key: 'work' },
  { prefix: '/pieces/', key: 'pieces' },
];

function normalise(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) return pathname.slice(0, -1);
  return pathname;
}

export function navStateFor(pathname: string, nav: readonly NavItem[]): NavState {
  const path = normalise(pathname);

  const exact = nav.find((item) => normalise(item.route) === path);
  if (exact) return { current: exact.key, deep: false };

  for (const section of SECTIONS) {
    if (path === normalise(section.prefix) || path.startsWith(section.prefix)) {
      return { current: section.key, deep: true };
    }
  }

  const under = nav.find((item) => item.route !== '/' && path.startsWith(`${item.route}/`));
  if (under) return { current: under.key, deep: true };

  return { current: null, deep: false };
}

export function sortedNav(nav: readonly NavItem[]): NavItem[] {
  return [...nav].sort((a, b) => a.order - b.order);
}
