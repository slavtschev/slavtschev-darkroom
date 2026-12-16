/**
 * The Yettel TV tiles, upgraded: choosing one shows its kind of creative.
 *
 * Exactly one tile is chosen at a time, the first to begin with. The change is
 * a cut, not a transition — the design has none — and what the new panel is
 * for is said in the island's live region, so a screen reader hears the
 * switch without being read the whole panel.
 *
 * The tiles are pressed buttons rather than ARIA tabs, as designed
 * (design/HANDOFF.md, open question 7), so they are each a Tab stop.
 */
import { define, say } from '~/lib/island';

class YettelTv extends HTMLElement {
  #ready = false;
  #tiles: HTMLButtonElement[] = [];
  #panels: HTMLElement[] = [];
  #said: HTMLElement | null = null;

  connectedCallback(): void {
    if (this.#ready) return;
    this.#tiles = [...this.querySelectorAll<HTMLButtonElement>('.tile')];
    this.#panels = [...this.querySelectorAll<HTMLElement>('[data-panel]')];
    this.#said = this.querySelector('[data-said]');
    if (!this.#tiles.length || !this.#panels.length) return;
    this.#ready = true;
    this.#tiles.forEach((tile, i) => tile.addEventListener('click', () => this.#choose(i)));
  }

  #choose(i: number): void {
    this.#tiles.forEach((tile, n) => tile.setAttribute('aria-pressed', String(n === i)));
    this.#panels.forEach((panel, n) => {
      panel.hidden = n !== i;
    });
    const lede = this.#panels[i]?.querySelector('.lede');
    say(this.#said, lede?.textContent?.trim() ?? '');
  }
}

define('dm-yettel-tv', YettelTv);
