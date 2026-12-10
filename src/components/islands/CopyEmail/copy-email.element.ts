/**
 * The copy button, and the one rule it lives by: it says "Copied" only when
 * the copy actually happened (CLAUDE.md §7.4).
 *
 * Three ways it can go:
 *
 *   1. The async clipboard works. Say Copied.
 *   2. It is closed to the page — no permission, no secure context, an older
 *      browser — so `execCommand('copy')` is tried instead. If that works,
 *      say Copied.
 *   3. Neither works. Say so, and select the address so it can be copied by
 *      hand. A button that lied here would be worse than no button, because
 *      the reader would walk away with an empty clipboard and no idea.
 *
 * The button is hidden in the markup and shown here, so it only exists where
 * it can do something.
 */
import { calm, define, say } from '~/lib/island';

/** How long the answer stays up before the button offers to try again. */
const HELD: Record<Answer, number> = { ok: 1800, failed: 2600 };

type State = 'idle' | 'ok' | 'failed';
/** The two states the button settles into; idle is what it returns to. */
type Answer = Exclude<State, 'idle'>;

const SPOKEN: Record<State, string> = {
  idle: '',
  ok: 'Address copied.',
  failed: 'The address could not be copied. It is selected, ready to copy by hand.',
};

/**
 * The older copy command, which needs a real selection in the document.
 *
 * It works off a hidden textarea rather than the address itself, so a reader
 * watching the page never sees their own selection taken away and replaced.
 * Focus is handed back where it was.
 */
function copyTheOldWay(text: string): boolean {
  const had = document.activeElement;
  let worked: boolean;

  try {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.setAttribute('aria-hidden', 'true');
    field.style.cssText =
      'position:fixed;inset-block-start:0;inset-inline-start:0;inline-size:1px;block-size:1px;opacity:0;pointer-events:none';
    document.body.append(field);
    field.select();
    field.setSelectionRange(0, text.length);
    /* Deprecated, and deliberately so: it is the fallback for exactly the
       browsers and contexts where the clipboard API is not there. */
    worked = document.execCommand('copy') === true;
    field.remove();
  } catch {
    worked = false;
  }

  if (had instanceof HTMLElement) had.focus({ preventScroll: true });
  return worked;
}

class CopyEmailElement extends HTMLElement {
  #button: HTMLButtonElement | null = null;
  #region: HTMLElement | null = null;
  #timer = 0;
  #onClick = () => void this.#copy();

  connectedCallback(): void {
    this.#button = this.querySelector('button');
    this.#region = this.querySelector('[role="status"]');
    if (!this.#button) return;

    this.#button.addEventListener('click', this.#onClick);
    this.hidden = false;
  }

  disconnectedCallback(): void {
    this.#button?.removeEventListener('click', this.#onClick);
    window.clearTimeout(this.#timer);
  }

  get #value(): string {
    return this.dataset['value'] ?? '';
  }

  async #copy(): Promise<void> {
    const text = this.#value;
    if (!text) return;

    let worked: boolean;
    try {
      await navigator.clipboard.writeText(text);
      worked = true;
    } catch {
      worked = copyTheOldWay(text);
    }

    if (!worked) this.#selectTheAddress();
    this.#settle(worked ? 'ok' : 'failed');
  }

  /**
   * Put the cursor around the address itself, so the keyboard can finish what
   * the button could not.
   */
  #selectTheAddress(): void {
    const address = this.closest('[data-address]')?.querySelector('a[href^="mailto:"]');
    if (!address) return;
    const range = document.createRange();
    range.selectNodeContents(address);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
  }

  #settle(state: Answer): void {
    window.clearTimeout(this.#timer);

    this.dataset['state'] = state;
    /* Marks the word as newly arrived, so it rises in rather than appearing. */
    if (!calm()) this.dataset['said'] = '';
    say(this.#region, SPOKEN[state]);

    this.#timer = window.setTimeout(() => {
      this.dataset['state'] = 'idle';
      delete this.dataset['said'];
      say(this.#region, SPOKEN.idle);
    }, HELD[state]);
  }
}

define('dm-copy-email', CopyEmailElement);
