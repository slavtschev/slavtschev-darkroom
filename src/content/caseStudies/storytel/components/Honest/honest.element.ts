/**
 * The Storytel honest bit, upgraded: answering the three questions changes
 * the verdict.
 *
 * The answers are rendered disabled, standing as the starting answers for a
 * page with no script; the island enables them. Each question has exactly one
 * answer pressed. The verdict that shows is the one the rules give, and it is
 * said in the island's live region.
 */
import { define, say } from '~/lib/island';
import { questions, verdictFor } from '../../content';

class StorytelHonest extends HTMLElement {
  #ready = false;
  #answers: Record<string, string> = {};
  #said: HTMLElement | null = null;

  connectedCallback(): void {
    if (this.#ready) return;
    this.#said = this.querySelector('[data-said]');
    const rows = [...this.querySelectorAll<HTMLElement>('[data-question]')];
    if (rows.length !== questions.length) return;
    this.#ready = true;
    for (const q of questions) this.#answers[q.id] = q.start;

    for (const row of rows) {
      const id = row.dataset.question ?? '';
      const options = [...row.querySelectorAll<HTMLButtonElement>('[data-value]')];
      for (const option of options) {
        option.disabled = false;
        option.addEventListener('click', () => {
          const value = option.dataset.value ?? '';
          if (this.#answers[id] === value) return;
          this.#answers[id] = value;
          options.forEach((o) => o.setAttribute('aria-pressed', String(o === option)));
          this.#show();
        });
      }
    }
  }

  #show(): void {
    const id = verdictFor(this.#answers);
    this.setAttribute('data-moved', '');
    let words = '';
    this.querySelectorAll<HTMLElement>('[data-verdict]').forEach((verdict) => {
      const on = verdict.dataset.verdict === id;
      if (verdict.hasAttribute('data-on') !== on) verdict.toggleAttribute('data-on', on);
      if (on) words = verdict.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    });
    say(this.#said, `Verdict: ${words}`);
  }
}

define('dm-storytel-honest', StorytelHonest);
