/**
 * The Storytel lens, upgraded: a square viewfinder that shows the system
 * under the frame, and the questions hidden in it.
 *
 * A mouse moves the lens by hovering; a finger, by pressing and dragging. The
 * lens follows with no delay while it is being moved and glides when it is
 * sent (a part picked below the frame). Whenever its centre is over one of the
 * seven parts, that part is active and counts as found; all seven found
 * brings up the last question. One update per animation frame.
 *
 * Every part has a button, so a keyboard or a screen reader reaches each
 * question without the frame, which is hidden from them. What a part asks is
 * said in the island's live region (design/HANDOFF.md §6.6).
 */
import { define, say } from '~/lib/island';
import { parts } from '../../content';

type Part = (typeof parts)[number];

class StorytelLens extends HTMLElement {
  #ready = false;
  #frame: HTMLElement | null = null;
  #start = { x: 66, y: 38 };
  #at = { x: 66, y: 38 };
  #follow = false;
  #whole = false;
  #active = '';
  #found = new Set<string>();
  #queued: { x: number; y: number; follow: boolean } | null = null;
  #frameRequest = 0;
  #said: HTMLElement | null = null;

  connectedCallback(): void {
    if (this.#ready) return;
    this.#frame = this.querySelector('[data-frame]');
    this.#said = this.querySelector('[data-said]');
    if (!this.#frame) return;
    this.#ready = true;
    this.#start = {
      x: Number(this.#frame.dataset.startX ?? 66),
      y: Number(this.#frame.dataset.startY ?? 38),
    };
    this.#at = { ...this.#start };

    const frame = this.#frame;
    frame.addEventListener('pointermove', (event) =>
      this.#point(event, event.pointerType !== 'touch'),
    );
    frame.addEventListener('pointerdown', (event) => this.#point(event, false));
    frame.addEventListener('pointerleave', () => {
      if (!this.#follow) return;
      this.#follow = false;
      this.#render();
    });

    this.querySelectorAll<HTMLButtonElement>('button[data-part]').forEach((button) =>
      button.addEventListener('click', () => {
        const part = parts.find((p) => p.id === button.dataset.part);
        if (part) this.#pick(part);
      }),
    );
    this.querySelector('button[data-whole]')?.addEventListener('click', () => {
      this.#whole = !this.#whole;
      this.#render();
    });
    this.querySelector('[data-reset]')?.addEventListener('click', () => this.#reset());
  }

  disconnectedCallback(): void {
    if (this.#frameRequest) cancelAnimationFrame(this.#frameRequest);
  }

  /** The part whose rectangle holds this point, with the design's bit of slack. */
  #hit(x: number, y: number): Part | undefined {
    return parts.find(
      (p) => x >= p.x - 1 && x <= p.x + p.w + 1 && y >= p.y - 1.5 && y <= p.y + p.h + 1.5,
    );
  }

  #point(event: PointerEvent, follow: boolean): void {
    const rect = this.#frame!.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
    this.#queued = { x, y, follow };
    if (this.#frameRequest) return;
    this.#frameRequest = requestAnimationFrame(() => {
      this.#frameRequest = 0;
      const queued = this.#queued;
      if (!queued) return;
      this.#at = { x: Math.round(queued.x * 10) / 10, y: Math.round(queued.y * 10) / 10 };
      this.#follow = queued.follow;
      const hit = this.#hit(queued.x, queued.y);
      if (hit) this.#find(hit);
      this.#render();
    });
  }

  #pick(part: Part): void {
    this.#at = { x: part.x + part.w / 2, y: part.y + part.h / 2 };
    this.#follow = false;
    this.#find(part);
    this.#render();
  }

  #find(part: Part): void {
    if (part.id === this.#active && this.#found.has(part.id)) return;
    this.#active = part.id;
    const first = !this.#found.has(part.id);
    this.#found.add(part.id);
    const all = this.#found.size === parts.length;
    say(
      this.#said,
      `${part.name}: ${part.question}` +
        (first && all
          ? ' All seven found. The last question: Which decisions still require a human?'
          : ''),
    );
  }

  #reset(): void {
    this.#found.clear();
    this.#active = '';
    this.#at = { ...this.#start };
    this.#follow = false;
    this.#whole = false;
    say(this.#said, 'Started over. No questions found.');
    this.#render();
  }

  #render(): void {
    const frame = this.#frame!;
    frame.style.setProperty('--local-lx', String(this.#at.x));
    frame.style.setProperty('--local-ly', String(this.#at.y));
    frame.toggleAttribute('data-follow', this.#follow);
    frame.toggleAttribute('data-whole', this.#whole);

    this.querySelectorAll<HTMLElement>('.s[data-part]').forEach((el) =>
      el.toggleAttribute('data-on', el.dataset.part === this.#active),
    );
    this.querySelectorAll<HTMLButtonElement>('button[data-part]').forEach((button) => {
      const id = button.dataset.part ?? '';
      button.setAttribute('aria-pressed', String(id === this.#active));
      button.toggleAttribute('data-found', this.#found.has(id));
    });
    this.querySelectorAll<HTMLElement>('[data-dot]').forEach((dot) =>
      dot.toggleAttribute('data-found', this.#found.has(dot.dataset.dot ?? '')),
    );
    const count = this.querySelector('[data-found-count]');
    if (count) count.textContent = String(this.#found.size);

    /*
     * The button, by its tag: the frame carries `data-whole` too, as its state,
     * and comes first. Asking for the attribute alone found the frame, and the
     * label below then replaced the whole drawing with a line of text.
     */
    const whole = this.querySelector<HTMLButtonElement>('button[data-whole]');
    if (whole) {
      whole.setAttribute('aria-pressed', String(this.#whole));
      whole.textContent = (this.#whole ? whole.dataset.onLabel : whole.dataset.offLabel) ?? '';
    }
    const reset = this.querySelector<HTMLButtonElement>('button[data-reset]');
    if (reset) reset.hidden = this.#found.size === 0;

    this.querySelectorAll<HTMLElement>('[data-q]').forEach((box) => {
      const q = box.dataset.q;
      const on =
        q === 'idle'
          ? !this.#active
          : q === 'last'
            ? this.#found.size === parts.length
            : q === this.#active;
      /* Re-showing restarts the rise, so only touch what changes. */
      if (box.hasAttribute('data-on') !== on) box.toggleAttribute('data-on', on);
    });
  }
}

define('dm-storytel-lens', StorytelLens);
