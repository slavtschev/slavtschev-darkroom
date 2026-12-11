/**
 * The phone menu, upgraded.
 *
 * The `<details>` inside already opens, closes and takes the keyboard on its
 * own, so this adds only what a disclosure cannot do for itself:
 *
 *   - Escape closes it and gives focus back to the button.
 *   - The page behind it does not scroll.
 *   - Nothing behind it can be reached by tab or by pointer, and it says so to
 *     a screen reader — but only once this script has run. A disclosure that
 *     claims to be a modal it cannot enforce would be a lie.
 *   - Following a link closes it, so the menu is never left open behind a page
 *     restored from the back/forward cache.
 */
import { menu } from '~/lib/tokens';

/**
 * Everything that is not `keep`, or an ancestor of it, is made inert: level by
 * level from `keep` up to the body, each level's other children. Walking the
 * tree rather than listing selectors means it does not matter what the page
 * around the menu is made of.
 *
 * Returns what it switched off, so it can be switched back on.
 */
function makeEverythingElseInert(keep: HTMLElement): HTMLElement[] {
  const switched: HTMLElement[] = [];
  let child: Element = keep;
  let parent = keep.parentElement;

  while (parent && child !== document.body) {
    for (const sibling of parent.children) {
      if (sibling === child) continue;
      if (!(sibling instanceof HTMLElement)) continue;
      /* Already inert for someone else's reason: leave it, and do not undo it. */
      if (sibling.inert) continue;
      sibling.inert = true;
      switched.push(sibling);
    }
    child = parent;
    parent = parent.parentElement;
  }

  return switched;
}

class MenuElement extends HTMLElement {
  #details: HTMLDetailsElement | null = null;
  #summary: HTMLElement | null = null;
  #panel: HTMLElement | null = null;
  #inert: HTMLElement[] = [];
  #closing = false;
  #scrollLock: { overflow: string; paddingInlineEnd: string } | null = null;
  #onKeydown = (event: KeyboardEvent) => this.#handleKey(event);
  #onToggle = () => this.#sync();
  #onPageshow = (event: PageTransitionEvent) => {
    if (event.persisted && this.#details?.open) this.#details.open = false;
  };

  connectedCallback(): void {
    this.#details = this.querySelector('details');
    this.#summary = this.querySelector('summary');
    this.#panel = this.querySelector('.panel');
    if (!this.#details || !this.#summary || !this.#panel) return;

    this.#details.addEventListener('toggle', this.#onToggle);
    window.addEventListener('pageshow', this.#onPageshow);

    /*
     * Pressing the button while the menu is open would shut the disclosure
     * on the spot, with nothing to see. Taking the click lets the panel play
     * its fade out first; opening is left entirely to the disclosure.
     */
    this.#summary.addEventListener('click', (event) => {
      if (!this.#details?.open || this.#closing) return;
      event.preventDefault();
      this.#close(true);
    });

    /*
     * A link to the page you are already on does not navigate, so the menu
     * would stay open over it. Closing on any link covers both cases.
     */
    this.#panel.addEventListener('click', (event) => {
      if ((event.target as Element | null)?.closest('a')) this.#close(false, false);
    });

    /* Back at desktop width the panel is gone; leaving it "open" would strand the lock. */
    window.addEventListener('resize', () => {
      if (this.#details?.open && !window.matchMedia('(width < 700px)').matches) {
        this.#close(false, false);
      }
    });
  }

  disconnectedCallback(): void {
    this.#release();
    this.#details?.removeEventListener('toggle', this.#onToggle);
    window.removeEventListener('pageshow', this.#onPageshow);
  }

  #sync(): void {
    if (this.#details?.open) this.#engage();
    else this.#release();
  }

  #engage(): void {
    const panel = this.#panel;
    if (!panel || this.#scrollLock) return;

    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-label', 'Menu');

    const root = document.documentElement;
    const gutter = window.innerWidth - root.clientWidth;
    this.#scrollLock = {
      overflow: root.style.overflow,
      paddingInlineEnd: root.style.paddingInlineEnd,
    };
    root.style.overflow = 'hidden';
    /* Replacing the scrollbar's width keeps the page from jumping sideways. */
    if (gutter > 0) root.style.paddingInlineEnd = `${gutter}px`;

    this.#inert = makeEverythingElseInert(this);

    document.addEventListener('keydown', this.#onKeydown, true);
    this.#focusFirst();
  }

  #release(): void {
    if (this.#scrollLock) {
      const root = document.documentElement;
      root.style.overflow = this.#scrollLock.overflow;
      root.style.paddingInlineEnd = this.#scrollLock.paddingInlineEnd;
      this.#scrollLock = null;
    }
    for (const el of this.#inert) el.inert = false;
    this.#inert = [];
    document.removeEventListener('keydown', this.#onKeydown, true);

    const panel = this.#panel;
    if (panel) {
      panel.removeAttribute('role');
      panel.removeAttribute('aria-modal');
      panel.removeAttribute('aria-label');
    }
  }

  #focusFirst(): void {
    /* After the rows have arrived, so focus does not scroll a moving list. */
    window.setTimeout(() => {
      const first = this.#panel?.querySelector<HTMLElement>('a[href]');
      first?.focus({ preventScroll: true });
    }, menu.fade);
  }

  #handleKey(event: KeyboardEvent): void {
    if (!this.#details?.open) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      this.#close(true);
      return;
    }

    if (event.key !== 'Tab') return;

    /*
     * `inert` keeps the rest of the page out of the tab order, but the browser
     * will still tab out of the panel into the chrome of the browser itself
     * and back in at the top. Cycling within the panel keeps the modal honest.
     */
    const focusable = Array.from(
      this.#panel?.querySelectorAll<HTMLElement>('a[href], button, summary') ?? [],
    ).filter((el) => !el.hasAttribute('disabled'));
    if (focusable.length === 0) return;

    const first = focusable[0] as HTMLElement;
    const last = focusable[focusable.length - 1] as HTMLElement;
    const active = document.activeElement;

    if (!active || !this.#panel?.contains(active)) {
      event.preventDefault();
      first.focus();
    } else if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /**
   * Closing plays the opening backwards: the panel fades out over menu.fade
   * and only then is the disclosure shut and the page given back.
   *
   * `animate: false` is for the cases where there is nothing to watch — a
   * link that is navigating away, or a resize past the breakpoint where the
   * panel does not exist any more. Under reduced motion the fade is already
   * zero, so waiting for it would only hold an invisible panel open.
   */
  #close(returnFocus: boolean, animate = true): void {
    const details = this.#details;
    if (!details?.open || this.#closing) return;

    const finish = (): void => {
      this.#closing = false;
      this.removeAttribute('data-closing');
      details.open = false;
      /*
       * `toggle` is queued, not immediate, so waiting for it would leave the
       * page locked and inert for an extra task — long enough for a click to
       * land on nothing. Tearing down here makes closing synchronous; the
       * toggle handler still covers the summary being clicked directly, and
       * releasing twice does nothing.
       */
      this.#release();
      if (returnFocus) this.#summary?.focus({ preventScroll: true });
    };

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!animate || still) {
      finish();
      return;
    }

    this.#closing = true;
    this.setAttribute('data-closing', '');
    window.setTimeout(finish, menu.fade);
  }
}

if (!customElements.get('dm-menu')) {
  customElements.define('dm-menu', MenuElement);
}
