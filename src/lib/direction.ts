import manifest from './token-manifest.json';

/** Every direction the token build compiled into tokens.css. */
export const directions = manifest.directions as readonly string[];

/** The direction a page renders in when nothing overrides it. */
export const DEFAULT_DIRECTION = 'default';

/**
 * The direction a page is built in.
 *
 * In production this is the only answer: it comes from settings, and a visitor
 * cannot change it. Previewing another one is a development affordance, and it
 * happens in the browser — see `directionPreviewScript` below.
 */
export function directionFor(settingsDefault = DEFAULT_DIRECTION): string {
  return settingsDefault;
}

/**
 * `?direction=<name>` preview, for development only (CLAUDE.md §6.3).
 *
 * This has to run in the browser. The site is `output: 'static'`, so Astro drops
 * the query string from `Astro.url` — a prerendered page must not depend on one,
 * and in dev it behaves the same way so that dev and the build agree. Reading it
 * on the server would therefore have worked nowhere.
 *
 * It is inlined in <head> beside the theme script, before first paint, so the
 * page never shows the default direction and then corrects itself. BaseLayout
 * includes it only when `import.meta.env.DEV`, so it is not in the built site at
 * all and no link can change how the site looks for a visitor.
 */
export const directionPreviewScript = `(function(){try{var ok=${JSON.stringify(
  directions,
)};var want=new URLSearchParams(location.search).get('direction');if(want&&ok.indexOf(want)>-1){document.documentElement.dataset.direction=want}}catch(e){}})();`;
