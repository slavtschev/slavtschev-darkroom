/**
 * ThemeToggle — the script that makes the choice stick.
 *
 * The theme this page painted in was settled before any of this ran — by CSS
 * where nobody has chosen, by the inline <head> script where somebody has
 * (src/lib/theme.ts). This adds only what neither can do: show the control,
 * and remember a new answer.
 *
 * Nothing here watches the machine for changes. Choosing `system` takes the
 * attribute off the document, and a media query in the tokens does the rest —
 * so the page keeps up on its own, with no script running at all.
 */
import { define, say } from '~/lib/island';
import { applyChoice, readChoice, writeChoice, type Choice } from '~/lib/theme';

const SAID = '[data-said]';

/** One instance telling the others what was chosen. Same document only. */
const TOLD = 'dm-theme:choice';

class ThemeToggle extends HTMLElement {
  #inputs: HTMLInputElement[] = [];
  #said: Element | null = null;

  connectedCallback(): void {
    this.#inputs = [...this.querySelectorAll<HTMLInputElement>('input[data-choice]')];
    this.#said = this.querySelector(SAID);
    if (this.#inputs.length === 0) return;

    this.#show(readChoice());
    this.hidden = false;

    this.addEventListener('change', this.#onChange);

    /*
     * A page may hold more than one of these — /system shows a live specimen
     * above the footer's. They are separate radio groups, because sharing a
     * name would make them one control, so each has to be told when another
     * settles the question. Otherwise the page shows two marks for one choice.
     */
    document.addEventListener(TOLD, this.#onTold);
  }

  disconnectedCallback(): void {
    this.removeEventListener('change', this.#onChange);
    document.removeEventListener(TOLD, this.#onTold);
  }

  #choice(): Choice {
    return (this.#inputs.find((input) => input.checked)?.value as Choice) ?? 'system';
  }

  /** Mark a choice in the control without announcing or storing it. */
  #show(choice: Choice): void {
    for (const input of this.#inputs) input.checked = input.value === choice;
  }

  #onChange = (): void => {
    const choice = this.#choice();
    writeChoice(choice);
    const theme = applyChoice(choice);

    /*
     * Both halves, because they are different facts: `system` does not say
     * which theme that turned out to be, and `dark` does not say whether it
     * will keep up with the machine.
     */
    say(
      this.#said,
      choice === 'system' ? `Theme: system, currently ${theme}.` : `Theme: ${theme}.`,
    );

    document.dispatchEvent(new CustomEvent<Choice>(TOLD, { detail: choice }));
  };

  /*
   * Only the mark moves. The one that was clicked has already said what
   * happened, and a second live region saying it again is a stutter.
   */
  #onTold = (event: Event): void => {
    const choice = (event as CustomEvent<Choice>).detail;
    if (choice !== this.#choice()) this.#show(choice);
  };
}

define('dm-theme-toggle', ThemeToggle);
