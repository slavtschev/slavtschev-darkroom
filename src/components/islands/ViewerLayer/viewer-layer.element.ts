/**
 * The board, opening a piece over itself.
 *
 * A click on a card fetches the page that card already links to, puts the
 * piece it finds into the dialog, and opens it. The address becomes the
 * piece's own, so the link in the address bar is the link to share and the
 * back button is the way out.
 *
 * Anything that fails here ends in the browser following the link, because
 * the link has always gone to a page that shows the piece.
 */
import { calm, define, say } from '~/lib/island';
import { viewer } from '~/lib/tokens';
import { LEAVE } from '~/components/islands/Viewer/viewer.element';

/** Set on the history entry the layer pushes, so popstate can tell them apart. */
const MINE = 'dm-viewer-open';

/**
 * Bring over the fetched page's styles, as links and as inline blocks.
 *
 * Styles are bundled per page, so the board's own CSS knows nothing about the
 * viewer: its markup would arrive unstyled. Astro inlines a small stylesheet
 * and links a large one, so both have to be looked for.
 *
 * Marked with data-dm-adopted so a second piece does not bring the same rules
 * again, and awaited, because a piece that appears before its rules do is a
 * flash of the wrong thing.
 */
async function adoptStyles(page: Document): Promise<void> {
  const head = document.head;

  const haveLinks = new Set(
    [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].map((l) => l.href),
  );
  const haveText = new Set(
    [...document.querySelectorAll<HTMLStyleElement>('style')].map((s) => s.textContent ?? ''),
  );

  for (const style of page.querySelectorAll<HTMLStyleElement>('style')) {
    const text = style.textContent ?? '';
    if (!text || haveText.has(text)) continue;
    haveText.add(text);
    const copy = document.createElement('style');
    copy.dataset['dmAdopted'] = '';
    copy.textContent = text;
    head.append(copy);
  }

  const wanted = [...page.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')]
    .map((link) => new URL(link.getAttribute('href') ?? '', location.origin).href)
    .filter((href) => !haveLinks.has(href));

  await Promise.all(
    wanted.map(
      (href) =>
        new Promise<void>((done) => {
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.href = href;
          link.dataset['dmAdopted'] = '';
          /* Resolved either way: a stylesheet that will not load must not
             hold the piece back for ever. */
          link.addEventListener('load', () => done(), { once: true });
          link.addEventListener('error', () => done(), { once: true });
          head.append(link);
        }),
    ),
  );
}

class ViewerLayerElement extends HTMLElement {
  #layer: HTMLDialogElement | null = null;
  #sheet: HTMLElement | null = null;
  /** Where to put focus back when the layer closes. */
  #cameFrom: HTMLElement | null = null;
  /** The address the board was at, to return to on close. */
  #board = '';
  #open = false;
  #pending: AbortController | null = null;
  /** The page's own overflow and padding, held while the layer is open. */
  #locked: [string, string] | null = null;
  #leaving = false;

  #onClick = (event: MouseEvent) => this.#intercept(event);
  #onPop = () => this.#readAddress();
  #onLeave = () => this.#close();

  connectedCallback(): void {
    this.#layer = this.querySelector('[data-layer]');
    this.#sheet = this.querySelector('[data-sheet]');

    /* No dialog support means no focus trap and no top layer. Leave the links. */
    if (!this.#layer?.showModal || !this.#sheet || !window.history?.pushState) return;

    this.#board = location.pathname + location.search;
    this.addEventListener('click', this.#onClick);
    this.addEventListener(LEAVE, this.#onLeave);
    /*
     * Escape on the dialog is caught and routed through #close, so every way
     * out goes the same way. Left to the browser it would shut the layer
     * while the address still said /pieces/<slug>, and the next back would
     * walk into a piece nobody could see.
     */
    this.#layer.addEventListener('cancel', (event) => {
      event.preventDefault();
      this.#close();
    });
    this.#layer.addEventListener('close', () => this.#afterClose());
    /*
     * The close belongs to the piece, and the piece arrives later, so this
     * listens on the layer rather than binding to an element. It is a link
     * back to the board — right when there is no layer, wrong when there is
     * one, so here the navigation is stopped and the layer closes.
     */
    this.#layer.addEventListener('click', (event) => {
      const close = (event.target as Element | null)?.closest('[data-close]');
      if (!close) return;
      event.preventDefault();
      this.#close();
    });
    window.addEventListener('popstate', this.#onPop);
  }

  disconnectedCallback(): void {
    this.removeEventListener('click', this.#onClick);
    this.removeEventListener(LEAVE, this.#onLeave);
    window.removeEventListener('popstate', this.#onPop);
    this.#pending?.abort();
  }

  #intercept(event: MouseEvent): void {
    if (event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>(
      '[data-board] a[href]',
    );
    if (!link) return;

    const url = new URL(link.href);
    if (url.origin !== location.origin || link.target) return;

    event.preventDefault();
    this.#cameFrom = link;
    void this.#open$(url.pathname);
  }

  async #open$(path: string): Promise<void> {
    this.#pending?.abort();
    const abort = new AbortController();
    this.#pending = abort;

    try {
      const response = await fetch(path, {
        signal: abort.signal,
        headers: { accept: 'text/html' },
      });
      if (!response.ok) throw new Error(String(response.status));

      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      const piece = page.querySelector('dm-viewer');
      if (!piece || !this.#sheet || !this.#layer) throw new Error('not a piece page');

      await adoptStyles(page);
      if (this.#pending !== abort) return;

      /*
       * The fetched markup is adopted rather than copied as text, so the
       * custom element upgrades here and the stepper is the same one the
       * piece's own page would have had.
       */
      /*
       * Marked as being in the layer, which is what switches the piece from
       * a document to the window-filling stage. The attribute is set here
       * rather than in the markup because it is true of this copy only — the
       * piece's own page keeps reading top to bottom.
       */
      const copy = document.importNode(piece, true);
      copy.setAttribute('data-in-layer', '');
      this.#sheet.replaceChildren(copy);
      this.#layer.setAttribute(
        'aria-label',
        page.querySelector('h1')?.textContent?.trim() ?? 'Piece',
      );

      /* The board's address, remembered before the piece takes it. */
      if (!this.#open) this.#board = location.pathname + location.search;
      history.pushState({ [MINE]: true, board: this.#board }, '', path);

      this.#growFrom(this.#cameFrom);
      this.#layer.showModal();
      this.#lockPage();
      this.#open = true;
      this.#focusFirst();
      say(this.querySelector('[role="status"]'), '');
    } catch (error) {
      if ((error as Error).name === 'AbortError') return;
      location.href = path;
    } finally {
      if (this.#pending === abort) this.#pending = null;
    }
  }

  /**
   * The piece itself takes focus, not the close button: a reader arriving at
   * a piece should be at the piece, and the close button is one Tab away.
   */
  #focusFirst(): void {
    const piece = this.#sheet?.querySelector<HTMLElement>('dm-viewer');
    if (!piece) return;
    piece.tabIndex = -1;
    piece.focus({ preventScroll: true });
  }

  #close(): void {
    /*
     * Escape reaches here twice — once from the viewer, once from the
     * dialog's own cancel — so closing is marked done before anything is
     * done, or the second call would walk the history back one step too far
     * and leave the site.
     */
    if (!this.#open || this.#leaving) return;

    /* The sheet fades and shrinks first; the dialog closes when it has gone. */
    const sheet = this.#sheet;
    if (sheet && !calm()) {
      this.#leaving = true;
      sheet.dataset['leaving'] = '';
      window.setTimeout(() => {
        this.#leaving = false;
        delete sheet.dataset['leaving'];
        this.#shut();
      }, viewer.close);
      return;
    }
    this.#shut();
  }

  #shut(): void {
    if (!this.#open) return;
    this.#open = false;

    const back = this.#cameFrom;
    this.#cameFrom = null;
    this.#layer?.close();

    /*
     * Going back rather than pushing the board again, so opening and closing
     * three pieces does not leave three entries to walk out through.
     *
     * Focus is put back only once that has happened. The browser restores it
     * to the card by itself when the dialog closes, and then the history step
     * takes it away again — so restoring it any earlier is undone.
     */
    if (history.state?.[MINE]) {
      window.addEventListener('popstate', () => this.#restore(back), { once: true });
      history.back();
    } else {
      this.#restore(back);
    }
  }

  /**
   * The point the sheet grows from: the middle of the card that was pressed,
   * in the sheet's own coordinates — which, the sheet filling the window,
   * are the window's. Opened from the address instead, it grows from the
   * middle.
   */
  #growFrom(card: HTMLElement | null): void {
    const sheet = this.#sheet;
    if (!sheet) return;
    if (!card) {
      sheet.style.removeProperty('--local-from-x');
      sheet.style.removeProperty('--local-from-y');
      return;
    }
    const box = card.getBoundingClientRect();
    sheet.style.setProperty('--local-from-x', `${box.left + box.width / 2}px`);
    sheet.style.setProperty('--local-from-y', `${box.top + box.height / 2}px`);
  }

  #restore(card: HTMLElement | null): void {
    if (!card) return;
    requestAnimationFrame(() => card.focus({ preventScroll: calm() }));
  }

  /**
   * The dialog closed — through #close, or by a path the browser owns. The
   * piece is let go here and nowhere else, so there is one place that empties
   * the sheet however the layer was left.
   */
  #afterClose(): void {
    this.#open = false;
    this.#unlockPage();
    this.#sheet?.replaceChildren();
    this.#restore(this.#cameFrom);
    this.#cameFrom = null;
  }

  /*
   * The page behind stops scrolling while a piece is open, and keeps its
   * width: the space the scrollbar had is held, so nothing shifts behind the
   * layer as it opens (Work.dc.html, lockPage).
   *
   * A modal dialog takes the keyboard and makes the rest inert by itself, but
   * it does not stop the page scrolling under it, and the canvas is explicit
   * that the viewer is not a thing you scroll past.
   */
  #lockPage(): void {
    if (this.#locked) return;
    const de = document.documentElement;
    const bar = Math.max(0, window.innerWidth - de.clientWidth);
    this.#locked = [de.style.overflow, de.style.paddingRight];
    de.style.overflow = 'hidden';
    if (bar) de.style.paddingRight = `${bar}px`;
  }

  #unlockPage(): void {
    if (!this.#locked) return;
    const de = document.documentElement;
    const [overflow, padding] = this.#locked;
    de.style.overflow = overflow;
    de.style.paddingRight = padding;
    this.#locked = null;
  }

  /** Back and forward: the address decides whether the layer is open. */
  #readAddress(): void {
    const shouldBeOpen = Boolean(history.state?.[MINE]);
    if (shouldBeOpen && !this.#open) void this.#open$(location.pathname);
    else if (!shouldBeOpen && this.#open) this.#layer?.close();
  }
}

define('dm-viewer-layer', ViewerLayerElement);
