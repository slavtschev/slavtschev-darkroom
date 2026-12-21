/**
 * The closing invitation, upgraded: one word that changes in place.
 *
 * The line is complete in the HTML with its first word. This measures every
 * word in the type as set, holds the line at the height of its tallest
 * version, and then, every few seconds, lifts the word out, brings the next
 * one in, and moves the slot to the new word's width — one beat, eased, so
 * the space before the rest of the sentence is always a single space.
 *
 * The first time round it is quicker: someone who has just scrolled here sees
 * every word before they scroll on. Back at the first word it slows to its
 * regular pace and keeps to it, for as long as the page is open.
 *
 * It runs only while the line is on screen, holds still while a pointer is
 * over it, and does not start at all under reduced motion, where the first
 * word is the end state. Which word is going and which arriving is kept in
 * attributes, so the motion itself is CSS's business.
 */
import { cta } from '~/lib/tokens';

const still = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

class CtaElement extends HTMLElement {
  #words: string[] = [];
  #slot: HTMLElement | null = null;
  #line: HTMLElement | null = null;
  /** The two word cells: the one shown, and the one the next word goes into. */
  #cells: HTMLElement[] = [];
  #sizers: HTMLElement[] = [];
  #at = 0;
  #shown = 0;
  /** How many times the word has changed: the first round is the quick one. */
  #turns = 0;
  #timer = 0;
  #settle = 0;
  #running = false;
  #held = false;
  #seen: IntersectionObserver | null = null;
  #resized: ResizeObserver | null = null;

  connectedCallback(): void {
    if (still()) return;

    this.#slot = this.querySelector<HTMLElement>('[data-slot]');
    this.#line = this.querySelector<HTMLElement>('.line');
    this.#cells = [...this.querySelectorAll<HTMLElement>('[data-word]')];
    this.#sizers = [...this.querySelectorAll<HTMLElement>('[data-sizer]')];
    try {
      this.#words = JSON.parse(this.#slot?.dataset['turns'] ?? '[]') as string[];
    } catch {
      this.#words = [];
    }
    if (!this.#slot || !this.#line || this.#cells.length < 2 || this.#words.length < 2) return;

    this.#measure();
    this.dataset['live'] = '';

    this.addEventListener('pointerenter', this.#hold);
    this.addEventListener('pointerleave', this.#release);

    /* The type is fluid: a new width is a new set of word widths. */
    this.#resized = new ResizeObserver(() => this.#measure());
    this.#resized.observe(this);

    this.#seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) this.#start();
          else this.#stop();
        }
      },
      { threshold: 0.4 },
    );
    this.#seen.observe(this);
  }

  disconnectedCallback(): void {
    this.#stop();
    window.clearTimeout(this.#settle);
    this.#seen?.disconnect();
    this.#resized?.disconnect();
    this.removeEventListener('pointerenter', this.#hold);
    this.removeEventListener('pointerleave', this.#release);
  }

  #hold = (): void => {
    this.#held = true;
    this.#stop();
  };

  #release = (): void => {
    this.#held = false;
    this.#start();
  };

  #start(): void {
    if (this.#running || this.#held) return;
    this.#running = true;
    this.#timer = window.setTimeout(() => this.#turn(), this.#pause());
  }

  /** How long the word now showing stays. */
  #pause(): number {
    return this.#turns < this.#words.length ? cta.holdFirst : cta.hold;
  }

  #stop(): void {
    this.#running = false;
    window.clearTimeout(this.#timer);
  }

  #width(index: number): number {
    return this.#sizers[index]?.getBoundingClientRect().width ?? 0;
  }

  /**
   * Read each word's width, and the line's height with each word in it, then
   * hold the line at the tallest: on a narrow screen a longer word can take
   * the line onto another row, and the page under it must not jump when it
   * does.
   */
  #measure(): void {
    const slot = this.#slot;
    const line = this.#line;
    if (!slot || !line) return;

    slot.style.transition = 'none';
    line.style.minBlockSize = '';
    let tallest = 0;
    this.#words.forEach((_, index) => {
      slot.style.inlineSize = `${this.#width(index)}px`;
      tallest = Math.max(tallest, line.getBoundingClientRect().height);
    });
    line.style.minBlockSize = `${tallest}px`;
    slot.style.inlineSize = `${this.#width(this.#at)}px`;
    /* Read once so the reset width is laid out before the transition returns. */
    void slot.offsetWidth;
    slot.style.transition = '';
  }

  #turn(): void {
    if (!this.#running) return;
    const slot = this.#slot;
    const out = this.#cells[this.#shown];
    const into = this.#cells[1 - this.#shown];
    if (!slot || !out || !into) return;

    this.#turns += 1;
    this.#at = (this.#at + 1) % this.#words.length;
    into.textContent = this.#words[this.#at] ?? '';

    out.dataset['state'] = 'out';
    into.dataset['state'] = 'in';
    slot.style.inlineSize = `${this.#width(this.#at)}px`;
    this.#shown = 1 - this.#shown;

    /* Once the beat is over, the old cell is put away and the new one is simply on. */
    window.clearTimeout(this.#settle);
    this.#settle = window.setTimeout(() => {
      out.dataset['state'] = 'gone';
      into.dataset['state'] = 'on';
    }, cta.swap);

    this.#timer = window.setTimeout(() => this.#turn(), cta.swap + this.#pause());
  }
}

if (!customElements.get('dm-cta')) {
  customElements.define('dm-cta', CtaElement);
}
