/**
 * The Yettel template stage, upgraded: it plays, and it can be steered.
 *
 * While at least a third of the stage is on screen it moves to the next
 * format every `yettel.tick`; after the ninth it switches phone and starts
 * again. Choosing a phone or a format stops that — the reader has taken over —
 * and Pause and Play hand it back. Under reduced motion nothing plays and the
 * button is never shown; the pickers still work (design/HANDOFF.md §9).
 *
 * The box's size is the stylesheet's (see Trade.astro): this only gives it the
 * next format's shape, and works out the scale for the meta line. The next ad
 * waits for the box to arrive before it fades in, or barely waits when only
 * the phone changed and the box stays where it is.
 */
import { calm, define } from '~/lib/island';
import { yettel } from '~/lib/tokens';

type Format = { w: number; h: number; platform: string; name: string };
type Set = { formats: Format[]; phones: { name: string; keeps: string[][] }[] };

/** At least this much of the stage on screen, and it plays. */
const IN_VIEW = 0.35;

class YettelTrade extends HTMLElement {
  #ready = false;
  #set: Set | null = null;
  #phone = 0;
  #format = 0;
  /** The reader has chosen something, or pressed Pause. */
  #held = false;
  #inView = false;
  #timer = 0;
  #stage: HTMLElement | null = null;
  #box: HTMLElement | null = null;
  #meta: HTMLElement | null = null;
  #named: HTMLElement | null = null;
  #tickW: HTMLElement | null = null;
  #tickH: HTMLElement | null = null;
  #play: HTMLButtonElement | null = null;
  #playWord: HTMLElement | null = null;
  #ads: HTMLElement[] = [];
  #phones: HTMLButtonElement[] = [];
  #formats: HTMLButtonElement[] = [];
  #chips: HTMLElement[] = [];
  #io: IntersectionObserver | null = null;
  #ro: ResizeObserver | null = null;

  connectedCallback(): void {
    if (this.#ready) return;
    try {
      this.#set = JSON.parse(this.dataset['set'] ?? '') as Set;
    } catch {
      return;
    }
    this.#stage = this.querySelector('[data-stage]');
    this.#box = this.querySelector('[data-box]');
    this.#meta = this.querySelector('[data-meta]');
    this.#named = this.querySelector('[data-named]');
    this.#tickW = this.querySelector('[data-tick-w]');
    this.#tickH = this.querySelector('[data-tick-h]');
    this.#play = this.querySelector('[data-play]');
    this.#playWord = this.querySelector('[data-play-word]');
    this.#ads = [...this.querySelectorAll<HTMLElement>('.ad')];
    this.#phones = [...this.querySelectorAll<HTMLButtonElement>('button.phone')];
    this.#formats = [...this.querySelectorAll<HTMLButtonElement>('button.format')];
    this.#chips = [...this.querySelectorAll<HTMLElement>('[data-slot]')];
    if (!this.#stage || !this.#box) return;
    this.#ready = true;

    this.#phones.forEach((button) =>
      button.addEventListener('click', () => {
        this.#held = true;
        this.#show(Number(button.dataset['phone']), this.#format);
      }),
    );
    this.#formats.forEach((button) =>
      button.addEventListener('click', () => {
        this.#held = true;
        this.#show(this.#phone, Number(button.dataset['format']));
      }),
    );

    if (!calm() && this.#play) {
      this.#play.hidden = false;
      this.#play.addEventListener('click', () => {
        /* Pressed while the stage is out of view, it can only mean stop. */
        this.#held = this.#inView ? !this.#held : true;
        this.#sync();
      });
    }

    if ('IntersectionObserver' in window) {
      this.#io = new IntersectionObserver(
        (entries) => {
          this.#inView = entries.some((e) => e.isIntersecting);
          this.#sync();
        },
        { threshold: IN_VIEW },
      );
      this.#io.observe(this.#stage);
    }
    if ('ResizeObserver' in window) {
      this.#ro = new ResizeObserver(() => this.#describe());
      this.#ro.observe(this.#stage);
    }
    this.#describe();
    this.#sync();
  }

  disconnectedCallback(): void {
    this.#io?.disconnect();
    this.#ro?.disconnect();
    window.clearInterval(this.#timer);
    this.#timer = 0;
  }

  /** Playing or not, from what the reader did and what is on screen. */
  #sync(): void {
    const playing = this.#inView && !this.#held && !calm();
    if (playing && !this.#timer) {
      this.#timer = window.setInterval(() => this.#next(), yettel.tick);
    } else if (!playing && this.#timer) {
      window.clearInterval(this.#timer);
      this.#timer = 0;
    }
    if (this.#play && this.#playWord) {
      this.#play.toggleAttribute('data-playing', playing);
      this.#playWord.textContent = playing ? 'Pause' : 'Play';
      this.#play.setAttribute('aria-label', playing ? 'Pause the rotation' : 'Play the rotation');
    }
  }

  #next(): void {
    const count = this.#set?.formats.length ?? 0;
    if (this.#format + 1 < count) this.#show(this.#phone, this.#format + 1);
    else this.#show((this.#phone + 1) % 2, 0);
  }

  #show(phone: number, format: number): void {
    const set = this.#set;
    const box = this.#box;
    if (!set || !box) return;
    const f = set.formats[format];
    const p = set.phones[phone];
    if (!f || !p) return;
    const moved = format !== this.#format;
    this.#phone = phone;
    this.#format = format;

    box.style.setProperty('--local-w', String(f.w));
    box.style.setProperty('--local-h', String(f.h));
    box.style.setProperty('--local-wait', `${moved ? yettel.fadeWait : yettel.fadeWaitShort}ms`);
    for (const ad of this.#ads) {
      ad.toggleAttribute(
        'data-on',
        ad.dataset['phone'] === String(phone) && ad.dataset['format'] === String(format),
      );
    }
    if (this.#tickW) this.#tickW.textContent = String(f.w);
    if (this.#tickH) this.#tickH.textContent = String(f.h);
    this.#named?.setAttribute('aria-label', `${p.name} ad, ${f.platform} ${f.name}, ${f.w}×${f.h}`);

    this.#phones.forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset['phone'] === String(phone))),
    );
    this.#formats.forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset['format'] === String(format))),
    );

    const keeps = p.keeps[format] ?? [];
    for (const li of this.#chips) {
      const kept = keeps.includes(li.dataset['slot'] ?? '');
      const chip = li.querySelector<HTMLElement>('.chip');
      chip?.setAttribute('data-state', kept ? 'kept' : 'dropped');
      const hidden = chip?.querySelector('.visually-hidden, [data-visually-hidden]');
      if (hidden) hidden.textContent = kept ? ', kept' : ', left out';
    }

    this.#describe();
    this.#sync();
  }

  /** The meta line: where the format runs, its name and size, and the scale it is drawn at. */
  #describe(): void {
    const set = this.#set;
    const stage = this.#stage;
    const f = set?.formats[this.#format];
    if (!stage || !f || !this.#meta) return;
    const narrow = getComputedStyle(stage).getPropertyValue('--local-narrow').trim() === '1';
    const platform = narrow && f.platform === 'Google Display Network' ? 'GDN' : f.platform;
    const scale = Math.round(this.#scale(stage.clientWidth, stage.clientHeight, f) * 100);
    this.#meta.textContent = `${platform} · ${f.name} · ${f.w}×${f.h}${scale ? ` · ${scale}%` : ''}`;
  }

  /** The scale the stylesheet draws a format at, on a stage this size (Trade.astro, `.box`). */
  #scale(sw: number, sh: number, f: Format): number {
    if (!sw || !sh) return 0;
    const room = yettel.trade;
    const side = sw < room.tight ? room.sideNarrow : room.side;
    return Math.max(0, Math.min((sw - side * 2) / f.w, (sh - room.top - room.bottom) / f.h));
  }
}

define('dm-yettel-trade', YettelTrade);
