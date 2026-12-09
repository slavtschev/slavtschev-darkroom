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
with a version message. The machine has no version manager (no nvm, fnm, volta,
mise or asdf) and Node came from the nodejs.org installer, so the `nvm install`
line this file first carried would not have worked. Homebrew is present, so:

```
brew install fnm
echo 'eval "$(fnm env --use-on-cd --shell zsh)"' >> ~/.zshrc
fnm use --install-if-missing
```

`fnm` reads `.nvmrc`, so the pinned version is picked up without naming it.

Replaces: the original `nvm install && nvm use` instruction, written before the
machine was checked.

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

### The `?direction=` preview runs in the browser, not on the server

§6.3 says a direction can be previewed with `?direction=<name>` in development. The
first attempt read it from `Astro.url` and silently did nothing: with
`output: 'static'` Astro drops the query string from `Astro.url`, in dev as well as in
the build, because a prerendered page must not depend on one. Reading it server-side
would have worked nowhere.

It is now a tiny inline script in `<head>`, beside the theme script, so it applies
before first paint and the page never shows the default and then corrects itself.
`BaseLayout` includes it only under `import.meta.env.DEV`, so it is not in the built
site and no link can change how the site looks for a visitor. `tests/interaction`
covers both the preview and an unknown name.

### Tests run against the production build

`playwright.config.ts` builds the site and serves `dist/`, rather than testing the
dev server. Two things only come out right that way: the dev-only `?direction=`
script is correctly absent, and the CSS is minified exactly as a visitor gets it.

Two consequences worth knowing before writing a test:

- **Never compare a colour as a string.** Minification lowercases and shortens hex,
  so `#FFFFFF` arrives as `#fff`. `colorOf()` in the interaction spec asks the
  browser to resolve the token and returns `rgb(r, g, b)`, which is stable.
- **`--ignore-lock` is on the preview command.** Astro 7 keeps a lock file for its
  background servers, and a dev server that was killed rather than stopped leaves one
  behind; without the flag the whole run fails with "webServer exited early".

`reuseExistingServer` is off for the same reason: a dev server left running on 4321
would silently be tested instead of the build, and the baselines would be captured
from dev output.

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

# Phase 2 — layouts and chrome

_2026-12-09_

### The phone menu is a `<details>`, not a button and a dialog

The canvas builds the phone menu from a `<button>` and a `role="dialog"` panel,
both rendered only while a component's state says so. With JavaScript off that
markup produces **nothing at all** — no menu, and below 700px no navigation of
any kind.

§3.5 says every page reads correctly and every link works with JavaScript off,
and §13 says the brief wins where it and the canvas disagree. So the menu is a
native disclosure, which opens, closes and takes the keyboard on its own.
`menu.element.ts` then adds what a disclosure cannot do for itself: Escape, the
scroll lock, `inert` on everything behind it, and `role="dialog"`/`aria-modal`
— added **by the script**, because a disclosure claiming to be a modal it
cannot enforce would be a lie.

Replaces: the canvas's button-and-dialog construction.

### The menu's own button is lifted over its panel

The panel covers the viewport. A close button left underneath it would be
unreachable, and a second button inside the panel would be one more control to
keep in step with the first. So when the menu is open the `<summary>` is raised
above the panel (`z.menu-control` 25 > `z.menu` 20) and its bars cross into a
close mark. One control, both jobs, no script needed to keep them agreeing.

This was found by writing the test, not by reading the code.

### The lockup switches script with no JavaScript

The canvas animates the name from component state. Everything it computes —
each letter's opacity, offset and squeeze — turns out to be derivable from a
single number, so `--lockup-on` (0 Latin, 1 Cyrillic) drives all of it through
`calc()`, and the Header only sets that one property on `:hover` and
`:focus-visible`.

The same trick gives `Square` its hover state: a link sets `--square-show: 1`
and the mark arrives hollow, while every rule about how the mark looks stays
inside Square. A component owns its appearance; whatever owns the state sets
one number.

Replaces: porting the canvas's JavaScript. `paths.ts` is still generated from
the canvas, since the path data is not a decision.

### The footer's clock is filled in on the client

The canvas renders "Sofia, HH:MM" on the server. This site is static output —
built once, served for months — so a time in the HTML would be wrong by the
time anyone read it. The server renders **"Sofia"** alone and
`clock.element.ts` adds the time and keeps it current. With no script the label
is shorter and still true.

Replaces: the canvas's server-rendered time.

### The phone breakpoint is 700px, not 720px

The canvas switches to the phone menu at 720px. §6.2 ties the phone menu to
`bp.sm` = 700px. The brief wins (§13).

**Worth Dimitar's attention:** §7.3's Home grid says "<720px: one column", so
the brief itself uses both numbers. If the grid and the menu should break
together, one of them needs to move.

### Two primitives arrived in phase 2

`Square` and `Link` are phase 3 in §11, but the chrome cannot be built without
them — the header's mark is a Square, the footer's profile links are Links.
Building them now and extending them in phase 3 is less work, and less churn,
than writing them twice.

`Square` gained two options the brief does not name:

- `size="dot"` (7px) beside `size="mark"` (10px). §7.1 says 10px; the canvas
  uses 7px in the header and the footer, where 10px beside 17px text is too
  heavy. Both are tokens.
- `place="inline"` beside `place="before"`. In a nav link the mark sits in the
  gap _before_ the label; in a menu row it sits _in place of_ the number.

### `settings` arrived in phase 2 as well

The chrome renders the name, the navigation, the address and the profile links,
all of which §8 puts in the `settings` singleton. The schema and the seed are
therefore phase 2, not phase 4. Only `settings` — the rest of §8 is untouched.

**It is seeded from the canvas** (the real address, the real profile URLs) and
marked `placeholder: true`. §8 says not to copy real copy into content yet, and
names what it means by that: case lines, note drafts, Found, ThreeSquares
phrases. None of those are here. Settings is configuration, and a footer with
`[email@example.com]` in it cannot really be checked. Say the word and it
blanks.

### Visual baselines run under reduced motion

A full-page screenshot does not scroll, so any block still waiting on the
reveal observer is captured hidden — the footer's address went missing from the
first set of baselines for exactly that reason. Under reduced motion nothing is
ever hidden and no animation is caught half-finished, so the baselines are the
same every run. That reveals and page fades actually work is tested in
`tests/interaction`, which can scroll.

### Stylelint accepts a `calc()` built only from tokens

`declaration-strict-value` rejected `calc(var(--square-size) / -2)`. The rule's
job is "no raw values", and a calc of tokens has none. It now accepts a value
that reads at least one custom property and contains no literal length of its
own — so `calc(var(--i) * var(--menu-stagger))` passes while
`calc(24px + var(--x))` still fails. Checked with a probe file, both ways.

### Vercel Web Analytics is wired up

`<Analytics />` from `@vercel/analytics/astro`, in `BaseLayout`'s head. Cookie-
free, so there is no consent banner — which is why §2 chose it. It no-ops off
Vercel, so local runs and the test suite are unaffected.

---

## Still open

- **The domain.** `astro.config.mjs` holds `https://example.com` in one constant.
- **Satoshi's self-hosting licence.** `--type-family-sans` falls through to `system-ui`
  today; no font files are in `public/fonts/` yet. Dropping or adding Satoshi is one
  line in `tokens/semantic/type.json`.
- **The GitHub repository and the Vercel project** are not created. The repo is
  initialised locally with a first commit.
- **`tokens/directions/_example.json`** proves the direction mechanism and is not a
  proposal. Delete it once a real direction exists.
- **`src/components/sections/Placeholder/`** is temporary. Every use of it goes in
  phase 5, and so does the folder.
- **The phone breakpoint** — 700px for the menu against §7.3's 720px for the Home
  grid. See above.
- **The dynamic routes** — `/work/[slug]`, `/notes/[slug]`, `/pieces/[slug]` — need
  content collections, so they are phase 4. Phase 2's "every route renders a shell"
  covers every route that can exist yet.
