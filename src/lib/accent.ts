/**
 * A case study's own colours.
 *
 * The fill is the client's and never changes. The edge does: a lime square on
 * white needs a dark outline to be a square at all, and on near-black it needs
 * none. Both edges travel together, all the way to CSS, because the theme is
 * chosen in the browser — a visitor can switch it after the page has loaded,
 * so picking one at build time would leave the square outlined in the wrong
 * colour until a reload (CLAUDE.md §6.3).
 *
 * This is the one thing in the system whose colour comes from content rather
 * than from a token, and it enters only as a custom property (§3.1).
 */
export type Accent = {
  fill: string;
  edgeOnLight: string;
  edgeOnDark: string;
};

/** The three custom properties any component sets to carry an accent. */
export function accentVars(accent: Accent | undefined): Record<string, string> | undefined {
  if (!accent) return undefined;
  return {
    '--local-fill': accent.fill,
    '--local-edge-light': accent.edgeOnLight,
    '--local-edge-dark': accent.edgeOnDark,
  };
}

/** A case study's colours, straight off the entry. */
export function accentFor(entry: { data: { colours: Accent } }): Accent {
  return entry.data.colours;
}
