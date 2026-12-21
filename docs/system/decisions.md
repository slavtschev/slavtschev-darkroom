# Decisions

Dated. What was decided, why, and what it replaced. Anything that changes the
system goes here (CLAUDE.md §12).

---

## 2026-12-09 — Phase 0 and 1

### The frame is the layout box, not the content width

I had read `grid.frame` as the width of the content, so the side margin was
`max(side-base, (100vw - frame) / 2)` and a 1920 window gave 160px margins
around 1600px of content. The ramp was carried to 1696 to match.

`At1920.dc.html` measures it and says otherwise: a 1920 window stopped at
1600 gives **208px margins and 1504px of content**, with a six-column card at 740. Both numbers check out against the frame being the whole layout box:
1504 = 1600 - 2 x 48, and 740 is six columns of 1504. So the margin is
`side-base + max(0, (100vw - frame) / 2)`, taking all of the overflow, and
the design stops growing when the **window** reaches 1600 — not 1696.

Three things follow. The type ramp's ceiling is now the value the slope
reaches at 1600 (Title 95.9 rather than 100.7). A fluid space that leaves its
`max` out gets the same treatment, computed from the frame rather than
written down, which is how `space.section` reaches 176 and `section-minor`
107.2 — the two made-up primitives they needed before are gone.
`grid.side-base` keeps an explicit 48px cap, because the content width inside
the frame is defined as the frame less two of them.

### Satoshi is self-hosted, and the licence says so

§2 recorded the self-hosting licence as unconfirmed. It is confirmed. Satoshi
is Indian Type Foundry's, free through Fontshare under the ITF Free Font
Licence (v2.0, 17 Aug 2026). Clause 01 permits self-hosting "including
through standard webfont technologies such as CSS @font-face", free for
commercial use, and calls self-hosting the recommended way to use it.

Clause 02 forbids subsetting, format conversion and any other change to the
files, so `public/fonts/` holds the official woff2 as distributed — not
stripped to Latin, not recompressed. Two weights, 25 kB each, preloaded,
`font-display: swap`.

One consequence worth naming: §6.2 says the Display line is "measured to fit
... sized by its island", and the island was not measuring it. It is now —
the glyphs are measured on a canvas and the result replaces the character
count CSS was estimating from, again when the webfont lands, because until
then it is the fallback's glyphs being measured.

### One way out of the viewer, and a strip under the piece

The viewer had both a Close on the layer and an "All pieces" link in the
piece, which made two doors out of one room. The canvas has one: Close at the
top right, an outline square, the word, the cross. The layer's own button is
gone and it listens for the piece's instead.

That control is a link, not a button, because the same markup is the whole of
`/pieces/<slug>`: with no script there is no dialog to close, only a board to
go back to. Over the board the layer stops the navigation and closes.

The arrows are the canvas's too — two 48px boxes sharing one hairline, beside
the counter rather than around it. And the strip the canvas puts under the
piece is there: every slide at 48px, the one showing marked in Signal. With
no script each thumbnail is a link to its slide, which is already on the page.

### The closing line stopped being marooned

Two gaps were doubled. `main` padded its own bottom _and_ the footer padded
its top, so every page on the site closed on two section gaps; the footer
owns that gap now and `main` adds nothing. The invitation then added a third
on top of the sections stack, so it is marked `data-continues` and takes the
stack's continuing gap instead of padding itself. At 1440 the stretch from
the last note to the footer went from 518px to 236px.

Its slot also stopped moving. Each slot is as wide as its longest word and
holds that width, so a swap moves nothing after it — the width was being
animated before, which dragged the tail of the line on every change. The cost
is a little slack after a short word, so the comma goes _inside_ the slot and
travels with the word: slack between a word and its own comma reads as a
mistake, the same slack after the comma reads as a word-space.

### A role may be undated, and the tools are the real nineteen

The roles and tools are Dimitar's now (About.dc.html). Two things followed.

**`years` is optional.** One of the five roles has no year in the canvas: the
move from design support to video and automation at Storytel is given as a
change of role, not of year. The schema required a string, and writing one to
satisfy it would have been inventing a date. `RolesTabs` joins place and years
with " · " only when there are both, so that role reads "Storytel".

**The tool ids changed.** The six placeholder tools became the nineteen he
named, in six groups, so `illustrator`, `code` and `cinema-4d` no longer
exist. Three placeholder pieces referenced them and the build failed on the
broken references — correctly. They now point at `photoshop` and
`extendscript`, real tools of the same kind. The pieces are still
placeholders; only their references moved.

Marks: Figma and Webflow carry the SVG from his own repo, lifted from the
canvas rather than retyped. The Adobe apps deliberately have none — the canvas
gives them a monogram badge instead of a reproduced logo, and that badge is
not built here: it needs a schema field and an 8px/700 setting, and §2 loads
Satoshi at 400 and 500 only. They show their names, which is what the canvas
does for the other thirteen anyway.

### Code blocks are one ink, not a syntax palette

Writing the first real note put the first real code block on the site, and axe
failed it three ways at once.

Two were the block's own head: `Text` carries `data-tone="muted"`, which is
`--color-muted` and follows the theme, while the block keeps a dark ground in
both themes. In light mode that is #6B6B6B on #1F1F1F — 3.09:1. The head now
answers with `--code-muted`, which is 5.0:1 on that ground.

The third was the highlighter. Astro's default Shiki theme painted its own
background (#24292E) over `--code-fill` and set comments at #6A737D — 3.04:1,
and nothing in this repo had any say in either, because they arrive as inline
hex on every token.

Shiki is now set to `css-variables`, so it emits `var(--astro-code-*)` and
`Code` answers with tokens: `--code-ink` for every token, `--code-muted` for a
comment. That is how the canvas sets code (Note.dc.html: one colour, the
comment in #8F8F8F, which is `color.grey.400`, which is `code.muted`) and it
is §3.8. A highlighter's theme is a second design system arriving uninvited,
with its own palette and its own contrast failures.

### A phrase's line break, and the square a line names

Writing Info's real copy turned up two places where the ThreeSquares island
had quietly made content do its job.

**The break after the comma.** §7.4 says a phrase breaks after its comma. The
island did not do that: it split on a newline the entry had to contain, which
is layout living in content (§3.1) — and since nothing turned that newline
into a break, it only ever affected measurement. The phrases wrapped wherever
the box allowed. `partsOf` now splits on the first comma, for both measuring
and setting, and entries hold plain sentences.

**The line with one pair crossing.** The canvas names the square that would
complete the middle: "The middle needs technology too." The entry held one
fixed string, so that was lost. `states.onePair` now takes `{missing}`, filled
from the crossing pair. The words are still content; only the name is worked
out.

Both are small, but they are the difference between the phrases looking
considered and looking arbitrary — which is the whole point of the island.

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

## 2026-12-09 — Phase 3: primitives and patterns

### Slot is a primitive, not a pattern

CLAUDE.md §7.1 lists `Slot` under patterns (layer 2) and also says `Media` — a
primitive, layer 1 — shows a Slot when its picture is missing. A layer may only
use the layers below it, so as written those two cannot both hold.

Slot depends on nothing at all, which is what layer 1 means, so it moved there.
The alternative was for Media to draw its own empty state from the same `slot.*`
tokens, which is the same pixels and twice the CSS.

**Dimitar:** this is a correction to §7.1's table, not a new component.

### The light and depth gradients on a card are gone

`Card.dc.html` lays two radial gradients over the cover: a soft highlight that
follows the pointer (`mix-blend-mode: soft-light`) and a vignette, both fading
in over 420ms, plus a 1.014 scale on the whole stage over 700ms.

§3.8 says no gradients and no gratuitous motion, and §13 says this file wins. So
the card keeps the one thing the gradients were decorating — the poster
crossfading into its loop — and drops the rest. Stylelint would have refused the
gradients anyway.

**Dimitar:** this is the largest single thing dropped from the canvas so far.
Worth a look at a card on Home in phase 5 to see whether the cover feels flat
without it. If it does, the honest fix is a different crop or a better still,
not a gradient.

### Off-scale values from the canvas snapped to the scale

The canvas uses a 20px gap between a lead card's cover and its name, and 6px
between a name and its line. §6.2's space scale is 8, 12, 16, 24, 48, 64, 96, 160. Rather than add 20 and 6 as primitives and break the scale, those became
24 and 8. Same for the row's asymmetric 24/26 padding, which is now 24 both
ways, and the row arrow's 4px travel, which is `motion.nudge` (3px) like every
other arrow on the site.

### Card has one viewport query, and it is not a mistake

§9 asks components to prefer container queries. The lead card's crop is the one
exception: it follows the page, not the card. At full width the lead is a row of
its own and takes 3:2; from 1200px up it sits in eight columns and takes 4:3.
The card's own width cannot distinguish those, because a full row at 1199px is
_wider_ than eight columns at 1440px. The page has to say.

Row, by contrast, is a true container query — it drops its arrow when it is
narrow — and it renders its own container host to do it, since an element
cannot query itself and a list cannot be trusted to remember.

### The lead card's title is Statement, and that is one token away from the canvas

§7.3's table says the lead shows "Title (Statement)". The canvas sets it from
32px to 64px — larger than Statement (26–40) and smaller than Title (36–88), a
size that is not one of the nine named styles.

The brief wins, so `card.title-lead` points at `type.size.statement` today. It
exists as its own dial precisely so the canvas's intent is one value away.

**Dimitar:** as it stands the lead and the feature cards are set identically and
the lead reads as the lead only through its area and its crop. If you want the
canvas's hierarchy back, say so and it is one line — but it would mean a tenth
type size, or a card that is allowed its own.

### Meta holds values, not name-value pairs

A first pass built it as a `<dl>`, because "Client: Yettel" is a pair. But
nothing in the design ever shows the names, and `CardData.meta` is a list of
strings — the adapter has already decided what to show. It is now a `<ul>` with
an optional `names` array that is announced and not shown.

### Fixtures for /system are not content placeholders

`scripts/system-fixtures.mjs` writes three grey fields at 4:3, 3:2 and 16:10
into `src/assets/system/`, so Card and Media can be shown with a real picture.
They are style-guide furniture. The content placeholders §8 asks for — a
`scripts/placeholders.mjs` writing into the collections — are phase 4.

### Text's second prop is `variant`, not `style`

§7.1 describes Text as "renders a named type style: `as`, `style`". A prop
literally named `style` is parsed as an inline style by every HTML-aware tool:
Stylelint reads `style="statement"` in an `.astro` file as CSS and fails with a
syntax error, and an editor will highlight it the same way.

It is `variant` — §3.4's own word for a closed union — and the component says
why at the top of the file.

**Dimitar:** a wording change to §7.1, not a change to what the component does.

### /system's baseline is shot section by section

/system is 47,000px tall. A full-page screenshot of it came out with every
Media and Card cover as an empty box, and no amount of scrolling, eager
loading or forced decoding fixed it — Chromium will not paint an image that
far outside the viewport. The baseline therefore _matched an empty box_, and
would have gone on matching on the day a picture broke.

Each `section[id]` is now its own baseline, taken as an element screenshot,
which scrolls to what it is shooting and so paints. A failure now names the
part of the system that moved rather than invalidating one 2MB stitch of all
of it. The other five routes are short enough to stay whole-page.

The spec also loads every lazy image and asserts that none is broken before
any shutter opens — the check that would have caught this in the first place.

### Bugs the specimens caught

- A `Row` with no `index` slid its title into the 48px number column and wrapped
  one character per line. The index cell is now always rendered, empty or not —
  which a half-numbered list needs anyway.
- `/system` had two sections with `id="system-primitives"`: the token tier and
  the new gallery. Invalid HTML, and the second was unreachable by anchor.
- `Link` was carrying its own copy of the arrow paths. Both it and `Row` now
  read from `Icon`'s table, so there is one arrow.

## 2026-12-09 — Phase 4: content

### The schemas are the editing interface, so they say what to do

Dimitar writes these files by hand or through Claude, and there is no CMS to
validate anything. So a field that is easy to get wrong carries its own
message: a bad slug says what a slug looks like, a thirteen-word line says a
line is twelve words at the outside, a piece with no slides says a piece is
its slides. The build stops with a sentence rather than a type error.

Two of those limits come from the canvas's own content rules rather than from
§8: the twelve-word line (rule 06) and brackets marking what is missing
(rule 05).

### `line` is checked at twelve words

The canvas says "one line per entry, under 12 words", and the same line shows
on the card, the row, the 404 and Next. A line that only works in one of those
is the common failure, so the schema counts the words.

### A draft is decided once, at module scope

`SHOWS_DRAFTS` is read from `import.meta.env.PREVIEW` once in
`src/lib/content.ts`, and every list function filters on it. No page filters
drafts itself: the one page that forgets is the one that leaks a draft, and
the only way to be sure none forgets is to give them no way to.

`npm run preview:drafts` builds with them.

### Two different kinds of "unfinished", reported separately

`npm run report:placeholders` distinguishes an entry that says
`placeholder: true` — expected, a list to work through — from a bracket in a
`live` entry that does _not_ say it is a placeholder. The second is a bug by
the canvas's rule 05, and it is the one that would ship silently.

`npm run guard` runs the report in strict mode when `VERCEL_ENV=production`,
and `build` runs the guard. A preview deployment is left alone, because
looking at work in progress is what previews are for. Verified both ways: a
production build exits 1 today, a local build passes.

### The adapters decide what is shown, never how

`src/lib/adapters.ts` is the only place that knows a case study has `years`
and a piece has a `client`. §7.3 says a piece card shows client, type and
year — so the adapter puts the _client_ in `title` and the piece's own name
nowhere. That is the adapter's call, and Card never learns there is such a
thing as a piece.

The accent takes `edgeOnLight` or `edgeOnDark` depending on the theme it will
be drawn on, which is why both are in the entry.

### /system renders the real content, not a fixture

The Content section runs the seeded entries through the real adapters into the
real components. If a schema, an adapter and a card stop agreeing, that is
where it shows — including the three rules that fail silently: numbers coming
off `order`, Next wrapping from the last case study to the first, and a
reading time counted off the body. All three are asserted in
`tests/interaction/content.spec.ts`.

### A bug worth keeping

`report-placeholders.mjs` read its own directory with
`new URL(...).pathname`, which leaves a path percent-encoded — and this
project lives under a folder with a space in it, so it could not find
`src/content` at all. It is `fileURLToPath` now. Worth remembering for every
script here: pass a URL object to `fs`, or convert it properly, never
`.pathname`.

---

## 2026-12-10 — Phase 5: pages

### Component tokens emit `var()`, not the colour they resolved to

**What.** The token build now writes a token whose whole value is one reference —
`"$value": "{color.raised}"` — as `var(--color-raised)` instead of the hex it
resolved to. Anything computed (a fluid clamp, an expanded composite part, a
value with text around the reference) is emitted as it resolved, as before.

**Why.** This was a bug, found by looking at Info in dark: the ThreeSquares slot
stayed `#F5F5F5` on the dark ground. `slot.fill` points at `color.raised`, and
`color.raised` _is_ overridden in dark — but the component tier had been
flattened at build time, so the dark block changed a variable nothing read any
more. Every component colour dial had the same fault. Pointing at the semantic
token is the whole reason the tier exists (§6.1), and it is what lets a
direction or a mode reach a component without touching it (§6.3).

**What it replaced.** Resolved literals for every component token.

### `/pieces/type/<slug>`: the filters are pages

**What.** Filtering the pieces board by type is a set of static pages — `/pieces`
and `/pieces/type/<slug>`, one per type that has pieces in it — not a query
string. `Filters` renders links to them; `BoardPage` is the one component both
routes render, so the two cannot drift apart.

**Why.** §7.4 asks for this choice to be made and recorded. A query string
cannot work on a static host without script, and §3.5 says every link works
with JavaScript off. A page per type also means each filter can be shared,
bookmarked and found, and the back button behaves. The `FilterBar` island in
phase 6 upgrades the links into an in-place filter and keeps the address in
step with the History API — an enhancement over something that already works.
A type with nothing in it gets no page and no filter: a choice that can only
empty the board is a dead end.

### The phone breakpoint is 700px, everywhere

**What.** One breakpoint at 700px (43.75rem). The Home grid's second step is at
1200px, as the canvas has it.

**Why.** CLAUDE.md contradicts itself: §6.2 puts `bp.sm` at 700px, §7.3 puts the
Home grid's one-column step at 720px. Nothing in the canvas argues for the 20px,
and two breakpoints 20px apart is not a design decision anybody made — it is a
number that drifted. §3.8 says ask what can be removed. **Dimitar should know
the brief disagrees with itself here.**

### A case study's `<h1>` is Statement; the body's opening line is Title

**What.** `CaseTop` sets the title at Statement. A case body may open with
`<Opening>`, which is an `<h2>` at Title — larger than the title above it.

**Why.** It is what `reference/canvas/Yettel.dc.html` does, and it is right: the
frame states which case this is, and the body states what the case is about.
The second is the sentence worth reading, so it is the one set large. This
clarifies §6.2 ("Title: page titles: note, case study, 404") rather than
contradicting it, but it is a deviation worth naming.

### The page singletons get typed readers

**What.** `src/lib/pages.ts` exports `getHome()`, `getInfo()` and `getNotFound()`.
Each asks for the part its page cannot do without and throws a sentence naming
the file and the field if it is missing.

**Why.** Home, Info and the 404 share one collection, because they are one kind
of thing. That means one Zod schema covering three shapes, so every field is
optional and TypeScript cannot know Home has a hero. The readers put the types
back and turn a missing singleton into a build that stops rather than a page
that goes out half-built.

The same collection's loader now keeps the file name as the id
(`generateId`), so `notFound.json` is `notFound` and not `not-found`: §5 names
these files, so the file name is the contract.

### Redirects are generated from the content

**What.** `src/pages/redirects.json.ts` emits every `redirectsFrom` as a redirect;
`scripts/redirects.mjs` runs after the build and writes them into the
`redirects` key of `vercel.json`, leaving the rest of that file alone.

**Why.** §4 says a renamed slug keeps the old one in `redirectsFrom`. The list
then exists in the content, where the rename happens, and nothing has to be
kept in step by hand.

### `npm run look`

**What.** `scripts/look.mjs` shoots a page at 390, 1440 and 1920, in light and
dark, slicing each into bands of about a screen and a half. The images go to
`.look/`, which git ignores.

**Why.** §9 and §12 ask for every page to be reviewed at three widths in both
themes, which is a dozen tall screenshots per page. This is for looking at, not
for asserting — the tests in `tests/` are what hold the site still. It found
the component-token bug above.

### The piece card's fields follow §7.3, not the canvas

**What.** A piece card shows client, type and year.

**Why.** §7.3 says so and §13 says this file wins. **The canvas's board
(`Work.dc.html`) shows more — kind, count, title and line — and reads better
for it. Worth Dimitar's decision.**

---

## 2026-12-10 — Phase 6: islands

### A new semantic colour, `color.faint` — **reversed in phase 7, see below**

`#C9C9C9` light, `#444444` dark, between `line` and `muted`. The Info hero sets
a whole passage below Muted so that the few words lifted out of it into Ink
carry the meaning; at Muted the lift does not read, and at `line` the passage
cannot be read at all.

**This is a change to §6.2's colour table**, which has no such role. Added as a
token (`tokens/semantic/color.json`, `tokens/modes/dark.json`) and as a `tone`
on `Text`, with its limits written into the token's description: never a label,
never a link, never the only place something is said. **§6.2 needs the row.**

### ThreeSquares' state lines are the island's real states

The seed had `states: {apart, pair, all, dragging}`. The island has four
arrangements and "being dragged" is not one of them — while a square moves, the
line says what the arrangement is at that moment. The schema is now
`{all, twoPairs, onePair, none}`, which is still §8's "four state lines".

### Phrases are measured, not tabulated

The canvas carries a table of word widths in Satoshi, in em, so the part knows
whether a phrase fits before it shows it. **The Satoshi licence is unconfirmed
(§2)** and the fallback is `system-ui`, so a table for one family would quietly
lie about another. The island measures the words as they are actually set, with
a canvas `measureText` against the computed font.

### The pad is sixteen cells by six at every width

The canvas uses 16×6 on desktop and 12×7 on phones. One grid means the still
rendered at build time and the live pad are the same pad, and the fallback is
the real thing rather than an approximation of it. A phone gets a short pad.
**Worth Dimitar's eye on a real phone.**

### The viewer is a real `<dialog>`; the board fetches

Escape, the top layer, the focus trap and making the rest of the page inert are
the browser's work. The layer fetches the piece's own page and lifts the
`<dm-viewer>` out of it, rather than rendering every piece into the board: each
filtered or piece page stays the truth about what is on it, for a search engine
as much as for a reader.

It copies over any style block or stylesheet the fetched page has and this one
does not, because Astro bundles styles per page and the board knows nothing
about the viewer.

### FilterBar fetches rather than hiding

§7.4 allowed either static pages or a client filter. Static pages were chosen in
phase 5 and stand: the island fetches the page each filter already links to and
swaps the board and the bar. It acts on a history step only when the new address
is one of its own filters — the viewer pushes and pops over the same board, and
rebuilding it for one of those would throw away the card the viewer is about to
put focus back on.

### Two traps worth remembering

**An element made in a script carries none of a component's scoped styles.** It
cost the pen on the hero pad and the phrases on the three squares, which were
built in JavaScript and landed unstyled at the top left of the page. Every
island now renders what it needs in the markup and switches it with an
attribute, which is also what §7.4 asks for.

**`Text` does not forward `data-*`.** Anything an island must find inside a
`Text` is found by class or id. A primitive that forwarded arbitrary attributes
would be a primitive pages could style through.

---

## 2026-12-10 — Phase 7: quality

### `color.faint` is gone; Found lifts Muted to Ink

The axe pass measured it: `#C9C9C9` on white is **1.65:1**, and `#444444` on
the dark ground is **1.85:1**, where 40px type needs 3:1. It was not a near
miss, and there is no fixing it by adjusting the value — to reach 3:1 against
white a grey has to be about `#949494`, which is so close to Muted (`#6B6B6B`)
that the tier it was invented to occupy stops existing.

So the passage on Info is **Muted**, and its found words are **Ink**. That is a
lift from 5.3:1 to 15.3:1 — still plainly a lift, as it should be, and both
ends of it readable. `color.faint`, `color.grey.300` and `color.grey.700` are
deleted, and `Text` no longer has a `faint` tone.

This also settles what phase 6 left open: §6.2's colour table was right not to
have the row.

### The slides are a carousel, not a list

`role="group"` is what names a slide to a screen reader, and it is not a role
an `<li>` may take — so an `<ol>` of slides was invalid twice over. The slides
are `<div>`s now. The count a list would have announced is in the live region
and in the counter.

### A scroll container that only a mouse could reach

On a phone the token tables on `/system` are wider than the screen. They were
scrollable and not focusable, so a keyboard could not move them. They take
`tabindex="0"` and `role="group"` with the table's caption as the name — a
group rather than a region, because a dozen regions called almost the same
thing is worse than none.

The two checks disagree here: axe's `scrollable-region-focusable` asks for
exactly this, and the lint rule knows only that a div is not a control. axe is
the one testing behaviour, so the lint rule is disabled on that line, with the
reason written beside it.

### The board's cards are `h2`

They were `h3` directly under the page's `h1`, with nothing between.

### The analytics script is only emitted on Vercel

Vercel serves `/_vercel/insights/script.js` from its own edge; nowhere else has
it. Off Vercel it was a guaranteed 404 on every page — a console error
Lighthouse counted against Best Practices, and noise for anyone running the
site locally. It is now behind `process.env.VERCEL`. The comment beside it
claimed it no-opped off Vercel; it did not.

### The visual baselines were too slack to do their job

`maxDiffPixelRatio` was `0.01`. At that setting the Info hero changed colour —
40px type across the top of the page — and every baseline still passed, because
two lines of text on a page thousands of pixels tall are under a hundredth of
it. It is **0.001** now, which catches that change and still has room for text
antialiasing; two consecutive clean runs confirm it is not flaky.

### What is not measured, and why

`/system` is left out of the Lighthouse pass and the 404 is left out of its SEO
check. Both are `noindex` by design (§4), so an SEO score for them would be
scoring something deliberately turned off. Both are still in the axe pass,
which is the part that is about readers.

The axe pass runs under reduced motion. Without it, axe samples the page
during `motion.page` and reads every colour blended towards the ground — Muted
came back as `#979797` and every page "failed" contrast. WCAG judges the
resting state, which is what this measures.

### Two packages added

`@axe-core/playwright` and `lighthouse`, both dev-only, both named by §11's
phase 7 as the checks to run.

---

## 2026-12-10 — ThemeToggle

### Three choices, not two

System, Light, Dark. §6.3 says the theme follows `prefers-color-scheme` until
the visitor chooses otherwise, and a two-position switch throws that away: press
it once and there is no way back to "whatever my machine says". A machine that
turns dark at sunset should keep doing so unless someone has actually said no.
`system` is a real choice, and it is the default.

It is a **radio group** — native radios, visually replaced by the Square and
the word. A setting among three is what a radio group is for, and the browser
gives it arrow keys, a group name and the right announcement, the same way the
viewer gets Escape and a focus trap from a real `<dialog>`.

### It is a pattern, not an island

§7.1 lists `ThemeToggle` in layer 2, so it lives in `src/components/patterns/`
— but it has a `.element.ts` beside it and follows the island rules in §7.4
(hidden until upgraded, state in attributes, a live region, a keyboard path).
**Worth Dimitar deciding** whether it should move to `islands/` or whether a
pattern is allowed a script.

### The document no longer claims a theme — and that fixed a real bug

Writing the theme on `<html>` revealed something the toggle's tests caught:
**with JavaScript off, a visitor on a dark machine was handed a light page.**
The inline `<head>` script decides the theme before first paint, but with
scripting disabled entirely it never runs, and the server had already written
`data-theme="light"`.

So:

- `<html>` carries no `data-theme`. The attribute now means "the visitor chose
  this", which is a thing only the browser can know.
- The token build emits the dark block a second time, under
  `@media (prefers-color-scheme: dark)` for
  `:root:not([data-theme="light"], [data-theme="dark"])`. CSS follows the
  machine with no script at all, and an attribute, where there is one, wins.
- Choosing `system` **removes** the attribute rather than writing the resolved
  theme. Absent is what keeps the page following the machine afterwards.
- `color-scheme` in `base.css` gets the same companion.

A consequence worth having: nothing watches `prefers-color-scheme` any more.
The element used to listen and re-apply; CSS does it now, so that code is gone.

### `color.accent-edge`: the theme picks, and nothing has to ask

Three components had the same rule — `[data-theme='dark'] … { … var(--local-edge-dark) }`
— to choose between a case study's two edge colours. With the attribute now
sometimes absent, each would have needed a media-query companion, and the next
such rule would have forgotten.

It is a semantic token instead: `--color-accent-edge` is `var(--local-edge-light)`
in `:root` and `var(--local-edge-dark)` in every dark block, including the new
media-query one. `Square`, `Section` and `CaseTop` read it and no longer branch
on the theme at all. The colour itself is still content arriving as a custom
property (§3.1); the token only says which of the two is in force.

### Instances of the toggle tell each other

`/system` shows a live one above the footer's. They are separate radio groups
— sharing a `name` would make them one control — so a choice is announced on
`document` and the others move their mark. Only the one that was used speaks;
a second live region repeating it is a stutter.

---

## 2026-12-11 — A round of Dimitar's notes

### The cascade order is stated in the head

A piece opened over the board left the whole page without its side margins,
and closing it did not give them back.

`ViewerLayer` adopts the fetched page's styles into the head. Astro had put
the Pieces page's own CSS at the end of the body, so the adopted block — which
begins with the `layout` layer — became the **first** `@layer` declaration in
the document. CSS fixes layer order from the first declaration it sees, so
`layout` took first place, `reset` was appended after it, and the reset's
`* { padding: 0 }` began beating `.wrap { padding-inline: var(--grid-side) }`.
Not just that element: any `.wrap` created afterwards computed `0px` too. It
persisted because the adopted node is never removed.

`BaseLayout` now states the order as the first thing in the head, before any
bundle or adopted sheet can state a different one. `index.css` keeps its own
declaration, because it needs it for its `@import`s; `npm run check:tokens`
now fails if the two disagree, since the head's would win silently.

### The viewer fills the window

The viewer was a scrolling document inside a full-screen dialog, with the
layer supplying padding around it. `Work.dc.html` draws something else: a
fixed, window-filling grid — stage on the left, the piece's words in a column
of 320–460px beside it above 60rem, the stepper under the stage — that does
not scroll, with the page behind held still and keeping the scrollbar's width.

Rather than fork the component, `ViewerLayer` marks the copy it adopts with
`data-in-layer` and `Viewer` styles that case. The piece's own page is
unchanged: a shared link still reads top to bottom, and so does a page with
no script.

### Piece cards are square

`card.ratio-piece` is `1 / 1`, and every piece card takes it whatever the
piece's shape. This reverses an earlier decision — the board used to show each
piece in its own proportions, and a test asserted it. Dimitar's reading is
that a row of mixed ratios reads as an accident rather than a decision, and
that the piece in its own shape is what opening it is for. The test now
asserts the square.

### The menu's opening actually happens

`menu.fade`, `menu.stagger` and `menu.draw` described a choreography the page
never performed: the panel's ground fading up, then each row drawing its
hairline and lifting its word. None of it ran. A `<details>` goes from not
rendered to rendered, and a transition with no start style has nothing to
leave, so everything simply appeared at once. `@starting-style` gives it a
state to leave; the rows now wait out the fade before they move, and closing
plays the same move backwards.

The lockup in the panel was passing `cap="var(--lockup-cap-phone)"` (12px)
and `script="latin"` while the header's used the defaults (16px, switching).
Opening the menu therefore shrank the logo. The panel's lockup now takes no
props at all, so it is the header's lockup in the same bar at the same height.
`lockup.cap-phone` was read by nothing else and is gone.

### The pad keeps every line

`HeroPad` wiped the previous stroke on every new one. It now keeps them all,
drawn as subpaths of one `d` and each answered against the same grid. The only
way to lose a line is to say so: a **Clear** button, or Enter on the keyboard.
Clearing puts back the example the markup ships with — which the code claimed
to do before and did not.

### The closing invitation

A new island, `Cta`, between the notes and the footer on Home: "Let's design,
build, grow together.", where each of the three verbs is a slot whose words
take its place in turn, one slot at a time. Set in Statement, Signal on the
changing word, swapped over the 240ms `motion.settle` already gives a phrase
changing. The words are content, in `home.json`; the alternates beyond
Dimitar's own three are a first pass for him to rewrite.

It has no `aria-live` region and no controls, which is where it departs from
the island rules in §7.4 — a live region would re-read the sentence every 2.6
seconds, and there is no state to operate. It holds still on hover, stops off
screen, and never starts under reduced motion. Noted in its README as
something to settle with Dimitar.

### Copy sits at the right margin

The footer's address row is `space-between`: the email at the left edge, Copy
against the right.

### 1920: the system scales, the frame stays at 1600

Dimitar's call, after the question was put to him: keep `grid.frame` at
1600px, and make type and spacing go on scaling past 1440 so a wide screen
reads as the finished design rather than a 1440 one stretched or stranded.

Every fluid scale used to stop at 1440. The content column does not: with
`grid.side-base` capped at 48px, it keeps growing until the viewport is
1600 + 48 + 48 = **1696px**, where `grid.side` takes over and pins the column
at the frame. So between 1440 and 1696 the column grew while the type stayed
put, and at 1920 you were looking at 1440-sized type in a 1600 column.

The ramp now runs to 1696. Not by moving the 1440 anchor — the pair in each
token is still the design, and the value at 1440 is unchanged to the pixel —
but by carrying the same slope on and clamping there. Each style therefore
grows by as much as its own scale says it should:

| Style     | 390 | 1440 |  1696 |
| --------- | --: | ---: | ----: |
| Display   |  44 |  220 | 262.9 |
| Title     |  36 |   88 | 100.7 |
| Statement |  26 |   40 |  43.4 |
| Heading   |  22 |   32 |  34.4 |
| Lead      |  19 |   24 |  25.2 |
| Text      |  17 |   18 |  18.2 |
| Small     |  17 |   17 |    17 |
| Label     |  12 |   12 |    12 |

Reading sizes are physiological, not proportional, so Text barely moves and
Small and Label do not move at all. Display type is sized to its column, so it
climbs with it. That fell out of the existing slopes rather than being chosen.

`space.section` and `space.section-minor` had the same early ceiling and were
raised with it, to 192 and 112 — the next rungs, close to where their own vw
slopes reach by 1696.

`grid.side-base` was deliberately **not** extended. Its 48px maximum is what
makes the frame land exactly at 1696; letting it grow too would push the
crossover out and leave the column short of the frame.

1696 is derived in `tokens/build.mjs` from `grid.frame` and `grid.side-base`
rather than written down, because §2 says the frame may change and must stay
one token. CLAUDE.md §6.2 and §9 are updated to match.

## 2026-12-11 — Deployment, and the robots.txt that was missing

### The repo and the Vercel project

`slavtschev/slavtschev-darkroom` on GitHub, public, and a Vercel project of the
same name on the `slavtschev` team. Astro and Node 26 were both detected from
the repo; no adapter, matching §2. Pushes auto-deploy: `main` as production,
every other branch as a preview. A `preview` branch exists so there is a live
URL to look at while the content is still placeholder.

**Production fails, on purpose.** `scripts/guard-production.mjs` stops every
production build while a `live` entry is still `placeholder: true`, which is
all 28 of them. That is §8 working, not a fault to fix. Production also still
carries `https://example.com` in every canonical and in the sitemap until the
domain is named.

**Vercel Authentication is off** (Dimitar's call, 2026-12-11), so the preview
URLs open without a Vercel login. Vercel still sends `x-robots-tag: noindex`
on preview deployments, so the placeholder content cannot be indexed.

### robots.txt is a route, not a file in `public/`

§4 asks the build to generate `sitemap.xml`, `robots.txt`, canonical URLs and
the social meta. Four of those existed; **`robots.txt` did not**, for seven
phases. `/robots.txt` fell through to the 404 page.

It is now `src/pages/robots.txt.ts`, an endpoint, because the only thing it has
to say is where the sitemap lives — and that address comes from `site`, which
§2 keeps in one constant. A static file in `public/` would be a second place to
remember on the day the domain is named.

Nothing is disallowed. `/system` and `/404` are kept out of the index by their
own `noindex`, and a crawler has to fetch a page to read that: disallowing the
path would hide the tag that does the work.

### The origin is the Vercel one, for now

`SITE` was `https://example.com`, which made every canonical, `og:url`, sitemap
entry and the `Sitemap:` line point at a domain that is not his and does not
serve the site. It is now `https://slavtschev-darkroom.vercel.app` — Dimitar's
call, 2026-12-11 — so the metadata at least agrees with where the site is.

This is a placeholder for a decision, not the decision. §2 still has the domain
open, and the comment in `astro.config.mjs` says so.

The SEO tests were written against the canonical the build emits rather than a
fixed origin, so all 411 tests passed through this change without an edit —
which is the whole reason they were written that way.

### Why it went unnoticed

Nothing tested it. Every page rendered, the build passed, and Lighthouse scored
SEO 100 without the file, because its SEO audit does not require one to exist.
`tests/interaction/seo.spec.ts` now covers the whole §4 group — robots.txt, the
sitemap, canonicals against `og:url`, the social meta, and `/system` being both
`noindex` and absent from the sitemap. None of it hard-codes the origin: each
test compares what it finds against the canonical the build emitted, so the
tests keep their meaning once the real domain is set.

## 2026-12-13 — Viewer, the 1920 frame, the Home row, the closing line, Info

### The frame is 1920, not 1600

Dimitar, looking at 1920: the margins were too large. `At1920.dc.html` had
recommended stopping the layout at 1600, which gives 208 px margins at 1920.
`grid.frame` is now `size.1920`: at 1920 the margins are 48 and the content
1824; past 1920 the margins take the slack (288 at 2400). The fluid type ramp
follows the frame, so its ceilings are where the 390 → 1440 line reaches 1920
(Title 111.8, Statement 46.4, Text 18.46). Replaces: the 1600 frame.

### The section gaps keep their caps

With the frame at 1920 the two fluid section gaps, which left `max` to the
ramp, would have reached 211 and 129 px. Both caps are written again —
`space.section` stops at 160, `space.section-minor` at 96, the §6.2 values —
which was most of the "too generous" Dimitar saw in the footer at 1920.

### The footer's inner gaps are the canvas's 64

`Footer.dc.html` puts 64 px between the address and the links. The footer
had used `space.section-minor` (96 at 1440 and up) there and before the theme
setting. Both are now `footer.end-gap` = 64. Measured, not guessed: at 1920
the gaps above and below the closing line match 1440 exactly.

### Home: large, medium, small

Dimitar asked for ramotion.com's arrangement in place of a lead card and two
stacked beside it. Measured there at 1440: three 4:3 covers in a row at
roughly 1.75 : 1.4 : 1. On our grid that is `span.large` 5, `span.medium` 4,
`span.small` 3, every feature cover 4:3 (was 16:10), tops aligned so the
three step down in height, and the fourth card begins the next row on the
left. The small card's words are narrow (about 314 px at 1440), so there, and
only in the wide row, the years go under the title and the title steps down
to Heading (`card.title-narrow`). Replaces: Home.dc.html's lead-and-two.

### The closing line is a typewriter

Dimitar: one word at a time, deleted and the next typed, on a loop, moving
nothing else. "Let's design together." types design, build, scale. The slot
holds the width of its longest word from first paint (every word sits
invisibly in one grid cell, the typed one over them) and the caret is out of
the flow. Timings are tokens (`cta.hold`, `type`, `delete`, `pause`,
`blink`). A screen reader gets the whole sentence once, from a visually
hidden copy. Replaces: three slots, each crossing between its own words.

### The viewer is the canvas's

`Work.dc.html` drawn exactly: the side column is the page margin plus three
columns (390 at 1440), with kind line and Close at the top, then title, line
and formats; the stepper under the stage is the slide's caption (its alt
text, also the live region), the counter as `2 / 5`, and the arrow pair; then
48 px square thumbnails; Case study → beside it. Tools are no longer shown in
the viewer — the canvas does not show them.

### Info, against the canvas

- Roles: the list and the open role side by side (7 : 5), as the canvas has
  it, not the panel under the list. The panel's title is Statement; its links
  are the role's case studies, then its own links. The current role reads
  "Storytel, now" in its row.
- Tools: three columns of groups, each label over its chips (two on a phone).
- Outside work: each photograph's column is as wide as its ratio, so prints of
  mixed shapes stand at one height; two of the four placeholders are now 4:5
  to show it. Under them, the statement from the canvas — "I photograph
  documentary, street and experimental series." — in `pages/info.json` →
  `outside`. The canvas's "See the photographs ↗" waits for a real address
  (see Still open).

## 2026-12-13 — First real copy, a staggered Home, a smoother closing line, the canvas's interactions

**Copy.** Dimitar's own words went in: the Home hero note and the case-studies
note, the three case-study names and lines, and both notes' titles and lines.
The plugin note has its whole body; the delegation note has only its title and
line. Every one of them stays `placeholder: true` — the case bodies, the years,
the notes' dates and tags are still to come — so production still waits, as
Dimitar chose.

- **Real slugs.** `case-one/two/three` became `yettel`, `storytel` and
  `polyglot`, ordered as the Home copy lists them (Storytel, Polyglot,
  Yettel); `note-one`/`note-two` became `after-effects-plugin` and
  `what-i-delegate-to-ai`. Nothing had shipped to production under the old
  slugs, so there are no redirects.
- **The Vibe Flow note is `draft`, not deleted.** It told the same story as
  the new plugin note, from an earlier draft. Drafts never build in
  production; it is in the folder if any of it is wanted.
- **The roles now link their case studies**, as the canvas's About does:
  Intern and Creative production → Yettel, Design support → Storytel, Video
  production and automation → Storytel and Polyglot.
- **A line may be thirteen words.** The canvas's rule was twelve; three of
  Dimitar's own lines (Yettel, both notes) run to thirteen. The limit follows
  the copy. Why: the rule exists to keep a line to one card's width, and his
  thirteen-word lines do.
- **The plugin note's title** is the Home copy's ("How I built an After
  Effects plugin for video localisation."). The article's own first line ("What
  building an After Effects plugin taught me") differs; which one the note
  carries is Dimitar's call (see Still open).
- **The Notes section has no note** beside its label: the Home copy gives it
  none.

**Home grid → staggered two columns.** After Ramotion's work grid, by
Dimitar's choice; it replaced the large-medium-small rows of the morning.
Every card spans two grid rows and the second card starts on row 2, so the
right column drops and the cards interleave like bricks — with the DOM order,
the tab order and the visual order still the same. CSS only; nothing measured.
Large (4:3, the full column) and small (square, two thirds of the column from
1200px, against the outer edge) alternate in a four-beat pattern so the two
columns never agree. `span.large/medium/small` and `card.ratio-lead-mid` are
gone; `card.gap-y-cases`, `card.gap-x-cases` and `card.width-small` are new.
Why bricks and not two separate column lists: two lists read 1, 3, 2 to a
keyboard; the brick grid reads 1, 2, 3, which is also how the page reads.

**The closing line → a swap that follows the word.** The typewriter kept the
slot at the longest word's width, which left a visible gap after "build". Now
the old word lifts out (240ms), the new one rises in (from 140ms), and the
slot eases to the new word's own width over 520ms on the page's curve, so
there is always exactly one space before " together.". The rest of the line
glides with it — the one thing that moves — and the line is held at the
height of its tallest version, so nothing below it ever does. The caret, the
letter-by-letter timing and their tokens are gone.

**Interactions, checked against the canvas, part by part.** Already matching:
the header, menu, footer and Copy, the Lockup, the motion controller, notes'
contents, the case top and end rules, Found, ThreeSquares, HeroPad, and the
Info tabs (click, arrows, Home/End, the rise). What differed, and now matches:

- **Case cards' hover square** takes the case's own colours, filled, at full
  strength (Card.dc.html); a Row's number becomes a filled square too
  (Row.dc.html). New `Square` state `reveal` for both.
- **A cover comes forward 1.4% while its loop plays** (`media.lift`, 700ms).
- **Pieces board:** a card says "Open" in place of its facts when pointed at
  (`CardData.action`); a pressed card's cover settles 1.5% (`card.press`); a
  chosen filter brings its pieces up 8px, 30ms apart, five steps at most
  (`board.*`).
- **Viewer layer:** grows from the middle of the card that was pressed (fade
  140ms, grow from 97% over 240ms, the piece from 96%) and closes with a quick
  fade and a 1.5% shrink (`viewer.fade`, `viewer.art-from`, `viewer.close`,
  `viewer.close-to`).
- **Viewer:** a horizontal swipe steps; a click on the bare stage beside the
  work closes, like Escape.
- **Info tabs:** the rise is 240ms, not 180, and choosing the open role again
  does nothing, as in the canvas.

Not ported, deliberately: the canvas Card's pointer-following highlight and
darkened edges over a playing cover. Both are gradients (§3.8).

## 2026-12-13 — Landscape cards, a larger closing line, the hero's intro

- **Every case cover on Home is 4:3.** Dimitar: all of them horizontal, one
  ratio. `card.ratio-feature` now points at `card.ratio-lead`, so the small
  cards differ from the large by width alone; the stagger, the sizes and
  the outer-edge alignment are unchanged. The token stays, so the small
  cards can take another shape again in one place.
- **The closing line is set in Title**, one style up from Statement, by
  Dimitar's choice ("a bit bigger"). No new type style: Title is the next
  one in the scale (88px against 40 at 1440). The slot still measures each
  word in the type as set, so the swap needed no change.
- **The hero's intro, ported from SnapPanes.dc.html.** It was in the canvas
  and had never been built. The type rises in on `motion.rise`, in reading
  order, in CSS, so it plays without script too; the sheets fade in after
  it; then the island draws the example line by hand while the system snaps
  it step by step with a Signal pen at its head, and the pen comes to rest
  at the end, handed over. Four new tokens: `pad.intro-wait`,
  `pad.intro-draw`, `pad.intro-rest`, `pad.sheets-delay`, all the canvas's
  values. `prefix` and `ease` in `src/lib/stroke.ts`, written for this and
  unused until now, are what draw it. Why this and nothing new: it is the
  hero's own idea — hand, then system — played once, and it uses only the
  motion the system already has.

## 2026-12-13 — The board as the canvas draws it, one type size on Home

### Pieces: 4:3 covers, the hatch, the smaller words

- **Decision.** Every piece card's cover is 4:3 (`card.ratio-piece` now points
  at `card.ratio-lead`). A piece of another shape is placed inside it, not
  cropped: already 4:3 fills; at least 1.4 wide (`card.piece-wide`) runs the
  full width, letterboxed; squarer or taller sits on an 8% mat (`media.mat`).
  The rule is `src/lib/cover.ts`, reading the numbers from `tokens.ts`.
- **Decision.** Whatever the picture leaves, and a piece with no picture yet,
  shows the canvas's hatch: 10px diagonal stripes of `color.raised` on
  `color.surface` (`hatch.*`). CSS draws stripes only as a repeating gradient,
  so `hatch.pattern` is the system's one gradient, sanctioned in the tokens and
  written with `var()` so it follows the theme. Stylelint still refuses a
  gradient in any component. Principle 8 is about how a thing looks; hard
  stripes do not look like a gradient. Dimitar asked for the backgrounds.
- **Decision.** The card's words follow the canvas: a Label row of client ·
  type · year with the count of views at the far end ("Open" replaces the
  count on hover), then the piece's name in Text at 500
  (`card.title-piece`), then its line, muted. The adapter now hands over the
  piece's `title` and `line` too; §7.3's client, type and year are all still
  shown. `CardData.tally` and `Meta variant="label"` are new.
- **Decision.** Board rows are 48 apart (`board.gap-y`), as in the canvas.
- **Why.** Dimitar compared the board with the canvas: the square was wrong,
  the backgrounds were missing, the type looked larger. The canvas's piece
  title is 17–18px against our 40px Statement, so it was larger.
- **Replaces.** The square piece cover (2026-12-11) and the client-as-title
  card. The two "open" items about the piece card's fields are settled.
- **Note.** The reference screenshot for this round did not come through;
  this follows `Work.dc.html`.

### Home: one type size, small cards at 72.5%

- **Decision.** Every Home card sets its words alike. `card.title-lead`,
  `card.line-lead`, `card.measure-lead` and `card.media-gap-lead` now point at
  the ordinary card's tokens (the lead's line was Lead), and the rule that
  stepped a narrow card's title down to Heading is gone, with
  `card.title-narrow`.
- **Decision.** From 1200px a small card is 72.5% of its column
  (`card.width-small`), measured from the reference grid Dimitar chose (442 of
  610px). Two thirds left the middle almost half a column wide.
- **Why.** Dimitar: too much empty space between the columns, and the text
  should be one size whatever the card's size.
- **Note.** With three case studies the right column holds one small card, so
  the middle stays open further down than it will with a fourth, which is
  large and on the right.

## 2026-12-14 — Two composed case studies: Yettel and Storytel

Both built from approved handoff packages (`design/HANDOFF.md` in each), and
both replace a placeholder body in place.

### A body can compose its own sections

`caseStudies` gained `body` (`prose` | `sections`) and `learned` (`show` |
`hide`). A `sections` body is not wrapped in `Prose`: it brings its own
sections, inside `CaseBody`. `learned: hide` leaves CaseEnd's list of lessons
out, because both cases end on their own "what it taught me", and Next then
follows at `space.section-close`. Polyglot and Photography keep the defaults.

### The shared case set

Yettel's frame, section, copy and closing devices moved to
`src/components/case/` the moment Storytel needed them (§8's rule), and their
tokens from `yettel.*` to `case.*`. Each case keeps only what is its own. The
Recap now takes any number of steps (Yettel five, Storytel four).

### The case's colours, two more of them

`colours` gained three optional fields: `onFill` (text on the brand fill),
`inkOnLight` and `inkOnDark` (the brand colour when it is text). They become
`color.accent-on` and `color.accent-ink`; without them both fall back to the
edge, as before.

**Storytel's edge is now #FF5C28 in both themes**, as the canvas's CaseTop,
CaseEnd and Header all draw it. It was #14110F on light. This changes
Storytel's square in the header, on its card and in its row across the site.

### Breakpoints become container widths

The handoffs' 720, 960 and 1024px windows are container queries on `case`
(42, 56 and 59.6rem of content), plus a few inner ones the stages need. Below
720 is the phone arrangement; 720–959 the stacked one.

### Handoff type against the site's tokens

The handoffs' own clamps give 87.84px for the hero line and 40/44.8 for a
statement at 1440. The site's Title and Statement tokens give 88 and 40/44
(line height 1.1, not 1.12). Kept the tokens: within a pixel, and one type
scale. The tests allow a pixel.

### What the restraint rules changed

No shadows, gradients or rounded corners (§3.8, and stylelint), so:
outlines with a negative offset where the designs draw an inset shadow; a mask
token (`storytel.fade-mask`) for the hero track's fade; an SVG pattern for a
hatch; grid lines as elements. They look the same.

### Without script

Every island's page reads whole with no script: all of a tab set's panels
under their names; both of Storytel's sides one after the other; the lens
showing the whole system and listing every question; the honest bit's answers
rendered disabled at their starting values with their verdict.

### Exceptions, to confirm with Dimitar

- **Storytel's hero track** has no keyboard path and no live region (§7.4
  asks both of every island). It reads out the version under the pointer, which
  is decoration: the captions under it say what it shows.
- **Storytel's focus ring** is the brand edge at a 3px offset, as designed,
  not the site's 4px. Yettel's is the site's.
- **A job tab's second line** is at 0.8 opacity, not the design's 0.72: on the
  pressed tab's orange, 0.72 measures 4.0:1 and fails WCAG AA.
- **The sticky switch** is `z.bar` (5), under the header (10). The design says 30.

### The timeline is 44rem

The designs set the closing timeline 44em wide on a 16px base. In em it grew
with the desktop body text to 792px; `case.measure-timeline` is 44rem (704px).
This narrows Yettel's timeline too, to what its handoff measured.

## 2026-12-21 — Closer to the artifact: the pads, the squares, Found; a closed Home grid; the name

Dimitar's round of refinements, and `HANDOFF-home-case-grid.md`.

### The hero's grid was scaled away

The pads were drawn with strokes that scaled with the drawing, so a hairline
came out under a pixel and looked transparent. They are now `non-scaling-stroke`
at the artifact's own values: 1px Line, 2px strokes, 14px crop marks. The grid
is the artifact's 12 × 7 (it was 16 × 6), and side by side its rows fit the
window. Clear moved into the hand's caption row. Kept from before: several lines
stay on the pad at once, where the artifact replaces the last.

### Home closes on four cases

Replaces the staggered two columns after Ramotion's grid. Eight columns, one gap
that is a share of the list's width; the slots are tables in `CardGrid`. Any
number but four runs the handoff's open pattern. The switch to one column is at
a 1024 window, not 700.

- The handoff's light and edge gradients over a cover are left out, as before:
  no gradients (§3.8).
- Loops are fetched on the first hover, not when near. Together they are
  megabytes.
- **Photography sites** is the fourth case. The handoff takes its page to exist;
  it did not, so it is a placeholder in brackets.

### The name turns once per visit to it

Slower (520ms a letter, 45ms apart; it was 240 and 12), only for a pointer that
stays 120ms, and never because a page loaded. After a click the pointer is still
on the name, so hover alone replayed the change on every page. An inline script
in the Header carries the state across and waits for the pointer to leave.

### The closing line's first round is quick

`cta.hold-first`, 700ms a word, until the line is back at its first; then
`cta.hold`.

### Found goes faint, then settles

The artifact's timing, and its faint passage — but only while the words are
being found. Faint was taken out on 2026-12-10 for failing contrast, and that
still holds for anything at rest, so the passage ends at Muted.

### ThreeSquares is the artifact's

Ported again from `ThreeSquares.dc.html`: Signal edge on the square pointed at,
the pen cursor, names inside the squares, phrases placed round them, fades, the
layout at each width, and its own section head. The visible list of phrases
beside the stage is gone, as in the artifact; a hidden description keeps the
words for a screen reader.

`PenCursor` (pattern) and `src/lib/pen.ts` are new, shared by both pads and
squares.

### Storytel's X-ray button erased the drawing

`[data-whole]` matched the frame, which carries it as state, before the button;
setting the button's label replaced the frame's contents. Selected by tag now,
with a test.

## Still open

- **The domain.** `astro.config.mjs` now holds `https://slavtschev-darkroom.vercel.app`,
  the address Vercel gave the project — interim, not the decision (2026-12-11).
  Every canonical, every `og:url`, the sitemap and the `Sitemap:` line in
  `robots.txt` follow that one constant, so naming the real domain is still a
  one-line change and the metadata stays self-consistent until then.
- **Satoshi's self-hosting licence.** `--type-family-sans` falls through to `system-ui`
  today; no font files are in `public/fonts/` yet. Dropping or adding Satoshi is one
  line in `tokens/semantic/type.json`.
- **A custom domain** is not attached to the Vercel project. The site is
  reachable only on `*.vercel.app` until one is.
- **`tokens/directions/_example.json`** proves the direction mechanism and is not a
  proposal. Delete it once a real direction exists.
- **`src/components/sections/Placeholder/`** has no uses left. Delete the folder.
- **The card cover without its gradients.** Worth judging on a real Home page in
  phase 5, not on /system. See above.
- **`NextLink`** is §7.1's last unbuilt pattern. `CaseEnd` draws its own Next
  from a `Row`, so it may not be needed at all — Dimitar's word.
- **The phone breakpoint** is settled at 700px, but the brief still says both
  numbers. §6.2 or §7.3 should be corrected.
- **The pad's grid on phones** — one grid everywhere, against the canvas's two.
  See above.
- **Is `ThemeToggle` a pattern or an island?** §7.1 says pattern; it behaves
  like an island. See above.
- **Lighthouse is run by hand** (`npm run audit:lighthouse`), not in the test
  suite: it needs its own browser on a debugging port, and it is slow. The axe
  pass is in `npm test`.
- **"See the photographs ↗"** on Info needs an address. Add it to
  `pages/info.json` → `outside.link` and it appears.
- **The plugin note's title**: the Home copy's "How I built an After Effects
  plugin for video localisation." or the article's own "What building an After
  Effects plugin taught me". One field, `title`, in
  `src/content/notes/after-effects-plugin.mdx`.
- **The two notes' dates and tags** are placeholders; the dates set their order
  (newest first), so the delegation note is dated later on purpose.
- **Every seed is still a placeholder**, which is the milestone. 28 entries, all
  `live` and all `placeholder: true`. `npm run report:placeholders` lists them.
- **Storytel before publishing.** Storytel approves the page first; it has no
  SEO title or description yet. The copy says "20+ countries" in the hero and
  other counts elsewhere in the handoff; British "localise" throughout, against
  "localization" in a few design labels.
- **The case top on a phone** stacks each fact's label over its value; the
  canvas sets them side by side, which is 39px shorter. Existing component,
  unchanged by both handoffs.
