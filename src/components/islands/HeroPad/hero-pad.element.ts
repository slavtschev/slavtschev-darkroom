/**
 * HeroPad, upgraded: the pad can be drawn on.
 *
 * The page already shows one line drawn and the same line snapped, worked out
 * at build time by the functions in `~/lib/stroke`. This replaces the example
 * with whatever the visitor draws, using those same functions — so the island
 * adds a gesture, not a second implementation of the idea.
 *
 * Draw with a pointer, or with the keyboard: arrows move the pen, and the
 * line follows it. Either way the snapped line answers at once, which is the
 * whole point — you do not press anything to see what the system made of
 * what you did.
 */
import { calm, define, hoverable, say } from '~/lib/island';
import type { Point } from '~/lib/stroke';
import { CELL, COLUMNS, ROWS, handLine, handPath, rules, snapLine, sysPath } from '~/lib/stroke';

const W = COLUMNS * CELL;
const H = ROWS * CELL;
const { xs, ys } = rules(W, H);

/** How far one arrow key moves the pen: a quarter cell, or a whole one with Shift. */
const NUDGE = CELL / 4;

const clamp = (v: number, hi: number): number => Math.max(0, Math.min(hi, v));

class HeroPadElement extends HTMLElement {
  #hand: SVGSVGElement | null = null;
  #handInk: SVGPathElement | null = null;
  #sysInk: SVGPathElement | null = null;
  #region: HTMLElement | null = null;
  #pen: SVGRectElement | null = null;
  #invite: SVGGElement | null = null;

  /** The visitor's line, in pad units. Empty means the example still stands. */
  #drawn: Point[] = [];
  #drawing = false;
  /** Where the keyboard's pen is, between presses. */
  #caret: Point = [CELL, H / 2];

  connectedCallback(): void {
    this.#hand = this.querySelector('[data-sheet="hand"]');
    this.#handInk = this.querySelector('[data-ink="hand"]');
    this.#sysInk = this.querySelector('[data-ink="system"]');
    this.#region = this.querySelector('[role="status"]');
    if (!this.#hand || !this.#handInk || !this.#sysInk) return;

    this.#findPen();
    this.dataset['live'] = '';

    /*
     * A sheet that can be drawn on is a control, so it is reachable and it
     * says what it is. Without this the gesture would exist for pointers
     * only, which is the thing §7.4 asks every island not to do.
     */
    this.#hand.tabIndex = 0;
    this.#hand.setAttribute('role', 'application');
    this.#hand.setAttribute(
      'aria-label',
      'A pad. Draw a line with the pointer, or hold an arrow key, and the same line appears snapped to the grid beside it.',
    );

    this.#hand.addEventListener('pointerdown', this.#down);
    this.#hand.addEventListener('pointermove', this.#move);
    this.#hand.addEventListener('pointerup', this.#up);
    this.#hand.addEventListener('pointercancel', this.#up);
    this.#hand.addEventListener('pointerleave', this.#leave);
    this.#hand.addEventListener('pointerenter', this.#near);
    this.#hand.addEventListener('focus', this.#near);
    this.#hand.addEventListener('blur', this.#far);
    this.#hand.addEventListener('keydown', this.#key);
  }

  disconnectedCallback(): void {
    this.#hand?.removeEventListener('pointerdown', this.#down);
    this.#hand?.removeEventListener('pointermove', this.#move);
    this.#hand?.removeEventListener('pointerup', this.#up);
    this.#hand?.removeEventListener('pointercancel', this.#up);
    this.#hand?.removeEventListener('pointerleave', this.#leave);
    this.#hand?.removeEventListener('pointerenter', this.#near);
    this.#hand?.removeEventListener('focus', this.#near);
    this.#hand?.removeEventListener('blur', this.#far);
    this.#hand?.removeEventListener('keydown', this.#key);
  }

  /**
   * The pen and its words are already in the markup, hidden. All that is
   * needed here is to hold on to them and say what the gesture is called,
   * which depends on what the visitor is holding.
   */
  #findPen(): void {
    this.#pen = this.querySelector('[data-pen]');
    this.#invite = this.querySelector('[data-pointer]');
    const words = this.querySelector('[data-words]');
    if (words) words.textContent = hoverable() ? 'Click and drag' : 'Touch and drag';
    this.#placePen(this.#caret);
  }

  /** Pad units from a pointer event, clamped to the sheet. */
  #at(event: PointerEvent): Point {
    const box = this.#hand!.getBoundingClientRect();
    return [
      clamp(((event.clientX - box.left) / box.width) * W, W),
      clamp(((event.clientY - box.top) / box.height) * H, H),
    ];
  }

  #down = (event: PointerEvent): void => {
    if (!this.#hand) return;
    event.preventDefault();
    this.#hand.setPointerCapture(event.pointerId);
    this.#drawing = true;
    this.dataset['drawing'] = '';
    this.#drawn = [this.#at(event)];
    this.#render();
  };

  #move = (event: PointerEvent): void => {
    const point = this.#at(event);
    this.#placePen(point);
    if (!this.#drawing) return;

    /* Samples closer than this say nothing the line does not already say. */
    const last = this.#drawn[this.#drawn.length - 1];
    if (last && Math.hypot(point[0] - last[0], point[1] - last[1]) < CELL / 12) return;
    this.#drawn.push(point);
    this.#render();
  };

  #up = (): void => {
    if (!this.#drawing) return;
    this.#drawing = false;
    delete this.dataset['drawing'];
    this.#render({ announce: true });
  };

  #near = (): void => {
    this.dataset['near'] = '';
  };

  #far = (): void => {
    if (!this.#drawing) delete this.dataset['near'];
  };

  #leave = (): void => {
    if (this.#drawing) return;
    /* Focus keeps the pen: the keyboard is still holding it. */
    if (document.activeElement !== this.#hand) delete this.dataset['near'];
    this.#placePen(this.#caret);
  };

  /**
   * The keyboard draws too: an arrow moves the pen and leaves a mark where it
   * went, Enter or Space starts again, so the whole gesture is available
   * without a pointer.
   */
  #key = (event: KeyboardEvent): void => {
    const step = event.shiftKey ? CELL : NUDGE;
    const by: Record<string, Point> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.#drawn = [];
      this.#caret = [CELL, H / 2];
      this.#placePen(this.#caret);
      this.#render({ announce: true });
      return;
    }

    const move = by[event.key];
    if (!move) return;
    event.preventDefault();

    this.#caret = [clamp(this.#caret[0] + move[0], W), clamp(this.#caret[1] + move[1], H)];
    this.#placePen(this.#caret);
    this.#drawn.push([...this.#caret] as unknown as Point);
    this.#render({ announce: true });
  };

  #placePen(point: Point): void {
    if (!this.#pen || !this.#invite) return;
    const size = this.#pen.getBBox().width || CELL / 4;
    this.#pen.setAttribute('x', String(point[0] - size / 2));
    this.#pen.setAttribute('y', String(point[1] - size / 2));

    /* The words go on whichever side of the pen has room left in the sheet. */
    const words = this.#invite.querySelector<SVGTextElement>('[data-words]');
    const plate = this.#invite.querySelector<SVGRectElement>('[data-plate]');
    if (!words || !plate) return;
    const box = words.getBBox();
    const pad = CELL / 10;
    const right = point[0] + size + box.width + pad * 2 <= W;
    const x = right ? point[0] + size : point[0] - size - box.width - pad * 2;
    words.setAttribute('x', String(x + pad));
    words.setAttribute('y', String(point[1] + box.height / 3));
    plate.setAttribute('x', String(x));
    plate.setAttribute('y', String(point[1] - box.height / 2 - pad / 2));
    plate.setAttribute('width', String(box.width + pad * 2));
    plate.setAttribute('height', String(box.height + pad));
  }

  #render({ announce = false }: { announce?: boolean } = {}): void {
    if (!this.#handInk || !this.#sysInk) return;

    if (this.#drawn.length < 2) {
      /* Nothing drawn yet, or just cleared: back to the example in the markup. */
      if (announce) say(this.#region, 'The pad is clear.');
      return;
    }

    /*
     * The visitor's line gets no tremor added — their hand supplied it. The
     * smoothing in handPath is enough to take the sampling out.
     */
    const line = this.#drawing ? this.#drawn : handLine(this.#drawn, 2.1, CELL / 220);
    this.#handInk.setAttribute('d', handPath(line));

    const snapped = snapLine(line, xs, ys);
    this.#sysInk.setAttribute('d', sysPath(snapped));

    if (announce && !calm()) {
      const turns = Math.max(0, snapped.length - 1);
      say(this.#region, `Your line, snapped to ${turns} ${turns === 1 ? 'move' : 'moves'}.`);
    } else if (announce) {
      say(this.#region, 'Your line, snapped to the grid.');
    }
  }
}

define('dm-hero-pad', HeroPadElement);
