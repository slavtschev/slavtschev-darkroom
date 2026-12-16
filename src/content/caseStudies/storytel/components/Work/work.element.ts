/**
 * The Storytel work stage, upgraded: one market, then every market.
 *
 * On connect the island measures the stage and takes the sheet over from the
 * stylesheet's layout, placing each placement and caption in percent of the
 * sheet, and draws the 24 ghost sheets of the field. "All markets" glides the
 * sheet into the field's middle cell; "One market" brings it back. Resizing
 * re-lays everything at once, without a glide.
 *
 * It zooms out by itself once per visit: when at least 40% of the stage has
 * been in view for a moment and the reader has not pressed either button.
 * Never under reduced motion, and never again after a press
 * (design/HANDOFF.md §6.3).
 */
import { calm, define, say } from '~/lib/island';
import { storytel } from '~/lib/tokens';
import { field, sheet, type Box } from './geometry';

const percent = (box: Box) =>
  `left:${box.left}%;top:${box.top}%;width:${box.width}%;height:${box.height}%`;
const pixels = (box: Box) =>
  `left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px`;

class StorytelWork extends HTMLElement {
  #ready = false;
  #all = false;
  #touched = false;
  #done = false;
  #width = 0;
  #timer = 0;
  #stage: HTMLElement | null = null;
  #sheet: HTMLElement | null = null;
  #ghosts: HTMLElement | null = null;
  #buttons: HTMLButtonElement[] = [];
  #views: HTMLElement[] = [];
  #count: HTMLElement | null = null;
  #said: HTMLElement | null = null;
  #resize: ResizeObserver | null = null;
  #seen: IntersectionObserver | null = null;

  connectedCallback(): void {
    if (this.#ready) return;
    this.#stage = this.querySelector('[data-stage]');
    this.#sheet = this.querySelector('[data-sheet]');
    this.#buttons = [...this.querySelectorAll<HTMLButtonElement>('[data-zoom]')];
    this.#views = [...this.querySelectorAll<HTMLElement>('[data-view]')];
    this.#count = this.querySelector('[data-count]');
    this.#said = this.querySelector('[data-said]');
    if (!this.#stage || !this.#sheet || this.#buttons.length !== 2) return;
    this.#ready = true;

    this.#ghosts = document.createElement('span');
    this.#ghosts.setAttribute('aria-hidden', 'true');
    this.#stage.prepend(this.#ghosts);

    this.#buttons.forEach((button) =>
      button.addEventListener('click', () => {
        this.#touched = true;
        this.#wait(false);
        this.#zoom(button.dataset.zoom === 'all');
      }),
    );

    this.#layout();
    if ('ResizeObserver' in window) {
      this.#resize = new ResizeObserver(() => this.#layout());
      this.#resize.observe(this.#stage);
    }
    if (!calm() && 'IntersectionObserver' in window) {
      this.#seen = new IntersectionObserver(
        (entries) => this.#wait(entries.some((e) => e.isIntersecting)),
        {
          threshold: storytel.work.seen,
        },
      );
      this.#seen.observe(this.#stage);
    }
  }

  disconnectedCallback(): void {
    this.#resize?.disconnect();
    this.#seen?.disconnect();
    window.clearTimeout(this.#timer);
  }

  /** In view and untouched: zoom out once, after a moment. Out of view: call it off. */
  #wait(inView: boolean): void {
    window.clearTimeout(this.#timer);
    this.#timer = 0;
    if (!inView || this.#touched || this.#done) return;
    this.#timer = window.setTimeout(() => {
      this.#done = true;
      if (!this.#touched) this.#zoom(true);
    }, storytel.work.wait);
  }

  #layout(): void {
    const stage = this.#stage!;
    const width = Math.round(stage.getBoundingClientRect().width);
    if (width <= 0 || width === this.#width) return;
    const first = this.#width === 0;
    this.#width = width;
    const { height, pieces } = sheet(width);
    const { middle, ghosts } = field(width, height, pieces);

    stage.toggleAttribute('data-still', !first);
    stage.style.setProperty('--local-stage-h', `${height}px`);
    for (const piece of pieces) {
      stage
        .querySelector<HTMLElement>(`[data-piece="${piece.id}"]`)
        ?.setAttribute('style', percent(piece.box));
      stage
        .querySelector<HTMLElement>(`[data-cap="${piece.id}"]`)
        ?.setAttribute('style', `left:${piece.caption.left}%;top:${piece.caption.top}%`);
    }
    this.#middle = middle;
    this.#full = { left: 0, top: 0, width, height };
    this.#sheet!.setAttribute('style', pixels(this.#all ? middle : this.#full));

    this.#ghosts!.replaceChildren(
      ...ghosts.map((ghost) => {
        const el = document.createElement('span');
        el.className = 'ghost';
        el.dataset.ring = String(ghost.ring);
        el.setAttribute('style', pixels(ghost.box));
        for (const { box, bar } of ghost.bars) {
          const outline = document.createElement('i');
          outline.setAttribute('style', percent(box));
          const line = document.createElement('b');
          line.setAttribute('style', `left:${bar.left}%;top:${bar.top}%;width:${bar.width}%`);
          el.append(outline, line);
        }
        return el;
      }),
    );
    stage.setAttribute('data-geom', '');
    /* Let the new geometry land before glides are allowed again. */
    requestAnimationFrame(() => requestAnimationFrame(() => stage.removeAttribute('data-still')));
  }

  #middle: Box = { left: 0, top: 0, width: 0, height: 0 };
  #full: Box = { left: 0, top: 0, width: 0, height: 0 };

  #zoom(all: boolean): void {
    if (all === this.#all) return;
    this.#all = all;
    const stage = this.#stage!;
    this.setAttribute('data-moved', '');
    stage.toggleAttribute('data-all', all);
    this.#sheet!.setAttribute('style', pixels(all ? this.#middle : this.#full));
    stage.setAttribute('aria-label', (all ? stage.dataset.labelAll : stage.dataset.labelOne) ?? '');
    this.#buttons.forEach((button) =>
      button.setAttribute('aria-pressed', String((button.dataset.zoom === 'all') === all)),
    );
    const key = all ? 'all' : 'one';
    let words = '';
    for (const view of this.#views) {
      const on = view.dataset.view === key;
      view.toggleAttribute('data-on', on);
      if (on) {
        if (this.#count) this.#count.textContent = view.dataset.countText ?? '';
        words = view.textContent?.replace(/\s+/g, ' ').trim() ?? '';
      }
    }
    say(this.#said, words);
  }
}

define('dm-storytel-work', StorytelWork);
