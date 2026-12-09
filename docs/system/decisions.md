# Decisions

Dated. What was decided, why, and what it replaced. Anything that changes the
system goes here (CLAUDE.md §12).

---

## 2026-12-09 — Phase 0 and 1

### Node 26.15.0 (LTS), not the installed 22.17.0

Astro 7 requires Node `>=22.23.4`. The machine has 22.17.0, which Astro refuses to
start on. `.nvmrc` pins **26.15.0**: it is the current LTS and the default for new
Vercel projects, so local and production agree.

**Dimitar needs to install it.** Until then `npm run dev` and `npm run build` fail
with a version message. Easiest route is nvm:

```
nvm install && nvm use
```

Replaces: nothing. This was the first thing the build hit.

### TypeScript 6, not 7

TypeScript 7 is current, but `@astrojs/check` accepts `^5 || ^6` and
`typescript-eslint` accepts `<6.1.0`. 6.0.3 is the newest version both the type
checker and the linter support. Revisit when `@astrojs/check` ships TS 7 support.

### `astro/tsconfigs/strictest`, with `exactOptionalPropertyTypes`

The brief says TypeScript strict; this is the strictest preset Astro ships. One
consequence worth knowing: an optional prop that may be _passed_ as `undefined`
must be typed `foo?: string | undefined`, not `foo?: string`. Every component here
does that.

### Four dependencies beyond the ones CLAUDE.md names

§12 says to name any addition and why.

| Package                    | Why                                                                                                                                                                   |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `postcss-html`             | Stylelint cannot parse an `.astro` file without a syntax. Component CSS lives in `<style>` blocks, so without it the token rules would only ever check `src/styles/`. |
| `eslint-plugin-jsx-a11y-x` | `eslint-plugin-astro` needs a JSX a11y plugin as a peer. The original `eslint-plugin-jsx-a11y` caps at ESLint 9; this is the maintained fork that supports ESLint 10. |
| `globals`                  | ESLint 10 flat config has no `env`. This is how `console` and `process` are declared for the build scripts.                                                           |
| `@eslint/js`               | The recommended base ruleset, imported explicitly by flat config.                                                                                                     |

All four are tooling. None ships to the browser.

### Fluid sizes are emitted in rem, not px

CLAUDE.md §6.2 gives the type and space scales in px, and the token files are in px.
The build converts to rem (÷16) so a reader who has set a larger default font size
gets larger type — a px `clamp()` ignores that setting entirely, and the phase 7
target is accessibility 100.

The figures are unchanged at a default root size: Statement is still exactly 26px at
390px wide and 40px at 1440px, and `tests/interaction/system.spec.ts` asserts both
endpoints in a real browser.

Lengths of **4px and under stay in px**: hairlines, the 2px focus ring and the 3px
arrow nudge are meant to be crisp rather than to scale.

**This is a change from a literal reading of the brief.** Say so if you would rather
have px throughout — it is one constant in `tokens/build.mjs`.

### One Style Dictionary dictionary per block

A mode and a direction redefine paths the semantic tier already owns — `color.surface`
is declared in three files. Style Dictionary keeps one token per path, so loading the
base and the overrides together let the last file win, and the default direction lost
those tokens entirely.

Each block now gets its own dictionary: the base tokens for references to resolve
against, plus one override file, emitting only what that file declared. It also means
collision warnings are turned off in that build — an override _is_ the mechanism — while
a broken reference still throws.

### `[data-theme="light"]` is generated, not written

Light is the default and already lives in `:root`, but only for the whole document.
The build also writes it out under `[data-theme="light"]`, derived from `:root`, so a
light subtree can sit inside a dark page. That is how `/system` shows both themes at
once with no script, and it is a fair test that the theme attribute composes both ways.

Hand-writing a `modes/light.json` was the first attempt and was thrown away: it
duplicated every semantic colour and would have drifted the first time one changed.

### `/system`'s own parts live in `src/components/system/`

§5 lists `primitives/`, `patterns/`, `sections/`, `islands/` and `chrome/` — the site's
component layers. `/system` needs parts of its own (swatch grid, type specimen, token
table) that are not site components and should not appear in those layers. They live in
`src/components/system/` and are not listed in the layer table.

§3.3 still holds: `src/pages/system/index.astro` composes and has no `<style>`.

### The token check guards names, Stylelint guards values

Two tools, two jobs:

- **Stylelint** refuses a raw colour or length in the properties that carry design
  values. Its scope is the _longhands_ — `transition-property` names a property, and
  `border-collapse` is a mode, so neither is in scope. A raw time inside a `transition`
  shorthand is caught by a separate disallowed-value rule instead.
- **`npm run check:tokens`** reads every `var(--…)` under `src/` and fails on a
  primitive, or on a custom property no token file declares. A typo like
  `var(--color-signl)` is silent at runtime; here it fails the build.

Then `tests/interaction` checks the result in a browser: that the properties resolve,
that dark overrides light, and that the generated clamps hit their endpoints.

### The skip link is in BaseLayout, not a component yet

§5 lists `chrome/SkipLink`. It belongs to the document rather than to a page, and
phase 2 builds the chrome. It is inline in `BaseLayout.astro` until then. **Phase 2
should extract it.**

### Two type styles beyond the eight in §6.2

§6.2's table gives eight named styles, and two lines inside it describe variants
rather than styles: Text is "1.45 (1.6 in long reading)", and Small is "17, chips 15".
Rather than have components reach for a different leading or size by hand, both are
named styles:

- **`type.read`** — Text at 1.6 leading, for note and case-study bodies.
- **`type.chip`** — Small at 15px, for the inside of a Chip.

Both appear on `/system` with the other eight.

---

## Still open

- **The domain.** `astro.config.mjs` holds `https://example.com` in one constant.
- **Satoshi's self-hosting licence.** `--type-family-sans` falls through to `system-ui`
  today; no font files are in `public/fonts/` yet. Dropping or adding Satoshi is one
  line in `tokens/semantic/type.json`.
- **Vercel Web Analytics** is a settled decision but is not wired up yet; it belongs in
  `BaseLayout` in phase 2.
- **The GitHub repository and the Vercel project** are not created. The repo is
  initialised locally with a first commit.
- **`tokens/directions/_example.json`** proves the direction mechanism and is not a
  proposal. Delete it once a real direction exists.
