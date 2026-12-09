import manifest from './token-manifest.json';

/** Every direction the token build compiled into tokens.css. */
export const directions = manifest.directions as readonly string[];

/** The direction a page renders in when nothing overrides it. */
export const DEFAULT_DIRECTION = 'default';

/**
 * Pick the direction for a request.
 *
 * In development `?direction=<name>` previews any direction on any page,
 * `/system` included (CLAUDE.md §6.3). In production the direction comes from
 * settings and the query string is ignored, so a link can never change how the
 * site looks for a visitor.
 */
export function directionFor(url: URL, settingsDefault = DEFAULT_DIRECTION): string {
  if (!import.meta.env.DEV) return settingsDefault;
  const asked = url.searchParams.get('direction');
  if (asked && directions.includes(asked)) return asked;
  return settingsDefault;
}
