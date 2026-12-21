/**
 * ThreeSquares, upgraded: the squares can be moved.
 *
 * The page already shows them at rest, overlapping. This adds the gesture —
 * drag one, or focus it and use the arrow keys — and keeps the overlaps, the
 * phrases, the statement and the line under it true as the arrangement
 * changes. Everything about where things go is in `~/lib/squares`; this reads
 * the pointer and writes the boxes.
 *
 * A phrase is only shown where it fits, and whether it does is measured from
 * the words as they are actually set, never from a table of widths.
 */
import { calm, define, say } from '~/lib/island';
import { Pen } from '~/lib/pen';
import { breakpoint, motion } from '~/lib/tokens';
import type { Box, Measure, Place, Side, Spot, Stage } from '~/lib/squares';
import {
  NAMES,
  PAIRS,
  STEP,
  arrange,
  atRest,
  bands,
  boxOf,
  chooseBand,
  hold,
  lineFor,
  placePhrase,
  settle,
  stageFor,
  stateOf,
} from '~/lib/squares';

/** Shift moves a square six steps at once: a fifth of its side. */
const STRIDE = 6;

const KEYS: Record<string, Spot> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

class ThreeSquaresElement extends HTMLElement {
  #field: HTMLElement | null = null;
  #root: HTMLElement | null = null;
  #line: HTMLElement | null = null;
  #squares: HTMLElement[] = [];
  #pen: Pen | null = null;

  #stage: Stage | null = null;
  #spots: Spot[] = [];
  /** Back to front: the last one touched is on top, and stays above the rest. */
  #order = [0, 1, 2];
  #grab: { index: number; pointer: number; x: number; y: number } | null = null;
  #tween: { index: number; to: Spot; frame: number } | null = null;
  /** The part of its overlap each pair's phrase was in last. */
  #sides: (Side | null)[] = [null, null, null];

  #phrases: Record<string, string> = {};
  #states: Record<string, string> = {};
  #ruler: CanvasRenderingContext2D | null = null;
  #resized: ResizeObserver | null = null;

  connectedCallback(): void {
    this.#field = this.querySelector('[data-field]');
    this.#root = this.closest('.three');
    /*
     * By class, not by a data attribute: Text renders the element, and a
     * primitive that forwarded arbitrary attributes would be a primitive
     * pages could style through.
     */
    this.#line = this.#root?.querySelector('.line') ?? null;
    this.#squares = [...this.querySelectorAll<HTMLElement>('[data-square]')];
    if (!this.#field || this.#squares.length < 3) return;

    /* The words come off the page, never out of this file (§3.1). */
    this.#states = JSON.parse(this.dataset['states'] ?? '{}') as Record<string, string>;
    this.#phrases = JSON.parse(this.dataset['phrases'] ?? '{}') as Record<string, string>;

    for (const [index, square] of this.#squares.entries()) {
      /*
       * Each square is a control of its own: it can be reached by keyboard,
       * it says what it is and carries its own instructions. Three squares,
       * three stops — not one widget with a hidden mode.
       */
      square.tabIndex = 0;
      square.setAttribute('role', 'application');
      square.setAttribute(
        'aria-label',
        `${NAMES[index]}. A square you can move with the arrow keys, or drag. Hold Shift to move further.`,
      );
      if (this.#line?.id) square.setAttribute('aria-describedby', this.#line.id);
    }

    const cursor = this.querySelector<HTMLElement>('[data-cursor]');
    if (cursor) this.#pen = new Pen(cursor, this.#field, this.#root ?? this.#field);

    this.#field.addEventListener('pointerdown', this.#down);
    this.#field.addEventListener('pointermove', this.#move);
    this.#field.addEventListener('pointerup', this.#up);
    this.#field.addEventListener('pointercancel', this.#up);
    this.#field.addEventListener('pointerleave', this.#leave);
    this.#field.addEventListener('keydown', this.#key);

    this.dataset['live'] = '';
    this.#measure();
    this.#resized = new ResizeObserver(() => this.#measure());
    this.#resized.observe(this);
    /* Satoshi arriving changes which phrases fit. */
    document.fonts?.ready.then(() => this.#render());
  }

  disconnectedCallback(): void {
    this.#finish();
    this.#pen?.destroy();
    this.#resized?.disconnect();
    this.#field?.removeEventListener('pointerdown', this.#down);
    this.#field?.removeEventListener('pointermove', this.#move);
    this.#field?.removeEventListener('pointerup', this.#up);
    this.#field?.removeEventListener('pointercancel', this.#up);
    this.#field?.removeEventListener('pointerleave', this.#leave);
    this.#field?.removeEventListener('keydown', this.#key);
  }

  /** The stage follows its column; the squares keep their places unless the layout changes. */
  #measure(): void {
    if (!this.#field || !this.#root) return;
    const width = Math.round(this.#field.getBoundingClientRect().width);
    const row = this.#root.getBoundingClientRect().width;
    if (!width || (width === this.#stage?.width && this.#spots.length > 0)) return;

    const layout = row >= breakpoint.lg ? 'wide' : row >= breakpoint.sm ? 'row' : 'phone';
    const was = this.#stage?.phone;
    const stage = stageFor(width, layout);
    this.#stage = stage;
    if (was !== stage.phone) this.#spots = atRest(stage);
    this.#spots = this.#spots.map((spot) => hold(spot, stage));
    this.#field.style.blockSize = `${stage.height}px`;
    this.#render();
  }

  /* Pointer ------------------------------------------------------------- */

  #down = (event: PointerEvent): void => {
    const square = (event.target as Element).closest<HTMLElement>('[data-square]');
    if (event.button !== 0 || !square || this.#grab || !this.#stage || !this.#field) return;

    event.preventDefault();
    this.#finish();
    this.#field.setPointerCapture(event.pointerId);

    const index = Number(square.dataset['square']);
    const { side } = this.#stage;
    const spot = this.#spots[index]!;
    /* Grabbed where it was grabbed, so the square does not jump to the cursor. */
    this.#grab = {
      index,
      pointer: event.pointerId,
      x: event.clientX - spot.x * side,
      y: event.clientY - spot.y * side,
    };
    square.dataset['held'] = '';
    this.dataset['dragging'] = '';
    this.#toFront(index);
    this.#point(event, true);
    this.#pen?.press(true);
  };

  #move = (event: PointerEvent): void => {
    const grab = this.#grab;
    if (!grab) {
      this.#point(event, Boolean((event.target as Element).closest('[data-square]')));
      return;
    }
    if (grab.pointer !== event.pointerId || !this.#stage) return;
    this.#point(event, true);
    const { side } = this.#stage;
    this.#put(grab.index, {
      x: (event.clientX - grab.x) / side,
      y: (event.clientY - grab.y) / side,
    });
  };

  #up = (event: PointerEvent): void => {
    const grab = this.#grab;
    if (!grab || grab.pointer !== event.pointerId || !this.#stage) return;
    this.#grab = null;
    delete this.#squares[grab.index]?.dataset['held'];
    delete this.dataset['dragging'];
    this.#pen?.press(false);
    this.#glide(grab.index, settle(this.#spots[grab.index]!, this.#stage));
  };

  #leave = (event: PointerEvent): void => {
    if (!this.#grab) this.#point(event, false);
  };

  /** The pen is the cursor over a square, for a mouse. */
  #point(event: PointerEvent, over: boolean): void {
    if (event.pointerType === 'touch') return;
    this.toggleAttribute('data-pen', over);
    if (over) this.#pen?.follow(event);
    this.#pen?.show(over);
  }

  /* Keyboard ------------------------------------------------------------ */

  #key = (event: KeyboardEvent): void => {
    const square = (event.target as Element).closest<HTMLElement>('[data-square]');
    const way = KEYS[event.key];
    if (!square || !way || !this.#stage) return;

    event.preventDefault();
    this.#finish();
    const index = Number(square.dataset['square']);
    const by = event.shiftKey ? STEP * STRIDE : STEP;
    const { x, y } = this.#spots[index]!;
    this.#toFront(index);
    this.#glide(index, settle({ x: x + way.x * by, y: y + way.y * by }, this.#stage));
  };

  /* Moving -------------------------------------------------------------- */

  #toFront(index: number): void {
    this.#order = [...this.#order.filter((other) => other !== index), index];
    this.#squares.forEach((square, i) => {
      square.style.zIndex = String(this.#order.indexOf(i));
    });
  }

  #put(index: number, spot: Spot): void {
    if (!this.#stage) return;
    this.#spots[index] = hold(spot, this.#stage);
    this.#render();
  }

  /** To its place on the grid, over `motion.settle`. */
  #glide(index: number, to: Spot): void {
    const from = this.#spots[index]!;
    const near = Math.abs(from.x - to.x) < 1e-4 && Math.abs(from.y - to.y) < 1e-4;
    if (calm() || near) {
      this.#put(index, to);
      this.#announce();
      return;
    }

    const started = performance.now();
    const tick = (now: number): void => {
      if (!this.#tween) return;
      const t = Math.max(0, Math.min(1, (now - started) / motion.settle.duration));
      const e = 1 - (1 - t) ** 3;
      this.#put(index, { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e });
      if (t < 1) {
        this.#tween.frame = requestAnimationFrame(tick);
        return;
      }
      this.#tween = null;
      this.#announce();
    };
    this.#tween = { index, to, frame: requestAnimationFrame(tick) };
  }

  /** A square still settling is put where it was going, before anything else moves. */
  #finish(): void {
    const tween = this.#tween;
    if (!tween) return;
    cancelAnimationFrame(tween.frame);
    this.#tween = null;
    this.#put(tween.index, tween.to);
  }

  /* Drawing ------------------------------------------------------------- */

  /** Counts the lines a text takes, in the family it is set in. */
  #measurer(weight: number, size: number): Measure {
    this.#ruler ??= document.createElement('canvas').getContext('2d');
    const ruler = this.#ruler;
    if (!ruler) return () => 1;
    const font = `${weight} ${size}px ${getComputedStyle(this).fontFamily}`;

    return (text, width) => {
      ruler.font = font;
      const space = ruler.measureText(' ').width;
      let lines = 1;
      let run = 0;
      for (const word of text.split(' ')) {
        const w = ruler.measureText(word).width;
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
  }

  /** The names' boxes on the stage, so a phrase can keep clear of them. */
  #names(boxes: readonly Box[]): Box[] {
    return this.#squares.map((square, i) => {
      const name = square.querySelector<HTMLElement>('.name');
      const { x0, y0 } = boxes[i]!;
      const x = x0 + square.clientLeft + (name?.offsetLeft ?? 0);
      const y = y0 + square.clientTop + (name?.offsetTop ?? 0);
      return { x0: x, y0: y, x1: x + (name?.offsetWidth ?? 0), y1: y + (name?.offsetHeight ?? 0) };
    });
  }

  #render(): void {
    const stage = this.#stage;
    const field = this.#field;
    if (!stage || !field) return;

    const box = (node: HTMLElement | null, { x0, y0, x1, y1 }: Box): void => {
      if (!node) return;
      node.style.left = `${x0}px`;
      node.style.top = `${y0}px`;
      node.style.inlineSize = `${x1 - x0}px`;
      node.style.blockSize = `${y1 - y0}px`;
    };
    /* What is gone keeps its last box, and fades there. */
    const show = (node: HTMLElement | null, where: Box | null): void => {
      node?.toggleAttribute('data-on', Boolean(where));
      if (where) box(node, where);
    };
    const find = (selector: string): HTMLElement | null => field.querySelector(selector);

    const boxes = this.#spots.map((spot) => boxOf(spot, stage));
    const made = arrange(boxes);
    boxes.forEach((where, i) => {
      box(this.#squares[i] ?? null, where);
      box(find(`[data-ghost="${i}"]`), where);
    });
    made.pairs.forEach((where, i) => show(find(`[data-pair="${PAIRS[i]!.key}"]`), where));
    show(find('[data-middle]'), made.all);

    const over = find('[data-over]');
    over?.toggleAttribute('data-on', Boolean(made.all));
    if (over && made.all) {
      const { x0, y0, x1, y1 } = made.all;
      over.style.clipPath = `inset(${y0}px ${stage.width - x1}px ${stage.height - y1}px ${x0}px)`;
    }

    const say = (key: string, place: Place | null): void => {
      const node = find(`[data-phrase="${key}"]`);
      node?.toggleAttribute('data-on', Boolean(place));
      if (!node || !place) return;
      node.style.left = `${Math.round(place.x)}px`;
      node.style.top = `${Math.round(place.y)}px`;
      node.style.inlineSize = `${Math.round(place.w)}px`;
      node.style.blockSize = 'auto';
      node.style.padding = '0';
      node.style.fontSize = `${stage.type}px`;
    };
    const names = this.#names(boxes);
    const plain = this.#measurer(400, stage.type);
    made.pairs.forEach((where, i) => {
      const { key } = PAIRS[i]!;
      const from = where ? bands(where, made.all) : [];
      const text = this.#phrases[key] ?? '';
      const chosen = chooseBand(text, from, this.#sides[i] ?? null, stage, names, plain);
      this.#sides[i] = chosen?.side ?? null;
      say(key, chosen?.place ?? null);
    });
    const medium = this.#measurer(500, stage.type);
    say('all', made.all && placePhrase(this.#phrases['all'] ?? '', made.all, stage, names, medium));

    this.#root?.toggleAttribute('data-all', Boolean(made.all));
    const words = lineFor(made, this.#states);
    if (this.#line && words && this.#line.textContent?.trim() !== words) {
      this.#line.textContent = words;
      this.#line.dataset['turn'] = this.#line.dataset['turn'] === 'a' ? 'b' : 'a';
    }
  }

  /** What a screen reader is told once a square has come to rest. */
  #announce(): void {
    if (!this.#stage) return;
    const made = arrange(this.#spots.map((spot) => boxOf(spot, this.#stage!)));
    const crossing = made.pairs.flatMap((where, i) =>
      where ? [`${NAMES[PAIRS[i]!.of[0]]} and ${NAMES[PAIRS[i]!.of[1]]}`] : [],
    );
    const words =
      stateOf(made) === 'all'
        ? `All three overlap. ${this.#phrases['all'] ?? ''}`.trim()
        : crossing.length > 0
          ? `${crossing.join(', ')} overlap.`
          : 'The three squares are apart.';
    say(this.querySelector('[role="status"]'), words);
  }
}

define('dm-three-squares', ThreeSquaresElement);
