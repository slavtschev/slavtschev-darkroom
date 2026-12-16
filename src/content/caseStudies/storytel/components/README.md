# Storytel's own parts

The sections only the Storytel case study uses, built from its approved handoff
(December 2026). The parts it shares are in `src/components/case/`. Dials are
the `storytel.*` tokens; timings the scripts read are `storytel` in
`src/lib/tokens.ts`; words and drawing data are in `../content.ts`. There is no
image media: every picture on the page is drawn in CSS, in the drawing's own
colours (`--local-ink`, `--local-paper`, `--local-orange`, set from
`paletteVars`).

| Part     | Section (`data-section`) | Island               | Keyboard                     | Without script                                    |
| -------- | ------------------------ | -------------------- | ---------------------------- | ------------------------------------------------- |
| `Hero`   | `hero`                   | `dm-storytel-track`  | — (decorative, see below)    | The track at rest, both captions                  |
| `Job`    | `job`                    | `dm-storytel-job`    | The three tabs               | All three panels, each with its name              |
| `Sides`  | `two-sides` (a `div`)    | `dm-storytel-sides`  | The switch and the two flips | Both sides, one after the other                   |
| `Work`   | inside `Sides`           | `dm-storytel-work`   | One market / All markets     | The sheet laid out by CSS, both views' words      |
| `Lens`   | inside `Sides`           | `dm-storytel-lens`   | The seven part buttons       | The whole system, every question listed           |
| `Honest` | `honest`, inside `Sides` | `dm-storytel-honest` | The answer buttons           | The starting answers, disabled, and their verdict |
| `Credit` | `credit`                 | —                    | —                            | Static                                            |
| `Choice` | —                        | —                    | —                            | The page's one button style: tab, part, option    |
| `Poster` | —                        | —                    | —                            | A drawn ad, sized to its box                      |

Every island reports what changed in a `VisuallyHidden` live region and stays
under 15 kB. Under reduced motion every duration token is 0: the work stage
does not zoom out by itself, and the sides swap with a cut.

**The hero track** reads out the version under the pointer. It says nothing a
reader needs (the captions under it say what it shows), so it is hidden from
assistive technology and has no keyboard path: a logged exception to §7.4.

**Choice** is a `button` with `aria-pressed`. Pressed, it fills with the case's
orange (`fill="brand"`) or ink (`fill="ink"`). Its focus ring is the case's
edge colour at a 3px offset, as designed (the site's is 4px).

## Do and don't

- Do change words in `../content.ts` or `../index.mdx`, sizes and timings in the
  tokens.
- Don't put a colour in a drawing: use the three `--local-*` colours.
- Don't reuse one of these in another case: move it to `src/components/case/`
  first, with a README.
