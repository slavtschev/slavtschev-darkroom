/**
 * What every island needs, written once.
 *
 * An island is a custom element upgrading markup the server already rendered
 * (CLAUDE.md §7.4). These are the four things all of them do: ask whether
 * motion is wanted, ask whether there is a pointer that hovers, wait until
 * they are worth waking, and register themselves without tripping over a
 * second copy of the script.
 */

/** A media query, read safely: an old browser or a test harness may have none. */
function asks(query: string): boolean {
  try {
    return window.matchMedia(query).matches;
  } catch {
    return false;
  }
}

/**
 * The reader has asked for less motion. Nothing is hidden or withheld because
 * of it — an island shows its end state instead of travelling to it (§10.4).
 */
export const calm = (): boolean => asks('(prefers-reduced-motion: reduce)');

/**
 * There is a pointer that can hover: a mouse, not a finger. It decides which
 * invitation is shown, never whether something can be done at all — every
 * island has a pointer path, a touch path and a keyboard path (§9).
 */
export const hoverable = (): boolean => {
  try {
    return window.matchMedia('(hover: hover)').matches;
  } catch {
    /* No matchMedia: assume a mouse, which is the older browser's likelier case. */
    return true;
  }
};

/**
 * Run `then` the first time `el` is properly on screen and the tab is in
 * front, and never again.
 *
 * Islands wake late for two reasons. The cheap one is work: nothing is
 * computed for a hero nobody has scrolled to. The real one is that an
 * introduction playing out of sight has already been missed — it would be
 * over by the time the reader arrives, which is the same as never having
 * happened.
 *
 * Returns a function that calls the whole thing off.
 */
export function whenSeen(el: Element, then: () => void, ratio = 0.3): () => void {
  let done = false;
  let observer: IntersectionObserver | null = null;
  let onVisible: (() => void) | null = null;

  const stop = () => {
    observer?.disconnect();
    observer = null;
    if (onVisible) document.removeEventListener('visibilitychange', onVisible);
    onVisible = null;
  };

  const go = () => {
    if (done) return;
    /* On screen, but in a tab nobody is looking at: wait for them to come back. */
    if (document.visibilityState === 'hidden') {
      if (!onVisible) {
        onVisible = () => {
          if (document.visibilityState !== 'hidden') go();
        };
        document.addEventListener('visibilitychange', onVisible);
      }
      return;
    }
    done = true;
    stop();
    then();
  };

  if (!('IntersectionObserver' in window)) {
    go();
    return stop;
  }

  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= ratio)) go();
    },
    { threshold: [0, ratio, Math.min(1, ratio * 2)] },
  );
  observer.observe(el);
  return stop;
}

/**
 * Register an element once.
 *
 * Two pages can import the same module through different chunks, and a
 * re-registration is a thrown error that takes the rest of the script with it.
 */
export function define(name: string, element: CustomElementConstructor): void {
  if (!customElements.get(name)) customElements.define(name, element);
}

/**
 * Say something in the island's own live region.
 *
 * Every island has one (§7.4). Repeating the same words is a no-op: a region
 * whose text has not changed announces nothing anyway, and clearing it to
 * force a repeat makes a screen reader stutter.
 */
export function say(region: Element | null, words: string): void {
  if (!region || region.textContent === words) return;
  region.textContent = words;
}
