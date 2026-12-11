# Tokens

Every colour, size, space, radius, duration and easing on the site is declared here.
A hex code or a stray `px` anywhere in `src/` is a bug (CLAUDE.md §3.2), and two
checks enforce it: Stylelint on the properties that carry design values, and
`npm run check:tokens` on the custom properties a file reads.

```
npm run tokens      # build once
npm run check       # build, then type, token, CSS, JS and format checks
```

The build writes three files, all generated and all gitignored. Never edit them.

| Output                        | What it is                                                |
| ----------------------------- | --------------------------------------------------------- |
| `src/styles/tokens.css`       | Every token as a custom property, in `@layer tokens`      |
| `src/lib/tokens.ts`           | The values scripts need: durations, breakpoints, geometry |
| `src/lib/token-manifest.json` | What `/system` renders, so the style guide cannot drift   |

## The tiers

| Tier      | Folder                              | Holds                             | May be read by                |
| --------- | ----------------------------------- | --------------------------------- | ----------------------------- |
| Primitive | `primitives/`                       | Raw scales with no meaning        | The semantic tier only        |
| Semantic  | `semantic/` (not `components.json`) | Roles: what a value is _for_      | Components, layouts, base CSS |
| Component | `semantic/components.json`          | One dial a single component needs | That component only           |

A component that reads `--color-grey-800` has stepped around the system even though
its CSS is token-shaped. `check:tokens` fails the build on it. If no role fits what
you need, the answer is a new semantic role or a component dial — never a primitive.

## The files

| File                        | What is in it                                                |
| --------------------------- | ------------------------------------------------------------ |
| `primitives/color.json`     | The grey scale and the two blues. No meaning, no use.        |
| `primitives/size.json`      | Raw lengths in px, for type sizes and object sizes.          |
| `primitives/space.json`     | The spacing steps the layout is built from.                  |
| `primitives/motion.json`    | Raw durations and the easing curves.                         |
| `semantic/color.json`       | Colour roles, in light. Dark overrides these and only these. |
| `semantic/type.json`        | One family, two weights, the named type styles.              |
| `semantic/space.json`       | Spacing roles. A component asks for a role, never a step.    |
| `semantic/grid.json`        | 12 columns, the 24px gutter, the frame, the column spans.    |
| `semantic/border.json`      | Hairlines, the strong rule, the radius, the focus ring.      |
| `semantic/motion.json`      | The five named motions, the stagger and the nudge.           |
| `semantic/z.json`           | Every stacking decision on the site, in one list.            |
| `semantic/breakpoints.json` | The three widths. Chrome and page layout only.               |
| `semantic/components.json`  | The component tier.                                          |
| `modes/dark.json`           | Semantic colour only. No sizes, no spacing, no motion.       |
| `directions/`               | Whole visual directions. See `directions/README.md`.         |

## The types this build understands

Standard DTCG types work as you would expect. Four are ours:

| `$type`      | `$value`                                                     | Becomes                                                                                                        |
| ------------ | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `fluid`      | `{ min, max }`                                               | A `clamp()` that hits `min` at 390px and `max` at 1440px, then carries the same slope to its ceiling at 1696px |
| `fluidSpace` | `{ min, max, preferred }`                                    | `clamp(min, preferred, max)`                                                                                   |
| `typography` | `{ family, size, lineHeight, weight, tracking, transform? }` | `-family`, `-size`, `-line-height`, `-weight`, `-tracking`, `-transform`                                       |
| `transition` | `{ duration, easing, delay? }`                               | `-duration`, `-easing`, `-delay`                                                                               |

Never hand-write a `clamp()` in a component. If a size should be fluid, it is a
`fluid` token and the build does the arithmetic — which `tests/interaction` then
checks at both endpoints in a real browser.

## Lengths, px and rem

The tables in CLAUDE.md §6.2 are in px, and so are these files. The build converts
them to rem so type and spacing still answer to a reader who has set a larger
default font size. Lengths of 4px and under stay in device pixels on purpose:
hairlines, the focus ring and the 3px arrow nudge are meant to be crisp, not to grow.

So `--size-44` is `2.75rem` and `--size-1` is `1px`, and both are the value the
table says at a default root size. Changing `ROOT_FONT_SIZE` in `build.mjs` would
change what the px figures mean, so don't.

## Modes

`modes/dark.json` holds only what dark changes. The build also writes a
`[data-theme="light"]` block, derived from `:root` rather than hand-written, so a
light subtree can sit inside a dark page — which is how `/system` shows both themes
at once, and a fair test that the theme attribute composes in both directions.

A mode may only override a path the semantic tier already declares. Introducing a
new token from a mode fails the build with a message saying so.

## Adding a token

1. Decide the tier. Most additions are a semantic role or a component dial.
2. Give it a `$description`. It is the only documentation this token will ever have,
   and it is what `/system` shows next to the value.
3. `npm run tokens`, then look at `/system`. The token is on the page, in both
   themes, with its description, with no further work.
4. If it is a colour a mode should change, add it to `modes/dark.json` too.
