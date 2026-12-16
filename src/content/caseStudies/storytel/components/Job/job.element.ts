/**
 * The Storytel job tabs, upgraded: choosing a tab opens its panel.
 *
 * Exactly one tab is pressed at a time, Adapt to begin with. Once a reader
 * has chosen, the element carries `data-chosen`, which lets the opened
 * panel's parts rise in; the first showing of the page stays still. The new
 * panel's heading is said in the island's live region.
 *
 * The tabs are pressed buttons rather than ARIA tabs, as designed
 * (design/HANDOFF.md, open question 13).
 */
import { define, say } from '~/lib/island';

class StorytelJob extends HTMLElement {
  #ready = false;
  #tabs: HTMLButtonElement[] = [];
  #panels: HTMLElement[] = [];
  #said: HTMLElement | null = null;

  connectedCallback(): void {
    if (this.#ready) return;
    this.#tabs = [...this.querySelectorAll<HTMLButtonElement>('[data-tab]')];
    this.#panels = [...this.querySelectorAll<HTMLElement>('[data-panel]')];
    this.#said = this.querySelector('[data-said]');
    if (!this.#tabs.length || this.#tabs.length !== this.#panels.length) return;
    this.#ready = true;
    this.#tabs.forEach((tab, i) => tab.addEventListener('click', () => this.#choose(i)));
  }

  #choose(i: number): void {
    if (this.#tabs[i]?.getAttribute('aria-pressed') === 'true') return;
    this.setAttribute('data-chosen', '');
    this.#tabs.forEach((tab, n) => tab.setAttribute('aria-pressed', String(n === i)));
    this.#panels.forEach((panel, n) => panel.toggleAttribute('data-on', n === i));
    const heading = this.#panels[i]?.querySelector('h3');
    say(this.#said, heading?.textContent?.trim() ?? '');
  }
}

define('dm-storytel-job', StorytelJob);
