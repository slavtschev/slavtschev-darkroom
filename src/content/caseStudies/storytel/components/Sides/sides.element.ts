/**
 * The Storytel two sides, upgraded: the switch and the flips show one side at
 * a time.
 *
 * The switch's pressed button follows the side being asked for at once; the
 * side on screen fades out, then the other rises in. If the switch was stuck
 * to the top of the window — the reader was deep inside a side — the page is
 * brought back so the new side starts right under it. Under reduced motion
 * the swap is a cut, and the page still comes back to the switch
 * (design/HANDOFF.md §6.4).
 */
import { calm, define, say } from '~/lib/island';
import { storytel } from '~/lib/tokens';

type Side = 'work' | 'system';

class StorytelSides extends HTMLElement {
  #ready = false;
  #shown: Side = 'work';
  #asked: Side = 'work';
  #timer = 0;
  #switch: HTMLElement | null = null;
  #intro: HTMLElement | null = null;
  #sides = new Map<Side, HTMLElement>();
  #said: HTMLElement | null = null;

  connectedCallback(): void {
    if (this.#ready) return;
    this.#switch = this.querySelector('[data-switch]');
    this.#intro = this.querySelector('[data-intro]');
    this.#said = this.querySelector('[data-said]');
    this.querySelectorAll<HTMLElement>('[data-side]').forEach((el) =>
      this.#sides.set(el.dataset.side as Side, el),
    );
    if (!this.#switch || !this.#intro || this.#sides.size !== 2) return;
    this.#ready = true;
    this.querySelectorAll<HTMLButtonElement>('[data-to], [data-flip]').forEach((button) =>
      button.addEventListener('click', () =>
        this.#go((button.dataset.to ?? button.dataset.flip) as Side),
      ),
    );
  }

  disconnectedCallback(): void {
    window.clearTimeout(this.#timer);
  }

  #go(side: Side): void {
    if (side === this.#asked) return;
    this.#asked = side;
    window.clearTimeout(this.#timer);
    this.#switch!.dataset.at = side;
    this.#switch!.querySelectorAll('[data-to]').forEach((button) =>
      button.setAttribute('aria-pressed', String((button as HTMLElement).dataset.to === side)),
    );
    say(this.#said, side === 'work' ? 'The work' : 'The system');

    const leaving = this.#sides.get(this.#shown)!;
    if (calm() || side === this.#shown) {
      this.#show(side, false);
      return;
    }
    leaving.setAttribute('data-leaving', '');
    this.#timer = window.setTimeout(() => this.#show(side, true), storytel.swapOut);
  }

  #show(side: Side, rise: boolean): void {
    this.#sides.forEach((el, key) => {
      el.removeAttribute('data-leaving');
      el.removeAttribute('data-arriving');
      el.hidden = key !== side;
    });
    this.#shown = side;
    const arriving = this.#sides.get(side)!;
    if (rise) {
      arriving.setAttribute('data-arriving', '');
      arriving.addEventListener('animationend', () => arriving.removeAttribute('data-arriving'), {
        once: true,
      });
    }
    /* Once the new side has its height: if the switch is stuck, bring it back to rest. */
    requestAnimationFrame(() => {
      const bottom = this.#intro!.getBoundingClientRect().bottom;
      if (bottom < 0) window.scrollBy(0, bottom - storytel.switchRest);
    });
  }
}

define('dm-storytel-sides', StorytelSides);
