/**
 * The filter bar, upgraded.
 *
 * A click on a filter fetches the page that filter already links to, lifts the
 * bar and the board out of it, and swaps them in. The address is updated with
 * the History API so back and forward work, and the board keeps its scroll
 * position, which a real navigation would lose.
 *
 * Every failure path ends the same way: let the browser follow the link. A
 * filter that silently did nothing would be worse than a page load.
 */
import { calm, define, say } from '~/lib/island';

const BOARD = '[data-board]';
const BAR = '[data-filters]';
const COUNT = '[data-count-label]';

/** A page already on its way in, so a second click cancels the first. */
type Pending = { href: string; abort: AbortController };

class FilterBarElement extends HTMLElement {
  #region: HTMLElement | null = null;
  #pending: Pending | null = null;
  /** The board on show, so a history step that is not a filter is left alone. */
  #at = '';
  #onClick = (event: MouseEvent) => this.#intercept(event);
  #onPop = () => this.#maybe();

  connectedCallback(): void {
    /* No History API, nothing to improve on: the links already work. */
    if (!window.history?.pushState) return;

    this.#region = this.querySelector('[role="status"]');
    this.#at = location.pathname;
    this.addEventListener('click', this.#onClick);
    window.addEventListener('popstate', this.#onPop);
  }

  disconnectedCallback(): void {
    this.removeEventListener('click', this.#onClick);
    window.removeEventListener('popstate', this.#onPop);
    this.#pending?.abort.abort();
  }

  /**
   * A history step this bar is responsible for, or somebody else's.
   *
   * The viewer pushes and pops entries over the same board, so most of what
   * arrives here is not a filter change at all. Rebuilding the board for one
   * of those would throw away the cards — including the one the viewer is
   * about to put focus back on.
   */
  #maybe(): void {
    const path = location.pathname;
    if (path === this.#at) return;
    if (!this.#mine(path)) return;
    void this.#show(path, { push: false });
  }

  /** The addresses this bar's own filters lead to, and the board itself. */
  #mine(path: string): boolean {
    const here = [...this.querySelectorAll<HTMLAnchorElement>(`${BAR} a[href]`)];
    return here.some((link) => new URL(link.href).pathname === path);
  }

  #intercept(event: MouseEvent): void {
    /* A modified click is the reader asking for a tab or a window. Leave it. */
    if (event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>(`${BAR} a[href]`);
    if (!link) return;

    /* Same site only, and never a link that opens elsewhere. */
    const url = new URL(link.href);
    if (url.origin !== location.origin || link.target) return;
    if (url.pathname === location.pathname) {
      event.preventDefault();
      return;
    }

    event.preventDefault();
    void this.#show(url.pathname, { push: true });
  }

  async #show(path: string, { push }: { push: boolean }): Promise<void> {
    this.#pending?.abort.abort();
    const abort = new AbortController();
    this.#pending = { href: path, abort };
    this.dataset['busy'] = '';

    try {
      const response = await fetch(path, {
        signal: abort.signal,
        headers: { accept: 'text/html' },
      });
      if (!response.ok) throw new Error(String(response.status));

      const page = new DOMParser().parseFromString(await response.text(), 'text/html');
      const board = page.querySelector(BOARD);
      const bar = page.querySelector(BAR);
      if (!board || !bar) throw new Error('not a board page');

      /* A second click landed first: that one owns the board now. */
      if (this.#pending?.abort !== abort) return;

      this.querySelector(BOARD)?.replaceWith(board);
      this.querySelector(BAR)?.replaceWith(bar);

      const label = page.querySelector(COUNT)?.textContent?.trim() ?? '';
      const here = this.querySelector(COUNT);
      if (here) here.textContent = label;

      if (push) history.pushState({ filtered: true }, '', path);
      this.#at = path;
      document.title = page.title;

      say(this.#region, label ? `Showing ${label}.` : '');
      this.#settle(board);
    } catch (error) {
      if ((error as Error).name === 'AbortError') return;
      /* Whatever happened, the link is still a link. */
      location.href = path;
      return;
    } finally {
      if (this.#pending?.abort === abort) {
        this.#pending = null;
        delete this.dataset['busy'];
      }
    }
  }

  /**
   * The new board arrives in place: the pieces it brings up rise 8px, a beat
   * apart, as the canvas's board has it — a short rise, not the page's, since
   * these are pieces rearranged, not a section read for the first time.
   * Under reduced motion it simply appears.
   */
  #settle(board: Element): void {
    board.querySelectorAll('[data-rv]').forEach((cell) => cell.removeAttribute('data-rv'));
    if (calm()) return;
    /* The board's own CSS plays the rise; this only says it is arriving. */
    if (board instanceof HTMLElement) board.dataset['arriving'] = '';
  }
}

define('dm-filter-bar', FilterBarElement);
