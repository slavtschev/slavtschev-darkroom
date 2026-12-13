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

/** A press that travels further than this is a drag, not a click. */
const DRAG = 10;
/** A drag further across than this is a swipe to the next version. */
const SWIPE = 48;

/**
 * Whether a click landed on the picture itself. A slide shows its whole
 * picture, contained, so the element is the size of the stage while the
 * picture inside it may not be: what counts is the drawn part.
 */
function onTheWork(event: MouseEvent): boolean {
  const media = (event.target as Element | null)?.closest('img, video');
  if (!(media instanceof HTMLImageElement || media instanceof HTMLVideoElement)) return false;

  const box = media.getBoundingClientRect();
  const natural =
    media instanceof HTMLImageElement
      ? { w: media.naturalWidth, h: media.naturalHeight }
      : { w: media.videoWidth, h: media.videoHeight };
  if (!natural.w || !natural.h || getComputedStyle(media).objectFit !== 'contain') return true;

  const scale = Math.min(box.width / natural.w, box.height / natural.h);
  const w = natural.w * scale;
  const h = natural.h * scale;
  const left = box.left + (box.width - w) / 2;
  const top = box.top + (box.height - h) / 2;
  return (
    event.clientX >= left &&
    event.clientX <= left + w &&
    event.clientY >= top &&
    event.clientY <= top + h
  );
}

class ViewerElement extends HTMLElement {
  #slides: HTMLElement[] = [];
  #thumbs: HTMLElement[] = [];
  #caption: HTMLElement | null = null;
  #alts: string[] = [];
  #counter: HTMLElement | null = null;
  #work: HTMLElement | null = null;
  #at = 0;

  /** Where a press on the stage began, to tell a swipe from a click. */
  #from: { x: number; y: number } | null = null;
  #dragged = false;

  #onDown = (event: PointerEvent) => {
    if (!event.isPrimary) return;
    this.#from = { x: event.clientX, y: event.clientY };
    this.#dragged = false;
  };

  /*
   * A swipe steps, as the canvas has it: more than 48px across, and clearly
   * more across than down, so scrolling the page on a phone is never read as
   * a step. Any press that travels more than 10px is a drag, not a click.
   */
  #onUp = (event: PointerEvent) => {
    const from = this.#from;
    this.#from = null;
    if (!from) return;
    const dx = event.clientX - from.x;
    const dy = event.clientY - from.y;
    if (Math.abs(dx) > DRAG || Math.abs(dy) > DRAG) this.#dragged = true;
    if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy) * 1.5) this.#step(dx < 0 ? 1 : -1);
  };

  #onCancel = () => {
    this.#from = null;
  };

  #onClick = (event: MouseEvent) => {
    const target = event.target as Element | null;

    /* The end of a swipe is not a click on what it ended over. */
    if (this.#dragged) {
      this.#dragged = false;
      if (target?.closest('[data-slides]')) return;
    }

    /*
     * A click on the bare stage, beside the work rather than on it, leaves —
     * the same as Escape: the layer closes, and a page has nothing to close.
     */
    if (target?.closest('[data-slides]') && !onTheWork(event)) {
      this.dispatchEvent(new CustomEvent(LEAVE, { bubbles: true }));
      return;
    }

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

    /* Clicks, keys and swipes are heard whatever the count: a single slide still closes. */
    this.addEventListener('click', this.#onClick);
    this.addEventListener('keydown', this.#onKey);
    this.#work?.addEventListener('pointerdown', this.#onDown);
    this.#work?.addEventListener('pointerup', this.#onUp);
    this.#work?.addEventListener('pointercancel', this.#onCancel);

    /* One slide is not a sequence: leave it as the page has it. */
    if (!this.#work || this.#slides.length < 2) return;

    this.#work.dataset['stepped'] = '';
    this.querySelector<HTMLElement>('[data-step]')?.removeAttribute('hidden');
    this.#show(0, { quiet: true });
  }

  disconnectedCallback(): void {
    this.removeEventListener('click', this.#onClick);
    this.removeEventListener('keydown', this.#onKey);
    this.#work?.removeEventListener('pointerdown', this.#onDown);
    this.#work?.removeEventListener('pointerup', this.#onUp);
    this.#work?.removeEventListener('pointercancel', this.#onCancel);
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
