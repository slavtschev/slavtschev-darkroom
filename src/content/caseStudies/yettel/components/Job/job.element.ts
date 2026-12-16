/**
 * The Yettel job stage, upgraded: a step can be chosen.
 *
 * The stage is measured, and every picture and label on it is placed for that
 * size by `layout.ts` — again whenever the stage changes size. Choosing a step
 * fades the last step's work down and out and the new step's up and in, a
 * few at a time (`yettel.swap`, `yettel.swap-lag`). The meta line and the
 * caption follow, and the caption is the island's live region.
 *
 * Off-stage pictures are hidden from assistive technology, so a screen reader
 * hears the chosen step's work and nothing behind it.
 */
import { define } from '~/lib/island';
import { asset, campaign, geometry, process, template, type Box, type Tag } from './layout';

class YettelJob extends HTMLElement {
  #ready = false;
  #step = 0;
  #stage: HTMLElement | null = null;
  #options: HTMLButtonElement[] = [];
  #items: HTMLImageElement[] = [];
  #tags: HTMLElement[] = [];
  #meta: HTMLElement | null = null;
  #caption: HTMLElement | null = null;
  #observer: ResizeObserver | null = null;
  #size = { w: 0, h: 0 };

  connectedCallback(): void {
    if (this.#ready) return;
    this.#stage = this.querySelector('[data-stage]');
    this.#meta = this.querySelector('.meta');
    this.#caption = this.querySelector('[data-said]');
    this.#options = [...this.querySelectorAll<HTMLButtonElement>('.option')];
    this.#items = [...this.querySelectorAll<HTMLImageElement>('.item')];
    this.#tags = [...this.querySelectorAll<HTMLElement>('.tag')];
    if (!this.#stage || !this.#options.length) return;
    this.#ready = true;

    this.#options.forEach((option, i) => option.addEventListener('click', () => this.#choose(i)));

    this.#measure();
    if ('ResizeObserver' in window) {
      this.#observer = new ResizeObserver(() => this.#measure());
      this.#observer.observe(this.#stage);
    }
  }

  disconnectedCallback(): void {
    this.#observer?.disconnect();
  }

  #narrow(): boolean {
    if (!this.#stage) return false;
    return getComputedStyle(this.#stage).getPropertyValue('--local-narrow').trim() === '1';
  }

  #measure(): void {
    const stage = this.#stage;
    if (!stage || !stage.clientWidth) return;
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (w === this.#size.w && h === this.#size.h) return;
    this.#size = { w, h };
    this.#place(w, h, this.#narrow());
  }

  /** Put every picture and label where its step wants it, for this stage. */
  #place(sw: number, sh: number, narrow: boolean): void {
    const put = (el: HTMLElement, box: Box) => {
      el.style.left = `${box.x.toFixed(1)}px`;
      el.style.top = `${box.y.toFixed(1)}px`;
      el.style.width = `${box.w.toFixed(1)}px`;
      el.style.height = `${box.h.toFixed(1)}px`;
    };
    const ofStep = (n: number) => this.#items.filter((el) => el.dataset['step'] === String(n));
    const shape = (el: HTMLElement) => ({
      w: Number(el.dataset['w']) || 1,
      h: Number(el.dataset['h']) || 1,
    });

    const [one] = ofStep(0);
    if (one) put(one, asset(sw, sh, narrow));

    const formats = ofStep(1);
    template(formats.map(shape), sw, sh, narrow).forEach((box) => {
      const el = formats[box.index];
      if (!el) return;
      put(el, box);
      el.style.setProperty('--local-i', String(Math.min(box.index, 3)));
    });

    const tagsOf = (n: number) => this.#tags.filter((el) => el.dataset['step'] === String(n));
    const label = (tags: HTMLElement[], placed: Tag[]) => {
      placed.forEach((tag, i) => {
        const el = tags[i];
        if (!el) return;
        el.style.left = `${tag.x.toFixed(1)}px`;
        el.style.top = `${tag.y.toFixed(1)}px`;
        el.style.width = `${tag.w.toFixed(1)}px`;
        el.style.textAlign = tag.align;
      });
    };

    const ads = ofStep(2);
    const laid = campaign(
      ads.map((el, i) => ({ ...shape(el), label: String(i) })),
      sw,
      sh,
      narrow,
    );
    laid.boxes.forEach((box) => {
      const el = ads[box.index];
      if (!el) return;
      put(el, box);
      el.style.setProperty('--local-i', String(Math.min(box.index, 3)));
    });
    label(tagsOf(2), laid.tags);
    tagsOf(2).forEach((el) => {
      if (el.hasAttribute('data-arrow')) el.style.width = `${geometry(narrow).arrow}px`;
    });

    const views = ofStep(3);
    const shown = process(views.map(String), sw, sh, narrow);
    shown.boxes.forEach((box) => {
      const el = views[box.index];
      if (!el) return;
      put(el, box);
      el.style.setProperty('--local-i', String(box.index));
    });
    label(tagsOf(3), shown.tags);

    this.setAttribute('data-placed', '');
  }

  #choose(i: number): void {
    if (i === this.#step) return;
    this.#step = i;
    this.#options.forEach((option, n) => option.setAttribute('aria-pressed', String(n === i)));
    for (const el of [...this.#items, ...this.#tags]) {
      const on = el.dataset['step'] === String(i);
      el.toggleAttribute('data-on', on);
      if (el instanceof HTMLImageElement) {
        if (on) el.removeAttribute('aria-hidden');
        else el.setAttribute('aria-hidden', 'true');
      }
    }
    const option = this.#options[i];
    if (this.#meta && option) this.#meta.textContent = option.dataset['stepMeta'] ?? '';
    if (this.#caption && option) this.#caption.textContent = option.dataset['stepCaption'] ?? '';
  }
}

define('dm-yettel-job', YettelJob);
