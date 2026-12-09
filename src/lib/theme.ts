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

/** Inlined verbatim into <head>. Keep it small and dependency-free. */
export const themeScript = `(function(){try{var t=localStorage.getItem('${THEME_KEY}');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme=matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}})();`;
