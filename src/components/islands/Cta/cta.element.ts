/**
 * The closing invitation, upgraded.
 *
 * The sentence is already complete in the HTML. All this adds is the turn:
 * one slot at a time, in order, swaps its word for the next in its list.
 * Never two at once — the line stays a sentence you can read at any moment,
 * which is the difference between a treatment and a distraction.
 *
 * It turns only while it is on screen, holds still while a pointer is over
 * it, and does not start at all under reduced motion, where the words the
 * page shipped with are the end state and the line reads exactly as written.
 */
import { cta } from '~/lib/tokens';

const still = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

class CtaElement extends HTMLElement {
  #slots: HTMLElement[] = [];
  /** Which word each slot is showing. */
  #at: number[] = [];
  /** Whose turn it is next. */
  #turn = 0;
  #timer = 0;
  #seen: IntersectionObserver | null = null;
  #measure: ResizeObserver | null = null;
  #held = false;

  connectedCallback(): void {
    if (still()) return;

    this.#slots = Array.from(this.querySelectorAll<HTMLElement>('[data-slot]'));
    if (this.#slots.length === 0) return;
    this.#at = this.#slots.map(() => 0);

    /*
     * Stack the words only now. Until this attribute is set, each slot holds
     * one word in the flow and the sentence is spaced as written — which is
     * what a page with no script keeps.
     */
    this.dataset['live'] = '';
    for (const slot of this.#slots) this.#fit(slot);

    /* A different font size is a different set of widths. */
    this.#measure = new ResizeObserver(() => {
      for (const slot of this.#slots) this.#fit(slot);
    });
    this.#measure.observe(this);

    /*
     * A line nobody is looking at does not need to be turning, and a reader
     * who has stopped on it should be able to hold it still — that, and the
     * motion query above, are the whole of the control this needs. There is
     * nothing here to operate: no state a visitor can set, and nothing the
     * sentence will not say on its own if the script never runs.
     */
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
    this.#measure?.disconnect();
    this.#measure = null;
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
    if (this.#timer || this.#held) return;
    this.#timer = window.setInterval(() => this.#step(), cta.hold);
  }

  #stop(): void {
    if (!this.#timer) return;
    window.clearInterval(this.#timer);
    this.#timer = 0;
  }

  /** One slot moves on. */
  #step(): void {
    const i = this.#turn;
    this.#turn = (i + 1) % this.#slots.length;

    const slot = this.#slots[i];
    if (!slot) return;

    const words = Array.from(slot.querySelectorAll<HTMLElement>('[data-word]'));
    if (words.length < 2) return;

    const from = this.#at[i] ?? 0;
    const to = (from + 1) % words.length;
    const leaving = words[from];
    const arriving = words[to];
    if (!leaving || !arriving) return;

    /*
     * The arriving word joins the accessibility tree before the leaving one
     * leaves it, so for the length of the crossing the sentence has one verb
     * in that place — never two, and never none.
     */
    arriving.removeAttribute('aria-hidden');
    arriving.setAttribute('data-here', '');
    leaving.removeAttribute('data-here');
    leaving.setAttribute('aria-hidden', 'true');

    this.#at[i] = to;
    this.#fit(slot);
  }

  /**
   * The slot takes the width of the word showing, so the rest of the line
   * sits against it rather than behind a gap the length of the longest word.
   * The words are `max-content` inside, so each measures itself whatever the
   * cell is doing.
   */
  #fit(slot: HTMLElement): void {
    const here = slot.querySelector<HTMLElement>('[data-word][data-here]');
    if (!here) return;
    slot.style.setProperty('--local-w', `${here.getBoundingClientRect().width}px`);
  }
}

if (!customElements.get('dm-cta')) {
  customElements.define('dm-cta', CtaElement);
}
