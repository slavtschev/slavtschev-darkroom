/**
 * The roles, as tabs.
 *
 * The page already holds every role and every panel; this makes one of them
 * the one you are reading and gives the list the keyboard a tablist has —
 * arrows to walk it, Home and End for the ends, and a single tab stop, so
 * Tab leaves the list rather than walking five rows of it.
 */
const RISE_STEP = 30;

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

class RolesElement extends HTMLElement {
  #rows: HTMLElement[] = [];
  #panels: HTMLElement[] = [];
  #at = 0;

  #onClick = (event: MouseEvent) => {
    const row = (event.target as Element | null)?.closest<HTMLElement>('[data-row]');
    if (!row) return;
    const to = Number(row.dataset['to'] ?? 0);
    /* The open role, chosen again, stays as it is: nothing new to read. */
    if (to !== this.#at) this.#show(to);
    row.focus();
  };

  #onKey = (event: KeyboardEvent) => {
    const count = this.#rows.length;
    const step: Record<string, number> = {
      ArrowDown: 1,
      ArrowRight: 1,
      ArrowUp: -1,
      ArrowLeft: -1,
    };

    let next: number;
    if (event.key in step) next = (this.#at + (step[event.key] ?? 0) + count) % count;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;
    else if (event.key === 'Enter' || event.key === ' ') next = this.#at;
    else return;

    event.preventDefault();
    if (next !== this.#at) this.#show(next);
    this.#rows[next]?.focus();
  };

  connectedCallback(): void {
    this.#rows = [...this.querySelectorAll<HTMLElement>('[data-row]')];
    this.#panels = [...this.querySelectorAll<HTMLElement>('[data-panel]')];
    if (this.#rows.length < 2 || this.#rows.length !== this.#panels.length) return;

    const list = this.querySelector('[data-list]');
    list?.setAttribute('role', 'tablist');
    list?.setAttribute('aria-orientation', 'vertical');
    list?.setAttribute('aria-label', 'Roles');

    this.#rows.forEach((row, index) => {
      row.setAttribute('role', 'tab');
      row.setAttribute('aria-controls', this.#panels[index]?.id ?? '');
    });

    this.#panels.forEach((panel, index) => {
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', this.#rows[index]?.id ?? '');
      panel.tabIndex = 0;
      /* Each line of a panel knows its place in the sequence it rises in. */
      [...panel.children].forEach((child, at) => {
        (child as HTMLElement).style.setProperty('--local-index', String(at));
      });
    });

    this.addEventListener('click', this.#onClick);
    this.addEventListener('keydown', this.#onKey);

    this.dataset['live'] = '';
    this.#show(Number(this.dataset['open'] ?? 0), { quiet: true });
  }

  disconnectedCallback(): void {
    this.removeEventListener('click', this.#onClick);
    this.removeEventListener('keydown', this.#onKey);
  }

  #show(index: number, { quiet = false }: { quiet?: boolean } = {}): void {
    this.#at = index;

    this.#rows.forEach((row, at) => {
      const on = at === index;
      row.setAttribute('aria-selected', on ? 'true' : 'false');
      /* One tab stop: the chosen row. The arrows reach the others. */
      row.tabIndex = on ? 0 : -1;
    });

    this.#panels.forEach((panel, at) => {
      panel.hidden = at !== index;
      panel.removeAttribute('data-playing');
    });

    const panel = this.#panels[index];
    if (!panel || quiet || calm()) return;

    /*
     * Removing the attribute and setting it again after a frame is what makes
     * the rise play for a panel that has played it before.
     */
    requestAnimationFrame(() => {
      panel.setAttribute('data-playing', '');
    });
  }
}

if (!customElements.get('dm-roles')) {
  customElements.define('dm-roles', RolesElement);
}

export { RISE_STEP };
