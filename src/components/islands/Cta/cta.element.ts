/**
 * The closing invitation, upgraded: a typewriter on one word.
 *
 * The line is complete in the HTML with its first word. This takes that word
 * back a letter at a time, leaves the slot empty for a beat, types the next
 * word in, holds it, and goes round again. The slot's width was set by the
 * markup and is not touched here, so nothing around the word moves.
 *
 * It runs only while the line is on screen, holds still while a pointer is
 * over it, and does not start at all under reduced motion, where the first
 * word is the end state. The phase is kept in an attribute, so the caret's
 * blink is CSS's business, not this script's.
 */
import { cta } from '~/lib/tokens';

const still = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

type Phase = 'hold' | 'delete' | 'pause' | 'type';

class CtaElement extends HTMLElement {
  #words: string[] = [];
  #target: HTMLElement | null = null;
  /** The word being shown, or being typed towards. */
  #at = 0;
  /** How many of its letters are on screen. */
  #shown = 0;
  #phase: Phase = 'hold';
  #timer = 0;
  #running = false;
  #held = false;
  #seen: IntersectionObserver | null = null;

  connectedCallback(): void {
    if (still()) return;

    const slot = this.querySelector<HTMLElement>('[data-slot]');
    this.#target = this.querySelector<HTMLElement>('[data-typed]');
    try {
      this.#words = JSON.parse(slot?.dataset['turns'] ?? '[]') as string[];
    } catch {
      this.#words = [];
    }
    if (!this.#target || this.#words.length < 2) return;

    this.#shown = this.#words[0]?.length ?? 0;
    this.dataset['live'] = '';
    this.#set('hold');

    this.addEventListener('pointerenter', this.#hold);
    this.addEventListener('pointerleave', this.#release);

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
    this.#seen?.disconnect();
    this.#seen = null;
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
    /* Coming back to a held word gives it its whole hold again. */
    this.#later(this.#phase === 'hold' ? cta.hold : this.#beat());
  }

  #stop(): void {
    this.#running = false;
    window.clearTimeout(this.#timer);
    this.#timer = 0;
  }

  #later(ms: number): void {
    window.clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => this.#tick(), ms);
  }

  #set(phase: Phase): void {
    this.#phase = phase;
    this.dataset['phase'] = phase;
  }

  #beat(): number {
    if (this.#phase === 'delete') return cta.remove;
    if (this.#phase === 'pause') return cta.pause;
    if (this.#phase === 'type') return cta.type;
    return cta.hold;
  }

  #draw(): void {
    if (this.#target)
      this.#target.textContent = (this.#words[this.#at] ?? '').slice(0, this.#shown);
  }

  #tick(): void {
    if (!this.#running) return;
    const word = this.#words[this.#at] ?? '';

    switch (this.#phase) {
      case 'hold':
        this.#set('delete');
        break;
      case 'delete':
        this.#shown -= 1;
        this.#draw();
        if (this.#shown <= 0) this.#set('pause');
        break;
      case 'pause':
        this.#at = (this.#at + 1) % this.#words.length;
        this.#set('type');
        break;
      case 'type':
        this.#shown += 1;
        this.#draw();
        if (this.#shown >= word.length) this.#set('hold');
        break;
    }

    this.#later(this.#beat());
  }
}

if (!customElements.get('dm-cta')) {
  customElements.define('dm-cta', CtaElement);
}
