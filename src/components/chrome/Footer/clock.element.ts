/**
 * The local time beside the Contact label.
 *
 * The site is static: it is built once and served for months, so a time put
 * into the HTML at build would be stale before anyone read it. The server
 * renders the place alone — "Sofia" — and this adds the time and keeps it
 * current. With no script the label is shorter, and still true.
 */
const REFRESH_MS = 30_000;

class ClockElement extends HTMLElement {
  #timer = 0;
  #format: Intl.DateTimeFormat | null = null;

  connectedCallback(): void {
    const timeZone = this.dataset['zone'];
    if (!timeZone) return;

    try {
      this.#format = new Intl.DateTimeFormat('en-GB', {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
    } catch {
      /* An engine that does not know the zone keeps the place on its own. */
      return;
    }

    this.#tick();
    this.#timer = window.setInterval(() => this.#tick(), REFRESH_MS);
  }

  disconnectedCallback(): void {
    window.clearInterval(this.#timer);
  }

  #tick(): void {
    const target = this.firstElementChild;
    const place = this.dataset['place'];
    if (!target || !place || !this.#format) return;
    target.textContent = `${place}, ${this.#format.format(new Date())}`;
  }
}

if (!customElements.get('dm-clock')) {
  customElements.define('dm-clock', ClockElement);
}
