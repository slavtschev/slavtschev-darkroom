/**
 * The motion controller: one observer, for the whole site.
 *
 * A block opts in by carrying `data-rv` in its markup. Nothing is ever hidden
 * by the stylesheet alone — the hidden state is `data-rv="pre"`, which only
 * this script sets, and only for a block that is below the fold when the page
 * opens. So with no script, with reduced motion, or in print, every block is
 * simply there (CLAUDE.md §10.4).
 *
 * Blocks that come into view together follow each other by `motion.stagger`,
 * up to three steps, and the attribute is removed once a block has arrived so
 * nothing is left mid-transition in the DOM.
 */
import { motion } from '~/lib/tokens';

const MAX_STEPS = 3;
/** A block has to be this far down the window to be worth waiting for. */
const BELOW_FOLD = 0.94;

export function startReveals(): void {
  const w = window as Window & { __dmReveal?: boolean };
  if (w.__dmReveal) return;
  w.__dmReveal = true;

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const able = !calm && 'IntersectionObserver' in window;

  const clear = (el: HTMLElement) => {
    el.removeAttribute('data-rv');
    el.style.removeProperty('--local-rv-delay');
  };

  const arrive = (el: HTMLElement, delay: number) => {
    if (el.getAttribute('data-rv') !== 'pre') return;
    el.style.setProperty('--local-rv-delay', `${delay}ms`);
    el.setAttribute('data-rv', 'in');
    window.setTimeout(() => clear(el), motion.rise.duration + delay + motion.delay);
  };

  const waiting = new Set<HTMLElement>();

  const observer = able
    ? new IntersectionObserver(
        (entries) => {
          const hit = entries
            .filter((entry) => entry.isIntersecting)
            .map((entry) => entry.target as HTMLElement)
            /* Top to bottom, so a sequence reads down the page. */
            .sort((a, b) =>
              a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
            );
          hit.forEach((el, i) => {
            observer?.unobserve(el);
            waiting.delete(el);
            arrive(el, Math.min(i, MAX_STEPS) * motion.stagger);
          });
        },
        { rootMargin: '0px 0px -4% 0px', threshold: 0 },
      )
    : null;

  const take = (el: HTMLElement) => {
    if (el.getAttribute('data-rv') !== '') return;
    if (!observer) {
      clear(el);
      return;
    }
    const box = el.getBoundingClientRect();
    const viewport = window.innerHeight;
    const page = document.documentElement.scrollHeight;
    /*
     * Already on screen, already past, laid out to nothing, or on a page too
     * short to scroll: leave it alone. Only what the reader will actually
     * scroll to is worth animating.
     */
    if (
      box.bottom <= 0 ||
      box.top < viewport * BELOW_FOLD ||
      (box.width === 0 && box.height === 0) ||
      page <= viewport + 8
    ) {
      clear(el);
      return;
    }
    el.setAttribute('data-rv', 'pre');
    waiting.add(el);
    observer.observe(el);
  };

  const scan = (root: ParentNode) => {
    if (root instanceof HTMLElement && root.matches('[data-rv=""]')) take(root);
    root.querySelectorAll?.<HTMLElement>('[data-rv=""]').forEach(take);
  };

  scan(document.body);
  if (!observer) return;

  /* Sections rendered after first paint opt in the same way. */
  new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node instanceof HTMLElement) scan(node);
      }
    }
  }).observe(document.body, { childList: true, subtree: true });

  /*
   * At the very bottom of the page nothing may still be hidden — a block that
   * never quite crosses the margin would otherwise stay invisible for good.
   */
  window.addEventListener(
    'scroll',
    () => {
      if (waiting.size === 0) return;
      const root = document.documentElement;
      const bottom = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
      if (!bottom) return;
      [...waiting].forEach((el, i) => {
        observer.unobserve(el);
        waiting.delete(el);
        arrive(el, Math.min(i, MAX_STEPS) * motion.stagger);
      });
    },
    { passive: true },
  );
}
