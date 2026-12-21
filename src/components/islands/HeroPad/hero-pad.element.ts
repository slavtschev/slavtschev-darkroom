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
 *
 * Before any of that, once, when the pads are first seen: the example line
 * draws itself by hand while the system snaps it beside it, step by step,
 * and the pen comes to rest at its end — the intro in SnapPanes.dc.html.
 * Under reduced motion the line is simply there and the pen already rests.
 */
import { calm, define, hoverable, say, whenSeen } from '~/lib/island';
import { Pen } from '~/lib/pen';
import type { Point } from '~/lib/stroke';
import {
  CELL,
  COLUMNS,
  EXAMPLE,
  ROWS,
  ROWS_LEAST,
  WAVER,
  ease,
  gridPath,
  handLine,
  handPath,
  onPad,
  prefix,
  rules,
  snapLine,
  sysPath,
} from '~/lib/stroke';
import { pad as timing } from '~/lib/tokens';

const W = COLUMNS * CELL;

/** The room kept under the captions when the sheets are fitted to the window, in px. */
const FOOT = 32;

/** A line shorter than this, in px on screen, was a click or a slip. */
const SHORTEST = 24;

/** How far one arrow key moves the pen: a quarter cell, or a whole one with Shift. */
const NUDGE = CELL / 4;

const clamp = (v: number, hi: number): number => Math.max(0, Math.min(hi, v));

class HeroPadElement extends HTMLElement {
  #hand: SVGSVGElement | null = null;
  #handInk: SVGPathElement | null = null;
  #sysInk: SVGPathElement | null = null;
  #region: HTMLElement | null = null;
  #pen: Pen | null = null;

  /**
   * Every line the visitor has drawn, in pad units, in the order they drew
   * them; the last is the one under the pen. Empty means the example still
   * stands.
   *
   * A pad you can only draw on once is a demo, not a pad — a second stroke
   * used to wipe the first. Keeping them all is what lets someone actually
   * try the idea the hero is about, and the snapped side answers each new
   * line against the same grid.
   */
  #strokes: Point[][] = [];
  #drawing = false;
  /** The still of a drawn and a snapped line that the markup ships with. */
  #example = { hand: '', system: '', segments: 0 };
  #clear: HTMLButtonElement | null = null;
  /** Where the keyboard's pen is, between presses. */
  #caret: Point = [CELL, (ROWS * CELL) / 2];

  /** The pad as it stands: how many rows, how tall that is, and its rules. */
  #rows = ROWS;
  #h = ROWS * CELL;
  #xs: number[] = [];
  #ys: number[] = [];
  /** The example line on this pad, and where it ends. */
  #line: Point[] = [];
  /** Kept for measuring the hero line; making one per call is wasteful. */
  #paper: CanvasRenderingContext2D | null = null;
  #tip: HTMLElement | null = null;
  #frame = 0;
  #later = 0;
  #unsee: (() => void) | null = null;

  /**
   * §6.2: the Display line is measured to fit, and sized by its island.
   * This is that measurement. The page ships with an estimate from the
   * character count, which is all CSS can know; here the glyphs are
   * measured on a canvas and the estimate is replaced by the real width of
   * the longest line, in em. It is a ratio, so it holds at every width and
   * needs taking only once — and again when the webfont lands, because
   * until then the fallback's glyphs are the ones being measured.
   */
  #fitLine(): void {
    const hero = this.closest<HTMLElement>('.hero');
    const parts = hero ? [...hero.querySelectorAll<HTMLElement>('[data-part]')] : [];
    const line = parts[0]?.parentElement;
    if (!hero || !line) return;

    const paper = (this.#paper ??= document.createElement('canvas').getContext('2d'));
    if (!paper) return;

    const style = getComputedStyle(line);
    const PROBE = 100;
    paper.font = `${style.fontWeight} ${PROBE}px ${style.fontFamily}`;

    /* Tracking is a length at the current size; as em it is size-free. */
    const size = Number.parseFloat(style.fontSize) || 1;
    const tracking = (Number.parseFloat(style.letterSpacing) || 0) / size;

    let widest = 0;
    let characters = 0;
    for (const part of parts) {
      const words = part.textContent?.trim() ?? '';
      if (!words) continue;
      const em = paper.measureText(words).width / PROBE + tracking * (words.length - 1);
      if (em > widest) {
        widest = em;
        characters = words.length;
      }
    }
    if (widest <= 0 || characters <= 0) return;

    hero.style.setProperty('--type-fit-characters', String(characters));
    hero.style.setProperty('--type-fit-ratio', String(widest / characters));
  }

  /**
   * The sheets are as tall as the first screen allows, a whole row at a time,
   * so the pad and its captions are seen together. Stacked sheets are read by
   * scrolling anyway and keep every row.
   */
  #fitRows(): void {
    if (!this.#hand || this.#strokes.length > 0) return;

    const [first, second] = [...this.querySelectorAll('[data-pad]')];
    const beside =
      first && second && second.getBoundingClientRect().top === first.getBoundingClientRect().top;
    let rows = ROWS;
    if (first && beside) {
      const box = this.#hand.getBoundingClientRect();
      const under = first.getBoundingClientRect().height - box.height + FOOT;
      const room = window.innerHeight - (box.top + window.scrollY) - under;
      rows = Math.max(ROWS_LEAST, Math.min(ROWS, Math.floor(room / (box.width / COLUMNS))));
    }
    this.#lay(rows);
  }

  /** Lays the grid and the example out on a pad of this many rows. */
  #lay(rows: number): void {
    if (rows === this.#rows && this.#line.length > 0) return;
    this.#rows = rows;
    this.#h = rows * CELL;
    ({ xs: this.#xs, ys: this.#ys } = rules(W, this.#h, rows));
    this.#line = handLine(onPad(EXAMPLE, W, this.#h), 2.1, WAVER);
    this.#caret = [CELL, this.#h / 2];

    const snapped = snapLine(this.#line, this.#xs, this.#ys);
    this.#example = {
      hand: handPath(this.#line),
      system: sysPath(snapped),
      segments: snapped.length - 1,
    };
    for (const sheet of this.querySelectorAll('[data-sheet]')) {
      sheet.setAttribute('viewBox', `0 0 ${W} ${this.#h}`);
    }
    this.querySelector('[data-grid]')?.setAttribute('d', gridPath(this.#xs, this.#ys));

    /* A line already standing is redrawn; one still being introduced draws itself. */
    if ('resting' in this.dataset) {
      this.#still();
      this.#pen?.place(...this.#share(this.#end()));
    }
  }

  /** The example, whole, with its count. */
  #still(): void {
    this.#handInk?.setAttribute('d', this.#example.hand);
    this.#sysInk?.setAttribute('d', this.#example.system);
    this.#count(null, this.#example.segments);
  }

  #end(): Point {
    return this.#line[this.#line.length - 1] ?? [W, this.#h / 2];
  }

  #share([x, y]: Point): [number, number] {
    return [x / W, y / this.#h];
  }

  /** The captions count what goes in and what comes out. */
  #count(points: number | null, segments: number): void {
    const said = (n: number, one: string): string =>
      `${String(n).replace(/\B(?=(\d{3})+$)/g, '\u2009')} ${one}${n === 1 ? '' : 's'}`;
    const hand = this.querySelector('[data-points]');
    const system = this.querySelector('[data-segments]');
    if (hand) hand.textContent = points === null ? 'draw here' : said(points, 'point');
    if (system) system.textContent = said(Math.max(0, segments), 'segment');
  }

  /** The system's pen, at the head of its line; none when nothing is being drawn. */
  #head(at: Point | undefined): void {
    if (!this.#tip) return;
    this.#tip.toggleAttribute('data-on', Boolean(at));
    if (!at) return;
    const [u, v] = this.#share(at);
    this.#tip.style.left = `${u * 100}%`;
    this.#tip.style.top = `${v * 100}%`;
  }

  #refit = (): void => {
    this.#fitRows();
  };

  connectedCallback(): void {
    this.#hand = this.querySelector('[data-sheet="hand"]');
    this.#handInk = this.querySelector('[data-ink="hand"]');
    this.#sysInk = this.querySelector('[data-ink="system"]');
    this.#region = this.querySelector('[role="status"]');
    if (!this.#hand || !this.#handInk || !this.#sysInk) return;

    this.#clear = this.querySelector('[data-clear]');
    this.#clear?.addEventListener('click', () => {
      this.#wipe();
      this.#hand?.focus({ preventScroll: true });
    });

    this.#findPen();
    this.#tip = this.querySelector('[data-tip]');
    this.#fitLine();
    this.#lay(ROWS);
    this.#fitRows();
    /* Satoshi arriving changes every width, so measure again once it has. */
    document.fonts?.ready.then(() => {
      this.#fitLine();
      this.#fitRows();
    });
    window.addEventListener('resize', this.#refit);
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
    this.#hand.addEventListener('pointercancel', this.#cancel);
    this.#hand.addEventListener('pointerleave', this.#leave);
    this.#hand.addEventListener('pointerenter', this.#enter);
    this.#hand.addEventListener('focus', this.#focus);
    this.#hand.addEventListener('blur', this.#far);
    this.#hand.addEventListener('keydown', this.#key);

    this.#introduce();
  }

  /**
   * The intro. The still in the markup is cleared at once — the sheets are
   * still faded out at this point (`pad.sheets-delay`), so nothing is seen
   * to vanish — and drawn again from nothing once the pads are on screen
   * in a tab someone is looking at. Any drawing by the visitor ends it.
   */
  #introduce(): void {
    if (calm()) {
      this.#still();
      this.#rest();
      return;
    }
    this.#handInk?.setAttribute('d', '');
    this.#sysInk?.setAttribute('d', '');
    this.#unsee = whenSeen(
      this,
      () => {
        this.#unsee = null;
        const start = performance.now() + timing.wait;
        const tick = (now: number): void => {
          if (this.#strokes.length > 0) return;
          const t = Math.max(0, Math.min(1, (now - start) / timing.draw));
          if (t >= 1) {
            this.#still();
            this.#head(undefined);
            delete this.dataset['intro'];
            this.#later = window.setTimeout(() => this.#rest(), timing.rest);
            return;
          }
          const line = prefix(this.#line, ease(t));
          if (line.length >= 2) {
            const snapped = snapLine(line, this.#xs, this.#ys);
            this.#handInk?.setAttribute('d', handPath(line));
            this.#sysInk?.setAttribute('d', sysPath(snapped));
            this.#head(snapped[snapped.length - 1]);
            this.#count(null, snapped.length - 1);
            this.dataset['intro'] = '';
          }
          this.#frame = requestAnimationFrame(tick);
        };
        this.#frame = requestAnimationFrame(tick);
      },
      0.3,
    );
  }

  /** The intro is over, or was never played: the pen waits at the end of the line. */
  #rest(): void {
    if (this.#strokes.length > 0) return;
    this.dataset['resting'] = '';
    if ('near' in this.dataset) return;
    this.#wait();
  }

  /** With a mouse the pen waits alone; where nothing hovers, it says what to do. */
  #wait(): void {
    this.#pen?.place(...this.#share(this.#end()));
    this.#pen?.rest(hoverable() ? 'pen' : 'words');
    this.#pen?.show(true);
  }

  /**
   * The visitor has the pen: the intro stops where it is, and the pen stops
   * waiting at the example's end. Their line replaces the example anyway.
   */
  #takeOver(): void {
    cancelAnimationFrame(this.#frame);
    window.clearTimeout(this.#later);
    this.#unsee?.();
    this.#unsee = null;
    delete this.dataset['intro'];
    delete this.dataset['resting'];
    this.#head(undefined);
    this.#pen?.rest(null);
    if (!('near' in this.dataset)) this.#pen?.show(false);
  }

  disconnectedCallback(): void {
    this.#takeOver();
    this.#pen?.destroy();
    window.removeEventListener('resize', this.#refit);
    this.#hand?.removeEventListener('pointerdown', this.#down);
    this.#hand?.removeEventListener('pointermove', this.#move);
    this.#hand?.removeEventListener('pointerup', this.#up);
    this.#hand?.removeEventListener('pointercancel', this.#cancel);
    this.#hand?.removeEventListener('pointerleave', this.#leave);
    this.#hand?.removeEventListener('pointerenter', this.#enter);
    this.#hand?.removeEventListener('focus', this.#focus);
    this.#hand?.removeEventListener('blur', this.#far);
    this.#hand?.removeEventListener('keydown', this.#key);
  }

  /**
   * The pen and its words are already in the markup, hidden. All that is
   * needed here is to hold on to them and say what the gesture is called,
   * which depends on what the visitor is holding.
   */
  #findPen(): void {
    const cursor = this.querySelector<HTMLElement>('[data-cursor]');
    if (!cursor || !this.#hand) return;
    const words = cursor.querySelector('[data-words]');
    if (words) words.textContent = hoverable() ? 'Click and drag' : 'Touch and drag';
    this.#pen = new Pen(cursor, this.#hand);
  }

  /** Pad units from a pointer event, clamped to the sheet. */
  #at(event: PointerEvent): Point {
    const box = this.#hand!.getBoundingClientRect();
    return [
      clamp(((event.clientX - box.left) / box.width) * W, W),
      clamp(((event.clientY - box.top) / box.height) * this.#h, this.#h),
    ];
  }

  #down = (event: PointerEvent): void => {
    if (!this.#hand || event.button !== 0) return;
    event.preventDefault();
    this.#takeOver();
    this.#hand.setPointerCapture(event.pointerId);
    this.#drawing = true;
    this.dataset['drawing'] = '';
    this.#pen?.press(true);
    this.#strokes.push([this.#at(event)]);
    this.#render();
  };

  #move = (event: PointerEvent): void => {
    if (event.pointerType !== 'touch') this.#pen?.follow(event);
    if (!this.#drawing) return;

    const stroke = this.#strokes[this.#strokes.length - 1];
    if (!stroke) return;

    /* Samples closer than this say nothing the line does not already say. */
    const point = this.#at(event);
    const last = stroke[stroke.length - 1];
    if (last && Math.hypot(point[0] - last[0], point[1] - last[1]) < CELL / 12) return;
    stroke.push(point);
    this.#render();
  };

  #up = (): void => {
    if (!this.#drawing) return;
    this.#stop();
    /* A click, or a line too short to read, leaves the pad as it was. */
    if (this.#reach() < SHORTEST) this.#takeBack();
    else this.#render({ announce: true });
  };

  /** The browser took the gesture to scroll the page: the line was never meant. */
  #cancel = (): void => {
    if (!this.#drawing) return;
    this.#stop();
    this.#takeBack();
  };

  #stop(): void {
    this.#drawing = false;
    delete this.dataset['drawing'];
    this.#pen?.press(false);
    this.#head(undefined);
  }

  /** How long the line under the pen is, in px on screen. */
  #reach(): number {
    const stroke = this.#strokes[this.#strokes.length - 1] ?? [];
    let run = 0;
    for (let i = 1; i < stroke.length; i += 1) {
      run += Math.hypot(stroke[i]![0] - stroke[i - 1]![0], stroke[i]![1] - stroke[i - 1]![1]);
    }
    return (run * (this.#hand?.getBoundingClientRect().width ?? 0)) / W;
  }

  /** Drops the last line. With none left the example stands again. */
  #takeBack(): void {
    this.#strokes.pop();
    if (this.#strokes.length > 0) {
      this.#render();
      return;
    }
    this.#still();
    this.removeAttribute('data-drawn');
  }

  #enter = (event: PointerEvent): void => {
    /* A finger covers its own pen, so it is not given one. */
    if (event.pointerType === 'touch') return;
    this.#near();
    this.#pen?.follow(event);
  };

  #near = (): void => {
    this.dataset['near'] = '';
    this.#pen?.rest(null);
    this.#pen?.show(true);
  };

  /** The keyboard's pen starts where its line would. A press focuses too, and is not a key. */
  #focus = (): void => {
    if (!this.#hand?.matches(':focus-visible')) return;
    this.#near();
    this.#pen?.place(...this.#share(this.#caret));
  };

  #far = (): void => {
    if (this.#drawing || this.#hand?.matches(':hover')) return;
    this.#away();
  };

  #leave = (event: PointerEvent): void => {
    if (this.#drawing || event.pointerType === 'touch') return;
    /* Focus from the keyboard keeps the pen: the keyboard is still holding it. */
    if (this.#hand?.matches(':focus-visible')) this.#pen?.place(...this.#share(this.#caret));
    else this.#away();
  };

  #away(): void {
    delete this.dataset['near'];
    if ('resting' in this.dataset) this.#wait();
    else this.#pen?.show(false);
  }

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
      this.#takeOver();
      this.#wipe();
      return;
    }

    const move = by[event.key];
    if (!move) return;
    event.preventDefault();
    this.#takeOver();

    this.#caret = [clamp(this.#caret[0] + move[0], W), clamp(this.#caret[1] + move[1], this.#h)];
    this.#pen?.place(...this.#share(this.#caret));
    /* The arrows draw one continuous line; Enter starts a fresh pad. */
    const stroke = this.#strokes[this.#strokes.length - 1] ?? [];
    if (this.#strokes.length === 0) this.#strokes.push(stroke);
    stroke.push([...this.#caret] as unknown as Point);
    this.#render({ announce: true });
  };

  /**
   * Puts the pad back to the still it shipped with. The only way to lose a
   * line: nothing a visitor draws is thrown away by drawing again.
   */
  #wipe(): void {
    this.#strokes = [];
    this.#caret = [CELL, this.#h / 2];
    if ('near' in this.dataset) this.#pen?.place(...this.#share(this.#caret));
    this.#still();
    this.removeAttribute('data-drawn');
    say(this.#region, 'The pad is clear.');
  }

  #render({ announce = false }: { announce?: boolean } = {}): void {
    if (!this.#handInk || !this.#sysInk) return;

    const last = this.#strokes.length - 1;
    const hand: string[] = [];
    const system: string[] = [];
    let turns = 0;
    let points = 0;

    for (let i = 0; i <= last; i += 1) {
      const stroke = this.#strokes[i];
      if (!stroke || stroke.length < 2) continue;

      /*
       * The visitor's line gets no tremor added — their hand supplied it. The
       * smoothing in handLine is enough to take the sampling out, and the one
       * still under the pen keeps its own samples so it follows without lag.
       */
      const line = this.#drawing && i === last ? stroke : handLine(stroke, 2.1, WAVER / 3);
      hand.push(handPath(line));

      points += stroke.length;
      const snapped = snapLine(line, this.#xs, this.#ys);
      if (this.#drawing && i === last) this.#head(snapped[snapped.length - 1]);
      system.push(sysPath(snapped));
      turns += Math.max(0, snapped.length - 1);
    }

    if (hand.length === 0) {
      /* Nothing drawn yet, or just cleared: the example in the markup stands. */
      if (announce) say(this.#region, 'The pad is clear.');
      return;
    }

    /* Subpaths: one `d` carries every line, so the pads stay two elements. */
    this.#handInk.setAttribute('d', hand.join(' '));
    this.#sysInk.setAttribute('d', system.join(' '));
    this.setAttribute('data-drawn', '');
    this.#count(points, turns);

    if (!announce) return;

    const lines = hand.length;
    const many = lines > 1 ? `${lines} lines, ` : '';
    if (!calm()) {
      say(this.#region, `${many}snapped to ${turns} ${turns === 1 ? 'move' : 'moves'}.`);
    } else {
      say(this.#region, `${many}snapped to the grid.`);
    }
  }
}

define('dm-hero-pad', HeroPadElement);
