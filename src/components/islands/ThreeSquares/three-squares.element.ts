/**
 * ThreeSquares, upgraded: the squares can be moved.
 *
 * The page already shows them at rest, overlapping, with every overlap worked
 * out at build time. This adds the gesture — drag one, or focus it and use
 * the arrow keys — and keeps the overlaps, the phrases, the statement and the
 * line under it true as the arrangement changes.
 *
 * Positions are kept in units of a square's side, so nothing has to be
 * recomputed on a resize: the stage is a ratio and the squares are
 * percentages of it.
 *
 * A phrase is only shown where it fits. The canvas this came from measured
 * the typeface once and carried a table of word widths; this measures the
 * words as they are actually set, because the typeface here is not settled
 * (CLAUDE.md §2) and a table for one family would quietly lie about another.
 */
import { calm, define, say } from '~/lib/island';
import { motion } from '~/lib/tokens';
import type { Rect, Spot } from '~/lib/squares';
import {
  NAMES,
  PAIRS,
  PHONE_V,
  STEP,
  U,
  V,
  arrange,
  atRest,
  bands,
  hold,
  lineFor,
  partsOf,
  settle,
  stateOf,
  styleOf,
} from '~/lib/squares';

/** Shift moves a square six steps at once: a fifth of its side. */
const STRIDE = 6;

type Measure = (text: string, width: number) => number;

/**
 * How many lines a phrase takes at a given width, or Infinity if a word in it
 * cannot fit at all.
 *
 * A phrase breaks after its comma — what it is, then what that makes — and
 * each part wraps on its own, which is why this counts them separately.
 */
function linesOf(text: string, width: number, measure: Measure): number {
  const parts = partsOf(text);
  let total = 0;
  for (const part of parts) {
    const n = measure(part, width);
    if (!Number.isFinite(n)) return Infinity;
    total += n;
  }
  return total;
}

class ThreeSquaresElement extends HTMLElement {
  #field: HTMLElement | null = null;
  #region: HTMLElement | null = null;
  #section: HTMLElement | null = null;
  #line: HTMLElement | null = null;

  #spots: Spot[] = [];
  #v = V;
  #held = -1;
  #grab: Spot = { x: 0, y: 0 };
  #frame = 0;

  /** Read off the page, so the words on the stage are the content's words. */
  #phrases: Record<string, string> = {};
  #states: Record<string, string> = {};

  #ruler: CanvasRenderingContext2D | null = null;

  connectedCallback(): void {
    this.#field = this.querySelector('[data-field]');
    this.#region = this.querySelector('[role="status"]');
    this.#section = this.closest('section');
    /*
     * By class, not by a data attribute: Text renders the element, and a
     * primitive that forwarded arbitrary attributes would be a primitive
     * pages could style through.
     */
    this.#line = this.#section?.querySelector('.line') ?? null;
    if (!this.#field) return;

    this.#read();
    this.#v = this.#phoneSized() ? PHONE_V : V;
    this.#spots = atRest(this.#v);

    for (const [index, square] of this.#squares().entries()) {
      /*
       * Each square is a control of its own: it can be reached by keyboard,
       * it says what it is and where it stands, and it carries its own
       * instructions. Three squares, three stops — not one widget with a
       * hidden mode.
       */
      square.tabIndex = 0;
      square.setAttribute('role', 'application');
      square.setAttribute(
        'aria-label',
        `${NAMES[index]}. A square you can move with the arrow keys, or drag. Hold Shift to move further.`,
      );
      /* The line under the statement reads the arrangement, so it describes
         every square: whatever you move, that line is the answer. */
      if (this.#line?.id) square.setAttribute('aria-describedby', this.#line.id);
      square.addEventListener('pointerdown', this.#down);
      /*
       * On the square, not on the stage: the square captures the pointer, so
       * every move after the press is delivered to it. Listening on the
       * stage would hear the press and then nothing.
       */
      square.addEventListener('pointermove', this.#move);
      square.addEventListener('pointerup', this.#up);
      square.addEventListener('pointercancel', this.#up);
      square.addEventListener('keydown', this.#key);
    }

    this.dataset['live'] = '';
    this.style.setProperty('--three-v', String(this.#v));
    this.#render();
  }

  disconnectedCallback(): void {
    for (const square of this.#squares()) {
      square.removeEventListener('pointerdown', this.#down);
      square.removeEventListener('pointermove', this.#move);
      square.removeEventListener('pointerup', this.#up);
      square.removeEventListener('pointercancel', this.#up);
      square.removeEventListener('keydown', this.#key);
    }
    cancelAnimationFrame(this.#frame);
  }

  #squares(): HTMLElement[] {
    return [...this.querySelectorAll<HTMLElement>('[data-square]')];
  }

  /** The words come off the page, never out of this file (§3.1). */
  #read(): void {
    const list = this.#section?.querySelectorAll('.phrases li');
    const keys = [...PAIRS.map((p) => p.key), 'all'];
    list?.forEach((item, index) => {
      const key = keys[index];
      if (key) this.#phrases[key] = item.textContent?.trim() ?? '';
    });

    /* The resting line is in the markup; the other three come with it. */
    this.#states = JSON.parse(this.dataset['states'] ?? '{}') as Record<string, string>;
  }

  /** A phone gets a taller stage, so a square can be pulled clear downwards. */
  #phoneSized(): boolean {
    return (this.#field?.getBoundingClientRect().width ?? 0) < 440;
  }

  /* Pointer ------------------------------------------------------------- */

  #at(event: PointerEvent): Spot {
    const box = this.#field!.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width) * U,
      y: ((event.clientY - box.top) / box.height) * this.#v,
    };
  }

  #down = (event: PointerEvent): void => {
    if (event.button !== 0) return;
    const square = (event.currentTarget as HTMLElement) ?? null;
    const index = Number(square.dataset['square']);
    if (!Number.isInteger(index)) return;

    event.preventDefault();
    square.setPointerCapture(event.pointerId);
    this.#held = index;
    square.dataset['held'] = '';
    /* Grabbed where it was grabbed, so the square does not jump to the cursor. */
    const where = this.#at(event);
    this.#grab = { x: where.x - this.#spots[index]!.x, y: where.y - this.#spots[index]!.y };
    this.#toFront(square);
  };

  #move = (event: PointerEvent): void => {
    if (this.#held < 0) return;
    const where = this.#at(event);
    this.#spots[this.#held] = hold(
      { x: where.x - this.#grab.x, y: where.y - this.#grab.y },
      this.#v,
    );
    this.#render();
  };

  #up = (): void => {
    if (this.#held < 0) return;
    const index = this.#held;
    this.#held = -1;
    this.#squares()[index]?.removeAttribute('data-held');
    this.#settleTo(index, settle(this.#spots[index]!, this.#v));
  };

  /** The square being moved comes to the front, so it is never lost under another. */
  #toFront(square: HTMLElement): void {
    for (const other of this.#squares()) other.style.zIndex = '';
    square.style.zIndex = '1';
  }

  /* Keyboard ------------------------------------------------------------ */

  #key = (event: KeyboardEvent): void => {
    const by = event.shiftKey ? STEP * STRIDE : STEP;
    const moves: Record<string, Spot> = {
      ArrowLeft: { x: -by, y: 0 },
      ArrowRight: { x: by, y: 0 },
      ArrowUp: { x: 0, y: -by },
      ArrowDown: { x: 0, y: by },
    };
    const move = moves[event.key];
    if (!move) return;

    event.preventDefault();
    const square = event.currentTarget as HTMLElement;
    const index = Number(square.dataset['square']);
    this.#toFront(square);
    /* Keys land on the grid as they go: there is nothing to settle after. */
    this.#spots[index] = settle(
      hold({ x: this.#spots[index]!.x + move.x, y: this.#spots[index]!.y + move.y }, this.#v),
      this.#v,
    );
    this.#render({ announce: true });
  };

  /* Settling ------------------------------------------------------------ */

  #settleTo(index: number, to: Spot): void {
    const from = this.#spots[index]!;
    const near = Math.abs(from.x - to.x) < 1e-4 && Math.abs(from.y - to.y) < 1e-4;

    if (calm() || near) {
      this.#spots[index] = to;
      this.#render({ announce: true });
      return;
    }

    const started = performance.now();
    const step = (now: number): void => {
      const t = Math.min(1, (now - started) / motion.settle.duration);
      const e = 1 - (1 - t) ** 3;
      this.#spots[index] = {
        x: from.x + (to.x - from.x) * e,
        y: from.y + (to.y - from.y) * e,
      };
      this.#render({ announce: t === 1 });
      if (t < 1) this.#frame = requestAnimationFrame(step);
    };
    this.#frame = requestAnimationFrame(step);
  }

  /* Drawing ------------------------------------------------------------- */

  /**
   * How a phrase is set, read off a real one: the font it is measured in, the
   * height of a line of it, and the room its own padding takes.
   */
  #how(): { measure: Measure; line: number; pad: number } {
    const sample = this.querySelector<HTMLElement>('[data-phrase]');
    const style = getComputedStyle(sample ?? this.#field!);
    const size = parseFloat(style.fontSize) || 15;
    const line = parseFloat(style.lineHeight) || size * 1.4;
    const pad = (parseFloat(style.paddingLeft) || 0) * 2;
    const font = `${style.fontStyle} ${style.fontWeight} ${size}px ${style.fontFamily}`;

    this.#ruler ??= document.createElement('canvas').getContext('2d');
    const ruler = this.#ruler;
    if (!ruler) return { measure: () => 1, line, pad };
    ruler.font = font;

    const measure: Measure = (text, width) => {
      const space = ruler.measureText(' ').width;
      let lines = 1;
      let run = 0;
      for (const word of text.split(/\s+/).filter(Boolean)) {
        const w = ruler.measureText(word).width;
        /* A word that cannot fit means the phrase cannot go here at all. */
        if (w > width) return Infinity;
        if (!run) run = w;
        else if (run + space + w <= width) run += space + w;
        else {
          lines += 1;
          run = w;
        }
      }
      return lines;
    };

    return { measure, line, pad };
  }

  #render({ announce = false }: { announce?: boolean } = {}): void {
    if (!this.#field) return;

    const made = arrange(this.#spots);
    const state = stateOf(made);

    for (const [index, square] of this.#squares().entries()) {
      square.setAttribute('style', styleOf({ ...this.#spots[index]!, w: 1, h: 1 }, this.#v));
      if (this.#held === index) square.style.zIndex = '1';
    }

    this.#paint(made);

    this.#section?.toggleAttribute('data-all', Boolean(made.all));
    const words = lineFor(made, this.#states);
    if (this.#line && words) this.#line.textContent = words;

    if (announce) say(this.#region, this.#sentence(made, state));
  }

  /** The overlaps, and the phrases that fit in them. */
  #paint(made: ReturnType<typeof arrange>): void {
    const { measure, line, pad } = this.#how();
    const box = this.#field!.getBoundingClientRect();
    /* One unit, in the pixels the phrases are measured in. */
    const unit = box.width / U;

    const show = (node: HTMLElement | null, rect: Rect | null): void => {
      if (!node) return;
      if (!rect) {
        node.removeAttribute('data-on');
        return;
      }
      node.setAttribute('data-on', '');
      node.setAttribute('style', styleOf(rect, this.#v));
    };

    /*
     * A phrase shows only where it fits: every word on a line of its own
     * width, and every line inside the band's height. Four lines of it in a
     * sliver reads as a mistake, so it is simply not shown there — the same
     * words are set properly in the list beside the stage either way.
     */
    const fits = (key: string, where: Rect | null): void => {
      const node = this.#field!.querySelector<HTMLElement>(`[data-phrase="${key}"]`);
      if (!node) return;

      const text = this.#phrases[key] ?? '';
      if (!where || !text) {
        show(node, null);
        return;
      }

      const taken = linesOf(text, where.w * unit - pad, measure);
      const room = Math.floor((where.h * unit - pad) / line);
      if (taken > room) {
        show(node, null);
        return;
      }

      /* Two lines, as the phrase is written: what it is, then what it makes. */
      node.replaceChildren(
        ...partsOf(text).map((part) => {
          const span = document.createElement('span');
          span.textContent = part;
          return span;
        }),
      );
      show(node, where);
    };

    made.pairs.forEach((rect, index) => {
      const key = PAIRS[index]!.key;
      show(this.#field!.querySelector<HTMLElement>(`[data-pair="${key}"]`), rect);
      /* The phrase goes in the largest part of the overlap the middle leaves. */
      fits(key, rect ? (bands(rect, made.all)[0] ?? rect) : null);
    });

    show(this.#field!.querySelector<HTMLElement>('[data-meet="all"]'), made.all);
    fits('all', made.all);
  }

  /** What a screen reader is told once a square has come to rest. */
  #sentence(made: ReturnType<typeof arrange>, state: string): string {
    if (state === 'all') return `All three overlap. ${this.#phrases['all'] ?? ''}`.trim();
    const crossing = made.pairs
      .map((rect, index) => (rect ? PAIRS[index]! : null))
      .filter((pair): pair is (typeof PAIRS)[number] => Boolean(pair))
      .map((pair) => `${NAMES[pair.of[0]]} and ${NAMES[pair.of[1]]}`);
    if (crossing.length === 0) return 'The three squares are apart.';
    return `${crossing.join(', ')} overlap.`;
  }
}

define('dm-three-squares', ThreeSquaresElement);
