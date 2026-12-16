/**
 * The Yettel hero's board, upgraded: a square can be chosen.
 *
 * Pointing at a square, focusing it or tapping it chooses it, and its
 * sentence replaces the callout's invitation. Nothing un-chooses: once the
 * board has been touched, one subject is always showing. Arrow keys walk the
 * board — left and right in reading order, up and down a whole row — and
 * moving focus chooses, so the keyboard path is the pointer path.
 *
 * The board arrives once, square by square from the bottom-left corner, if it
 * starts below the fold. One already on screen when the page opens is left
 * still, as the site's reveal leaves its blocks (src/lib/reveal.ts).
 */
import { calm, define, whenSeen } from '~/lib/island';

const LETTERS = 'ABC';
/** A board this far down the window is worth waiting for. */
const BELOW_FOLD = 0.94;

class YettelBoard extends HTMLElement {
  #ready = false;
  #active = -1;
  #swap: 'a' | 'b' = 'b';
  #cols = 3;
  #board: HTMLElement | null = null;
  #squares: HTMLButtonElement[] = [];
  #names: string[] = [];
  #lines: string[] = [];
  #live: HTMLElement | null = null;
  #top: HTMLElement | null = null;
  #words: HTMLElement | null = null;
  #observer: ResizeObserver | null = null;

  connectedCallback(): void {
    if (this.#ready) return;
    this.#board = this.querySelector('[data-board]');
    this.#squares = [...this.querySelectorAll<HTMLButtonElement>('.square')];
    this.#live = this.querySelector('[data-live]');
    this.#top = this.querySelector('[data-top]');
    this.#words = this.querySelector('[data-words]');
    if (!this.#board || !this.#live || !this.#top || !this.#words || !this.#squares.length) return;
    this.#ready = true;

    this.#names = this.#squares.map((sq) => sq.querySelector('.name')?.textContent?.trim() ?? '');
    this.#lines = [...this.querySelectorAll('[data-ghost] .words')].map(
      (el) => el.textContent?.trim() ?? '',
    );

    this.#squares.forEach((square, i) => {
      square.addEventListener('pointerenter', () => this.#pick(i));
      square.addEventListener('focus', () => this.#pick(i));
      square.addEventListener('click', () => this.#pick(i));
      square.addEventListener('keydown', (event) => this.#walk(event, i));
    });

    this.#layout();
    if ('ResizeObserver' in window) {
      this.#observer = new ResizeObserver(() => this.#layout());
      this.#observer.observe(this.#board);
    }

    this.#arrive();
  }

  disconnectedCallback(): void {
    this.#observer?.disconnect();
  }

  /** The board's coordinates depend on how many columns it has right now. */
  #coord(i: number): string {
    return `${LETTERS.charAt(i % this.#cols)}${Math.floor(i / this.#cols) + 1}`;
  }

  /** Read the arrangement the container query chose, and name the squares by it. */
  #layout(): void {
    if (!this.#board) return;
    const cols = Number(getComputedStyle(this.#board).getPropertyValue('--local-cols')) || 3;
    if (cols === this.#cols && this.#squares[0]?.dataset['named']) return;
    this.#cols = cols;
    this.#squares.forEach((square, i) => {
      square.setAttribute('aria-label', `${this.#coord(i)}, ${this.#names[i]}. ${this.#lines[i]}`);
      square.dataset['named'] = '';
    });
    if (this.#active >= 0 && this.#top) {
      this.#top.textContent = `${this.#coord(this.#active)} · ${this.#names[this.#active]}`;
    }
  }

  #pick(i: number): void {
    if (i === this.#active || !this.#live || !this.#top || !this.#words) return;
    this.#squares[this.#active]?.setAttribute('aria-pressed', 'false');
    this.#squares[i]?.setAttribute('aria-pressed', 'true');
    this.#active = i;
    this.#top.textContent = `${this.#coord(i)} · ${this.#names[i]}`;
    this.#words.textContent = this.#lines[i] ?? '';
    this.#live.setAttribute('data-on', '');
    if (!calm()) {
      this.#swap = this.#swap === 'a' ? 'b' : 'a';
      this.#live.setAttribute('data-swap', this.#swap);
    }
  }

  #walk(event: KeyboardEvent, i: number): void {
    const moves: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: this.#cols,
      ArrowUp: -this.#cols,
    };
    const by = moves[event.key];
    if (by === undefined) return;
    const next = i + by;
    /* At an edge nothing happens: the board does not wrap. */
    if (next < 0 || next >= this.#squares.length) return;
    event.preventDefault();
    this.#squares[next]?.focus();
  }

  #arrive(): void {
    const board = this.#board;
    if (!board || calm()) return;
    if (board.getBoundingClientRect().top < window.innerHeight * BELOW_FOLD) return;
    board.setAttribute('data-arrive', 'pre');
    whenSeen(board, () => board.setAttribute('data-arrive', 'in'), 0.2);
  }
}

define('dm-yettel-board', YettelBoard);
