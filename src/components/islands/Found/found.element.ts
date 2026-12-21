/**
 * Found, upgraded: the words are found one after another the first time the
 * passage is seen.
 *
 * The markup already has them in ink. All this does is take that back for the
 * length of the sequence — the passage faint, its words with it — and let CSS
 * put it right, word by word, then the rest of the passage. Written the
 * other way round — muted in the markup, inked by script — a reader with no
 * script would be left with a passage whose point had been removed.
 *
 * It happens once. Finding the same words again on every scroll past would
 * turn an argument into an ornament (CLAUDE.md §10.3).
 *
 * There is no live region here, and that is deliberate. The island reports no
 * state because it has none: every word is in the page from the start, in its
 * final colour, and a screen reader has already read the whole passage before
 * any of this runs. A region announcing "found" four times would be inventing
 * an event that only sighted readers are having.
 */
import { calm, define, whenSeen } from '~/lib/island';
import { found, motion } from '~/lib/tokens';

class FoundElement extends HTMLElement {
  #stopWatching: (() => void) | null = null;
  #timer = 0;

  connectedCallback(): void {
    /* Reduced motion gets the end state, which is what is already rendered. */
    if (calm()) return;

    this.#stopWatching = whenSeen(this, () => this.#find(), 0.3);
  }

  disconnectedCallback(): void {
    this.#stopWatching?.();
    window.clearTimeout(this.#timer);
  }

  #find(): void {
    const words = Number(this.dataset['count'] ?? 0);
    if (words === 0) return;

    this.dataset['finding'] = '';

    /*
     * Cleared once the last word has arrived, so nothing is left mid-animation
     * in the DOM and the ink is the markup's own again.
     */
    const over = found.wait + (words - 1) * found.step + motion.page.duration;
    this.#timer = window.setTimeout(() => delete this.dataset['finding'], over);
  }
}

define('dm-found', FoundElement);
