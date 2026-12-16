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
  /**
   * Text set on the fill, when the light edge is not it — a case whose edge
   * is its fill (Storytel's orange) needs a dark word on that orange.
   */
  onFill?: string | undefined;
  /**
   * The brand as text and thin lines, per theme: a case whose fill is too
   * light to read on white gives a deeper tone for a light ground. Absent,
   * the edges stand in.
   */
  inkOnLight?: string | undefined;
  inkOnDark?: string | undefined;
};

/** The custom properties any component sets to carry an accent: three always, three when the case gives them. */
export function accentVars(accent: Accent | undefined): Record<string, string> | undefined {
  if (!accent) return undefined;
  const vars: Record<string, string> = {
    '--local-fill': accent.fill,
    '--local-edge-light': accent.edgeOnLight,
    '--local-edge-dark': accent.edgeOnDark,
  };
  if (accent.onFill) vars['--local-on'] = accent.onFill;
  if (accent.inkOnLight) vars['--local-ink-light'] = accent.inkOnLight;
  if (accent.inkOnDark) vars['--local-ink-dark'] = accent.inkOnDark;
  return vars;
}

/** A case study's colours, straight off the entry. */
export function accentFor(entry: { data: { colours: Accent } }): Accent {
  return entry.data.colours;
}
