/**
 * The viewer, upgraded: one slide at a time.
 *
 * With no script, a piece is a page with its slides down it, which is a
 * perfectly good way to look at four pictures. What the script adds is the
 * way the work was meant to be read — one version in front of you, the next
 * a key away — and it adds it by stacking the slides that are already there,
 * not by rebuilding them.
 *
 * Arrow keys step. Escape asks whatever opened this to close it, which on the
 * board is the layer and on the piece's own page is nothing at all: there,
 * the way out is the link that was always in the markup.
 *
 * The same element runs in both places, so there is one stepper to get right.
 */
import { calm, define } from '~/lib/island';

/** Raised when Escape is pressed, for whoever opened the viewer. */
export const LEAVE = 'dm-viewer:leave';

class ViewerElement extends HTMLElement {
  #slides: HTMLElement[] = [];
  #thumbs: HTMLElement[] = [];
  #caption: HTMLElement | null = null;
  #alts: string[] = [];
  #counter: HTMLElement | null = null;
  #work: HTMLElement | null = null;
  #at = 0;

  #onClick = (event: MouseEvent) => {
    const target = event.target as Element | null;

    const button = target?.closest<HTMLElement>('[data-go]');
    if (button) {
      this.#step(Number(button.dataset['go'] ?? 0));
      return;
    }

    /*
     * A thumbnail is a link to its slide, which is how it works with no
     * script. Here there is a stage, so it steps that instead of jumping
     * the page — and the href stays, so a middle-click still opens it.
     */
    const thumb = target?.closest<HTMLElement>('[data-thumb]');
    if (thumb) {
      event.preventDefault();
      this.#show(Number(thumb.dataset['to'] ?? 0));
    }
  };

  #onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      /* Not handled here: the layer owns closing, and a page has nothing to close. */
      this.dispatchEvent(new CustomEvent(LEAVE, { bubbles: true }));
      return;
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.#step(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.#step(-1);
    }
  };

  connectedCallback(): void {
    this.#work = this.querySelector('[data-slides]');
    this.#slides = [...this.querySelectorAll<HTMLElement>('[data-slide]')];
    this.#caption = this.querySelector('[data-caption]');
    this.#counter = this.querySelector('[data-at-label]');
    this.#thumbs = [...this.querySelectorAll<HTMLElement>('[data-thumb]')];
    /* The caption is the slide's own description, as the canvas has it. */
    this.#alts = this.#slides.map((slide) => slide.querySelector('img')?.alt ?? '');

    /* One slide is not a sequence: leave it as the page has it. */
    if (!this.#work || this.#slides.length < 2) return;

    this.#work.dataset['stepped'] = '';
    this.querySelector<HTMLElement>('[data-step]')?.removeAttribute('hidden');
    this.addEventListener('click', this.#onClick);
    this.addEventListener('keydown', this.#onKey);
    this.#show(0, { quiet: true });
  }

  disconnectedCallback(): void {
    this.removeEventListener('click', this.#onClick);
    this.removeEventListener('keydown', this.#onKey);
  }

  /** The slide being looked at, for whoever opened the viewer. */
  get at(): number {
    return this.#at;
  }

  #step(by: number): void {
    const count = this.#slides.length;
    if (count < 2 || by === 0) return;
    /* It wraps: the last version leads back to the first, which is how you
       compare the two ends of a piece without walking back through it. */
    this.#show((this.#at + by + count) % count);
  }

  #show(index: number, { quiet = false }: { quiet?: boolean } = {}): void {
    this.#at = index;
    this.#slides.forEach((slide, at) => {
      slide.toggleAttribute('data-here', at === index);
    });

    this.#thumbs.forEach((thumb, at) => {
      if (at === index) thumb.setAttribute('aria-current', 'true');
      else thumb.removeAttribute('aria-current');
    });

    /* The chosen thumbnail is brought into the strip's view, not the page's. */
    this.#thumbs[index]?.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
      behavior: calm() ? 'auto' : 'smooth',
    });

    if (this.#work) this.#work.dataset['at'] = String(index);

    if (this.#counter) this.#counter.textContent = String(index + 1);
    /* The caption is a polite live region, so changing it is the announcement. */
    if (this.#caption) this.#caption.textContent = this.#alts[index] || `Slide ${index + 1}`;

    /*
     * The slide that is now in front is what a keyboard should land on next,
     * but only when the step came from a key or a button — never on arrival,
     * which would drag the page to the viewer before anyone asked for it.
     */
    if (!quiet && !calm()) {
      this.#slides[index]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  /** Used by the layer when it opens on a slide other than the first. */
  showSlide(index: number): void {
    if (index >= 0 && index < this.#slides.length) this.#show(index, { quiet: true });
  }
}

define('dm-viewer', ViewerElement);
