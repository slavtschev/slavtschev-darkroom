/**
 * The theme, chosen once before first paint.
 *
 * This runs as an inline script in <head> (CLAUDE.md §6.3): if it ran any later
 * the page would paint in the wrong theme and then correct itself. localStorage
 * is wrapped because a browser may refuse it outright, and a refusal must leave
 * the visitor with the system theme rather than an error.
 */
export const THEME_KEY = 'dm-theme';

export type Theme = 'light' | 'dark';

/**
 * Inlined verbatim into <head>. Keep it small and dependency-free.
 *
 * It sets the attribute only when the visitor has chosen — otherwise it leaves
 * it off and CSS follows the machine on its own. That is what lets a page with
 * no JavaScript still arrive dark on a dark machine, which a script, however
 * early, can never do.
 */
export const themeScript = `(function(){try{var t=localStorage.getItem('${THEME_KEY}');if(t==='light'||t==='dark'){document.documentElement.dataset.theme=t}}catch(e){}})();`;

/**
 * What the visitor chose, which is not the same as which theme is showing.
 *
 * `system` is the default and a real choice: having picked dark once, a
 * visitor must be able to hand the decision back (§6.3). A toggle with only
 * two positions cannot express that — once pressed, it is stuck on one of
 * them forever.
 */
export type Choice = Theme | 'system';

export const CHOICES: ReadonlyArray<{ value: Choice; label: string }> = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const DARK = '(prefers-color-scheme: dark)';

/** What the system is asking for, right now. */
export function systemTheme(): Theme {
  try {
    return window.matchMedia(DARK).matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

/**
 * The stored choice. Anything else in there — a stale value, something another
 * tab wrote, a browser that refuses storage — reads as `system`, which is the
 * state the page is already in.
 */
export function readChoice(): Choice {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  } catch {
    return 'system';
  }
}

/**
 * Remember the choice. `system` removes the key rather than storing the word:
 * the inline script in <head> reads anything that is not `light` or `dark` as
 * "follow the system", so an absent key and the word `system` mean the same
 * thing to it — and an absent key is the one that keeps working if this
 * vocabulary ever changes.
 */
export function writeChoice(choice: Choice): void {
  try {
    if (choice === 'system') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
  } catch {
    /* Storage refused. The choice still applies to this page; it just won't
       outlive it, which is better than refusing to change at all. */
  }
}

/**
 * Put a choice on the document, and say which theme it came to.
 *
 * `system` *removes* the attribute rather than writing the resolved theme:
 * absent is what lets CSS follow the machine, so the page keeps up when the
 * machine changes its mind without anything having to watch for it.
 */
export function applyChoice(choice: Choice): Theme {
  const root = document.documentElement;
  if (choice === 'system') delete root.dataset['theme'];
  else root.dataset['theme'] = choice;
  return choice === 'system' ? systemTheme() : choice;
}
