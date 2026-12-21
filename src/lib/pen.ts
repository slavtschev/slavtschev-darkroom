/**
 * Moves a PenCursor over a stage.
 *
 * The pen is moved directly on every pointer event rather than through an
 * island's own drawing, so it never trails the hand. Its place is written as
 * a share of the stage, so a pen left resting stays put when the page is
 * resized.
 */
import { size } from '~/lib/tokens';

/** The label keeps this far from the edge before it changes sides, in px. */
const MARGIN = 4;

export class Pen {
  #cursor: HTMLElement;
  #stage: Element;
  #edge: Element;
  /** Where the pointer was last, in the window; null when nothing points. */
  #pointer: { x: number; y: number } | null = null;

  /** `edge` is what the label must stay inside, when that is wider than the stage. */
  constructor(cursor: HTMLElement, stage: Element, edge: Element = stage) {
    this.#cursor = cursor;
    this.#stage = stage;
    this.#edge = edge;
    window.addEventListener('scroll', this.#again, { passive: true });
  }

  destroy(): void {
    window.removeEventListener('scroll', this.#again);
  }

  show(on: boolean): void {
    this.#cursor.toggleAttribute('data-on', on);
    if (!on) this.#pointer = null;
  }

  press(on: boolean): void {
    this.#cursor.toggleAttribute('data-press', on);
  }

  /** Waiting for someone: `pen` alone, or with its `words` where nothing hovers. */
  rest(how: 'pen' | 'words' | null): void {
    if (how) this.#cursor.dataset['rest'] = how;
    else delete this.#cursor.dataset['rest'];
  }

  /** Under the pointer. */
  follow(event: PointerEvent): void {
    this.#pointer = { x: event.clientX, y: event.clientY };
    const box = this.#stage.getBoundingClientRect();
    this.#put((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
  }

  /** At a share of the stage, across and down. */
  place(u: number, v: number): void {
    this.#pointer = null;
    this.#put(u, v);
  }

  /* The page can scroll under a still pointer; the pen stays with the pointer. */
  #again = (): void => {
    if (!this.#pointer) return;
    const box = this.#stage.getBoundingClientRect();
    this.#put((this.#pointer.x - box.left) / box.width, (this.#pointer.y - box.top) / box.height);
  };

  #put(u: number, v: number): void {
    const box = this.#stage.getBoundingClientRect();
    this.#cursor.style.left = `${u * 100}%`;
    this.#cursor.style.top = `${v * 100}%`;

    /* The label goes on whichever side of the pen has room for it. */
    const tag = this.#cursor.lastElementChild as HTMLElement | null;
    const reach = box.left + u * box.width + size.penGap + (tag?.offsetWidth ?? 0);
    const right = this.#edge.getBoundingClientRect().right;
    if (reach > right - MARGIN) this.#cursor.dataset['side'] = 'left';
    else delete this.#cursor.dataset['side'];
  }
}
