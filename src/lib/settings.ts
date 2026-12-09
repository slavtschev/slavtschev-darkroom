/**
 * The settings singleton, read once and shared.
 *
 * Every piece of chrome needs the same few values — the name, the navigation,
 * the address — so they are fetched here rather than in each component, and
 * each component takes what it needs as a prop. Components do not reach into
 * content themselves (CLAUDE.md §3.1).
 */
import { getEntry } from 'astro:content';

export async function getSettings() {
  const entry = await getEntry('settings', 'settings');
  if (!entry) {
    throw new Error(
      'src/content/settings.json is missing or failed its schema. The chrome cannot render without it.',
    );
  }
  return entry.data;
}

export type Settings = Awaited<ReturnType<typeof getSettings>>;
export type NavItem = Settings['nav'][number];
