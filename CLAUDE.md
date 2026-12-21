# Dimitar Slavchev — portfolio site

You are building Dimitar Slavchev's portfolio website, starting from an empty folder. Read this whole file before writing code, and read it again at the start of every session. It is the source of truth for how the site is built. Where it is silent, follow its principles and ask Dimitar rather than inventing a convention.

Owner: Dimitar Slavchev, a designer in Sofia. He works across digital design, identity, motion and creative systems. He is the only editor of the site and works through code or through you. That makes this file, the content schemas and each component's README the editing interface. Keep them accurate.

---

## 1. What we are building, and in what order

**First milestone: a structural site.** Every route, layout, component, variant and empty state works, filled with placeholder content. No real copy, imagery or case-study bodies yet; Dimitar adds those later.

The visual reference is a design canvas, exported into `reference/canvas/` (see section 13). Build to match it, but build the _system_ behind it, not copies of its markup.

**Done looks like this:**

- `npm run build` produces a static site.
- Every page type is reachable from the navigation or a link, in light and dark, at 390 px, 1440 px and 1920 px.
- `/system` shows every token, type style, component and variant rendered live.
- Linting, the token check, type checks and the visual tests pass.

---

## 2. Decisions (settled; do not reopen without Dimitar)

| Area              | Decision                                                                                                                                                                                                                                                                                              |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework         | **Astro 7**, static output (`output: 'static'`), TypeScript strict                                                                                                                                                                                                                                    |
| Styling           | Plain CSS: custom properties, cascade layers, container queries. **No Tailwind, no CSS-in-JS, no UI kit**                                                                                                                                                                                             |
| Tokens            | DTCG-format JSON in `tokens/`, built with **Style Dictionary** to `src/styles/tokens.css` and `src/lib/tokens.ts`                                                                                                                                                                                     |
| Content           | Astro content collections in the repo: Markdown, MDX and JSON. Zod schemas. **No CMS**                                                                                                                                                                                                                |
| Interactive parts | Vanilla TypeScript **custom elements**, upgrading server-rendered HTML. No React, Vue or Svelte unless Dimitar approves it for one part                                                                                                                                                               |
| Hosting           | **Vercel**, static, deployed from GitHub. `main` is production; branches get preview URLs. No adapter needed                                                                                                                                                                                          |
| Analytics         | **Vercel Web Analytics** (cookie-free, so no consent banner)                                                                                                                                                                                                                                          |
| Language          | **English only**. No i18n routing, no localised fields                                                                                                                                                                                                                                                |
| Contact           | Email only. No forms, no server code                                                                                                                                                                                                                                                                  |
| Layout width      | The layout stops at **1920 px** (`grid.frame`) — the whole box, side margins included, so at 1920 the content is 1824 between 48 px margins. Beyond it only the side margins grow. This may change, so it must stay one token                                                                         |
| Typeface          | **Satoshi**, weights 400 and 500, self-hosted woff2 in `public/fonts/`. The ITF Free Font Licence allows self-hosting through `@font-face` and forbids subsetting, so the official files ship unchanged. Keep the family name in one token (`type.family.sans`) so a fallback stays a one-line change |
| Case studies      | Each is **its own page with a free-form MDX body**, inside a shared frame (`CaseTop` before, `CaseEnd` after)                                                                                                                                                                                         |

Open: the domain. Use `site: 'https://example.com'` in `astro.config` until Dimitar names it, and keep it in one place.

---

## 3. Principles (apply them to every decision)

1. **Content never knows how it looks.** Entries hold words, files, order and references. No colours, sizes or layout in content, with one exception: a case study's own brand colours, which enter only through CSS custom properties.
2. **Components never hold raw values.** Every colour, size, space, radius, duration and easing comes from a token. A hex code or a stray `px` in a component is a bug. (`0`, `1px` hairlines through `border.hairline`, and percentages are fine.)
3. **Pages compose; they do not style.** A page file picks a layout and stacks sections. No `<style>` in `src/pages/`.
4. **Variants are named, not improvised.** Options are a closed union (`variant`, `size`, `tone`) mapped to `data-*` attributes. A new look is a new named variant, never a one-off override.
5. **HTML first, script second.** Every page reads correctly, and every link works, with JavaScript off. Islands enhance a working static version.
6. **Rules live next to what they govern.** Token descriptions sit in token files; a component's rules sit in its README. When you change behaviour, update the README in the same commit.
7. **Change by direction, not by page.** A new visual direction is a token file, switched on in one place (section 6).
8. **Restraint.** No gradients, shadows, glassmorphism, pills, decorative blobs, rounded cards or gratuitous motion. Corners are 0 everywhere. Hairlines carry the layout. One Signal colour marks the one selected thing. Ask "what can be removed?" before adding anything.

---

## 4. Sitemap and routes

| Route            | Page type                                         | Layout        | Source                                | In nav                        |
| ---------------- | ------------------------------------------------- | ------------- | ------------------------------------- | ----------------------------- |
| `/`              | Home (labelled **Work** in nav)                   | PageLayout    | `pages/home`                          | Work                          |
| `/pieces`        | Pieces index                                      | PageLayout    | `pieces`                              | Pieces                        |
| `/pieces/[slug]` | Piece: the index with the viewer open (shareable) | PageLayout    | `pieces` entry                        | —                             |
| `/info`          | Info                                              | PageLayout    | `pages/info`                          | Info                          |
| `/work/[slug]`   | Case study                                        | ArticleLayout | `caseStudies` entry                   | —                             |
| `/notes`         | Notes index                                       | PageLayout    | `notes`                               | — (linked from Home)          |
| `/notes/[slug]`  | Note                                              | ArticleLayout | `notes` entry                         | —                             |
| `/system`        | Living style guide                                | PageLayout    | tokens and components                 | — (`noindex`, not in sitemap) |
| `/404`           | Not found                                         | PageLayout    | `pages/notFound` and every collection | —                             |

URL rules:

- Lowercase, hyphenated slugs from each entry's `slug` field. Never derive slugs from titles at build time.
- A renamed slug keeps the old one in `redirectsFrom`; generate Vercel redirects from it (`vercel.json` or Astro `redirects`).
- Entries with `status: 'draft'` are built only when `PREVIEW=true`. They never get a production route, a sitemap entry or a link.
- Generate `sitemap.xml` (`@astrojs/sitemap`), `robots.txt`, canonical URLs, Open Graph and Twitter meta from the same entries.
- The canvas files use older names (`Work` = Pieces, `About` = Info, `/workflow/<name>` = case studies). Use the routes above.

---

## 5. Folder structure

```
.
├─ CLAUDE.md                       # this file
├─ reference/canvas/               # exported design canvas: read-only reference, not built
├─ docs/system/
│  ├─ principles.md                # section 3, expanded as rules are learnt
│  ├─ motion.md                    # section 10
│  ├─ writing.md                   # copy rules (to be filled with Dimitar)
│  └─ decisions.md                 # dated log: decision, why, what it replaced
├─ tokens/
│  ├─ primitives/{color,size,space,motion}.json
│  ├─ semantic/{color,type,space,grid,border,motion,z,breakpoints}.json   # default direction, light mode
│  ├─ semantic/components.json     # component-tier tokens
│  ├─ modes/dark.json              # overrides of semantic colour only
│  ├─ directions/                  # future directions, each overrides the semantic tier
│  └─ build.mjs                    # Style Dictionary config
├─ src/
│  ├─ styles/
│  │  ├─ index.css                 # declares @layer order, imports the rest
│  │  ├─ reset.css  tokens.css (generated)  base.css  layout.css  utilities.css
│  ├─ layouts/  BaseLayout.astro  PageLayout.astro  ArticleLayout.astro
│  ├─ components/
│  │  ├─ primitives/<Name>/<Name>.astro + README.md (CSS in the component's <style>)
│  │  ├─ patterns/<Name>/
│  │  ├─ sections/<Name>/
│  │  ├─ islands/<Name>/<Name>.astro + <name>.element.ts + README.md
│  │  └─ chrome/ Header  Menu  Footer  Lockup  SkipLink
│  ├─ content/
│  │  ├─ pages/{home,info,notFound}.json
│  │  ├─ settings.json
│  │  ├─ caseStudies/<slug>/index.mdx (+ components/, media/)
│  │  ├─ notes/<slug>.mdx
│  │  ├─ pieces/<slug>.json (+ media)
│  │  ├─ roles/*.json  tools/*.json  photographs/*.json  pieceTypes.json
│  ├─ content.config.ts            # all schemas
│  ├─ lib/                         # adapters (entry → CardData), seo, readingTime, tokens.ts (generated)
│  └─ pages/                       # routes only
├─ public/ fonts/  favicon.svg
└─ tests/ visual/  interaction/
```

---

## 6. Design system

### 6.1 Token tiers

| Tier      | Holds                                                     | Examples                                                                                         | May be read by                |
| --------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ----------------------------- |
| Primitive | Raw scales with no meaning                                | `color.grey.900`, `color.blue.500`, `size.12`, `space.24`, `ease.out-quint`                      | The semantic tier only        |
| Semantic  | Roles: what a value is for                                | `color.ink`, `color.surface`, `color.signal`, `type.statement`, `space.section`, `motion.settle` | Components, layouts, base CSS |
| Component | A dial one component needs; it points at a semantic token | `card.gap`, `cursor.tag.bg`, `overlap.pair.fill`                                                 | That component only           |

The build emits CSS custom properties named after the path: `--color-ink`, `--type-statement-size`, `--space-section`, `--card-gap`. Composite type tokens expand to `-family`, `-size`, `-line-height`, `-weight` and `-tracking`.

**Enforcement** (set up in phase 1):

- Stylelint (`stylelint-declaration-strict-value` or equivalent) forbids raw colours, and raw lengths in `color`, `background`, `border-color`, `font-*`, `gap`, `margin`, `padding`, `inset`, and motion properties outside `tokens.css`.
- A small script, `npm run check:tokens`, fails if any `src/` file reads a `--color-grey-*`, `--size-*` or other primitive variable, or an undefined custom property.

### 6.2 Current values: the default direction

**Colour** (semantic):

| Role            | Light   | Dark    | Use                                                                                                |
| --------------- | ------- | ------- | -------------------------------------------------------------------------------------------------- |
| `color.surface` | #FFFFFF | #161616 | Page ground                                                                                        |
| `color.raised`  | #F5F5F5 | #1F1F1F | Slots, overlap fills, code blocks                                                                  |
| `color.line`    | #DADADA | #333333 | Hairlines between rows and under section heads                                                     |
| `color.muted`   | #6B6B6B | #8F8F8F | Secondary text, labels' notes                                                                      |
| `color.ink`     | #161616 | #EEEEEE | Text, strong rules, outlines                                                                       |
| `color.signal`  | #3B4BFF | #727DFF | The one selected or active thing: current page, pen, active tab, focus ring, the three-way overlap |

Case-study brand colours are content, not tokens. Each entry carries `fill`, `edgeOnLight` and `edgeOnDark`, set as `--case-fill` and `--case-edge` on the card or page. Today: Yettel `#B4FF00` (edge `#002340` on light), Storytel `#FF5C28`, Polyglot `#D2F25F` (edge `#0E1A14` on light).

**Type.** One family, Satoshi, at weights 400 and 500. Sizes run from the 390 px value to the 1440 px value, fluid in between, and keep going on the same slope to **1920 px** — the frame, which is the window width at which the design stops growing. Past 1920 only the margins grow.

| Style     | Size (390 → 1440)                  | Line height                | Weight               | Tracking           | Use                                                          |
| --------- | ---------------------------------- | -------------------------- | -------------------- | ------------------ | ------------------------------------------------------------ |
| Display   | 44 → 220, measured to fit the line | 0.94                       | 500                  | −0.058em           | The Home hero line only. Sized by its island                 |
| Title     | 36 → 88                            | 0.98                       | 500                  | −0.045em           | Page titles: note, case study, 404; the closing line on Home |
| Statement | 26 → 40                            | 1.1                        | 500                  | −0.03em            | Intros, card names, the email, Found                         |
| Heading   | 22 → 32                            | 1.12                       | 500                  | −0.03em            | Section headings in notes and tabs                           |
| Lead      | 19 → 24                            | 1.4                        | 400                  | 0                  | Opening paragraphs                                           |
| Text      | 17 → 18                            | 1.45 (1.6 in long reading) | 400 / 500 for names  | 0                  | Everything read; measure at most 30em                        |
| Small     | 17, chips 15                       | 1                          | 500 links, 400 years | 0                  | Navigation, links, years                                     |
| Label     | 12                                 | 16px                       | 500                  | +0.08em, uppercase | Section heads and meta. Never a sentence                     |

Compute fluid sizes in the token build: `clamp(min, intercept + slope·vw, ceiling)` on the line through 390 → 1440 px, where the ceiling is the value that line reaches at 1920 px. The pair in the token is the design (the value at 390 and at 1440); the ceiling is not a third number to choose. A style that barely grows across the range barely grows past it (Text 17 → 18 → 18.46); one that climbs keeps climbing (Title 36 → 88 → 111.8). Do not hand-write `clamp()` in components.

1920 is read from the tokens, not written down: it is `grid.frame`. Change the frame and the ramp follows, and so does the ceiling of every fluid space that leaves its `max` out.

**Space:** `space.8`, `12`, `16`, `24`, `48`, `64`, `96`, `160` (primitives), plus these semantic roles:

- `space.section` = clamp(96px, 11vw, 160px): between major sections, and before the footer.
- `space.section-minor` = clamp(64px, 6.7vw, 96px): a section continuing the one before.
- `space.head-gap` = 12px: a label to its hairline.
- `space.gutter` = 24px.

**Grid:** 12 columns, 24 px gutter at every width. Side margin `grid.side` = `grid.side-base` + everything past the frame: `calc(var(--grid-side-base) + max(0px, (100vw - var(--grid-frame)) / 2))`, where `grid.side-base` = clamp(20px, 3.4vw, 48px). `grid.frame` = 1920px.

The frame is the **layout box, margins included**, not the content width — so the margin takes the whole of the overflow and the content holds still. At a 1920 window that is 48 px margins and 1824 px of content (1920 − 2 × 48); at 2560 the margins are 368. `At1920.dc.html` recommended stopping at 1600 (208 px margins at 1920); Dimitar chose 1920 instead in December 2026, so the design fills a 1920 screen. `grid.side-base` has to keep its 48 px cap, or the content inside the frame is no longer the frame less two margins.

**Border:** `border.hairline` = 1px solid var(--color-line). `border.strong` = 1px solid var(--color-ink). `radius` = 0 everywhere, including images and focus rings.

**Motion:**

| Token            | Value                                                | Use                                                       |
| ---------------- | ---------------------------------------------------- | --------------------------------------------------------- |
| `motion.quick`   | 160–200ms, `cubic-bezier(0.2, 1, 0.4, 1)`            | Hover, arrows moving 3px, colour changes, cursor label    |
| `motion.settle`  | 180ms, same ease                                     | A dragged square settling, a phrase swapping (240ms fade) |
| `motion.page`    | 520ms, `cubic-bezier(0.22, 0.61, 0.36, 1)`           | Page content fades in once; the header stays put          |
| `motion.rise`    | 640ms, same ease, 12px up, 90ms stagger + 80ms delay | Blocks marked `data-rv` rise in once on first view        |
| `motion.stagger` | 90ms                                                 | Sequences                                                 |

With `prefers-reduced-motion: reduce`, every duration becomes 0 and islands jump to their end state.

**Breakpoints:** `bp.sm` < 700px (one column, phone menu), `bp.md` 700–1055px, `bp.lg` ≥ 1056px. Components prefer **container queries** over viewport media queries. Viewport queries are for chrome and page-level layout only.

### 6.3 Modes and directions

- `<html data-theme="light|dark" data-direction="default">`. Theme follows `prefers-color-scheme` unless the visitor chooses. Store the choice in `localStorage`, wrapped in try/catch, and apply it with an inline script in `<head>` before first paint to avoid a flash.
- The dark mode overrides only semantic colour (`tokens/modes/dark.json`).
- A direction is `tokens/directions/<name>.json`, overriding any semantic or component tokens. The build compiles it into `[data-direction="<name>"]` blocks. The default direction lives in `:root`.
- In development, `?direction=<name>` sets the attribute so any page can be previewed. In production the direction comes from `settings.defaultDirection`.
- If a direction needs something tokens cannot express, add a **named variant** to the component and enable it from the direction (`[data-direction="x"] .card { … }` is not allowed; use `data-variant` chosen through a direction map in `src/lib/direction.ts`). Never fork a component.

### 6.4 CSS architecture

`@layer reset, tokens, base, layout, components, utilities;` declared once in `src/styles/index.css`.

- `base`: element defaults (body type is Text, links are inherit with no underline, `:focus-visible` is a 2px Signal outline offset 4px).
- `layout`: `.grid` (12 columns), `.wrap` (side margins and frame), `.stack` (vertical rhythm by token).
- Component styles live in each `.astro` file's scoped `<style>`, inside `@layer components`.
- `utilities`: `.visually-hidden` only, unless Dimitar agrees to more.

---

## 7. Components

### 7.1 Layers

Each layer may use only the layers below it.

| Layer                 | Components                                                                                                                                                                                                                                                                                                                          |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 · Primitives        | `Text` (renders a named type style: `as`, `style`), `Link` (kinds: `internal` →, `external` ↗, `file` ↓; the arrow moves 3px on hover or focus), `Square` (the 10px Signal or brand mark for "selected"), `Rule`, `Media` (image or video loop with poster, ratio, fit, focal point, `Slot` when missing), `Icon`, `VisuallyHidden` |
| 2 · Patterns          | `SectionHead` (label left, muted note right, hairline under), `Card`, `Row`, `Chip` (hairline box, tool mark or name, 32px tall), `Meta`, `Slot` (raised fill and bracketed label, e.g. `[Cover image and loop]`), `ThemeToggle`, `NextLink`, `PenCursor` (the pen in the cursor's place over something draggable)                  |
| 3 · Sections          | `CardGrid`, `RowList`, `CaseTop`, `CaseEnd`, `NoteTop`, `Contents` (table of contents), `Prose` (MDX element mapping), `ToolList`, `PhotoStrip`, `Filters`, `Board`, `NotFoundMessage`                                                                                                                                              |
| 4 · Islands           | `HeroPad`, `Found`, `ThreeSquares`, `Viewer`, `FilterBar` (enhances `Filters`), `CopyEmail`, `RolesTabs`, `Cta`                                                                                                                                                                                                                     |
| Chrome (layouts only) | `Header`, `Menu`, `Footer`, `Lockup`, `SkipLink`                                                                                                                                                                                                                                                                                    |

### 7.2 Contract for every component

- Props are typed. Content props take entries or plain values, never styling.
- Variants are a closed union, rendered as `data-variant`. States (hover, focus, selected, empty) are defined in the component's CSS.
- Missing content is handled inside the component: no media gives a `Slot`; no `href` gives plain, unlinked content with no arrow. Pages never check.
- Each component has a `README.md` with purpose, props, variants, states, accessibility, and do and don't. It is also listed on `/system` with every variant and state.

### 7.3 Card system

One `Card` component, fed by a `CardData` object that an adapter in `src/lib/adapters.ts` builds from any collection:

```ts
type CardData = {
  title: string;
  line?: string;
  meta: string[]; // e.g. ['2024–now'] or ['Client', 'Type', 'Year']
  href?: string; // absent → listed, not linked
  media?: {
    poster: ImageMetadata | string;
    clip?: string;
    alt: string;
    ratio?: string;
    focal?: string;
    backdrop?: string;
  };
  accent?: { fill: string; edge: string }; // a case study's colours
  index?: number; // for rows: 01, 02 … from order
};
```

| Variant   | Where                                         | Shows                             | Media and behaviour                                                                                                                |
| --------- | --------------------------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `lead`    | A large card on Home (five of eight columns)  | Title (Statement), years, line    | 4:3 at every width, the full column                                                                                                |
| `feature` | A small card on Home (three or four of eight) | Title, years, line                | 4:3, like the large card. Poster turns into a short loop on hover or focus, fetched on the first one                               |
| `compact` | Related work at the end of a case or note     | Title, line                       | Small cover or none                                                                                                                |
| `piece`   | Pieces board                                  | Client · type · year, title, line | 4:3; a piece of another shape sits inside on the hatch. Hover says "Open"; pressing settles the cover 1.5%; click opens the viewer |
| `text`    | A note shown as a card                        | Title, line, reading time         | None                                                                                                                               |

`Row` is the list sibling. It takes the same `CardData` and renders number, title and line, years, and an arrow. There's no image. Hover moves the arrow 3px, and the number becomes the Signal square (or the case's colours). A case card's hover square takes the case's colours too. Any collection can be shown as cards or rows without new code.

Home grid (`HANDOFF-home-case-grid.md`, December 2026; it replaces the staggered two columns after Ramotion's work grid): eight columns of its own, and one gap that is a share of the list's width (`card.gap-cases`, 63px at 1440), so the composition scales as one picture.

- **Four cases, ≥1024px:** it closes. Large (5 of 8) and small (3) start level; below, small and large end level — by their covers, not their captions. Order: top left, top right, bottom right, bottom left.
- **Any other number:** an open pattern that repeats every eight. Both are slot tables in `CardGrid`.
- Every cover is 4:3, landscape, and every card sets its words alike: Statement name, Text line. The cards differ by width, never by shape or type.
- **<1024px:** one column, `card.air-cases` apart.

### 7.4 Chrome and islands

Specs come from the canvas files named here. Match their behaviour, then express it with tokens.

- **Header** (`Header.dc.html`, `Header-menu.dc.html`):
  - Left: the `Lockup`, Д SLAVTSCHEV. It turns Cyrillic for a pointer that stays on it, slowly, and never because a page loaded.
  - Right: Work, Pieces, Info. The current page is marked by a Signal `Square` before its label; on a case-study page the square takes the case's colours.
  - Phone: a two-line menu button opens a full-screen list at the top.
  - Sticky behaviour as in the canvas.
- **Lockup** (`Lockup.dc.html`): the name as SVG paths in Latin (Д SLAVTSCHEV) and Cyrillic (Д СЛАВЧЕВ). It can switch whole, or take a `split` position (letters left of the line show Cyrillic, right of it Latin). Keep the path data in `src/components/chrome/Lockup/paths.ts`.
- **Footer** (`Footer.dc.html`):
  - Contact section head with "Sofia, HH:MM" (Europe/Sofia time, updated every 30s on the client; static on first render).
  - The email address set as Statement, a mailto link.
  - The `CopyEmail` island says "Copied" only when the copy succeeded. If the clipboard is closed to the page, it falls back to `execCommand`; if that also fails, it says "Copy failed" and selects the address. Announce the result via `aria-live`.
  - Below: links (LinkedIn, Dribbble, GitHub, Instagram ↗; CV ↓) and "© year name". All values come from `settings`.
- **HeroPad** (`SnapPanes.dc.html`): the Work hero.
  - A drawing pad where a stroke drawn by hand is shown next to its version snapped to a grid ("hand and system").
  - With a mouse, the cursor over the pad becomes the 8px Signal pen square plus an inverted "Click and drag" label; pressing hides the words. On touch, the resting pen says "Touch and drag".
  - The static fallback is the hero line and a still of a drawn and a snapped stroke.
  - Read the canvas file closely: it holds the stroke-snapping logic to port.
- **Found** (`Found.dc.html`): the Info hero.
  - A paragraph in muted ink; certain "found" words turn to ink in sequence (`found.step`) when it enters the view: the whole passage goes faint, the words come out of it, then it settles to Muted.
  - Then the name and role.
  - It's only as tall as its words; the next section follows at `space.section-minor`.
- **ThreeSquares** (`ThreeSquares.dc.html`, the most detailed spec in the canvas). Three draggable squares: Design, Systems, Technology.
  - **Edges:** the square pointed at, held or focused takes a Signal edge; the pen cursor says "Click and drag".
  - **Overlaps:** pair overlaps fill with `color.raised` and show that pair's phrase; the three-way overlap fills with `color.signal` and shows its phrase in the surface colour.
  - **Statement and line:** the statement beside it is in ink only while all three overlap, muted otherwise. A line under it reads the arrangement.
  - **Snapping:** on release, a square settles on a grid of 1/30 of its side (180ms).
  - **Keyboard:** arrow keys move a focused square by 1/30, or 6/30 with Shift.
  - **Layout:** stage in columns 1–8 with the words in 9–12 at ≥1056px content width; words above the stage below that. On phones the stage is 2.1× the square's height.
  - **Phrases:** they break after the comma, and show only where they fit (word widths measured).
  - Port its geometry and phrase-fitting logic directly.
- **Viewer** (`Work.dc.html`, `Work-viewer.dc.html`): opens a piece over the board, steps through its slides, closes on Escape, and returns focus to the card. It updates the URL to `/pieces/[slug]` with the History API; `/pieces/[slug]` renders server-side with the viewer open.
- **FilterBar** (`Work.dc.html`): filters by piece type. Without JavaScript, each filter is a link to `/pieces?type=…`, rendered as static pages or a client filter; choose one and record it in `decisions.md`.
- **Motion controller**: one small script that marks `[data-rv]` blocks and adds the rise class once, when they enter the view (IntersectionObserver), and does nothing under reduced motion.

Island rules:

- The server renders the complete static version.
- The custom element upgrades it when visible.
- State is kept in attributes so CSS can style it.
- Timings are read from `tokens.ts`.
- Each island stays under 15 kB of script, minified.
- Each island has a keyboard path.
- Each island has an `aria-live` region where it reports state.

---

## 8. Content models

All schemas live in `src/content.config.ts` (Astro 7 content layer: `defineCollection` with `glob` and `file` loaders, `z` from `astro/zod`). Every image field requires alt text. Every entry has `status: 'draft' | 'live'` and `placeholder: boolean`.

**Singletons** (`file()` loader or JSON):

- `settings`:
  - Name: Latin and Cyrillic.
  - Role line.
  - Navigation: label, route, order.
  - Email.
  - Profiles: label, url, kind.
  - CV file.
  - Place and time zone.
  - Default theme and direction.
  - SEO defaults: title pattern, description, share image.
- `pages/home`: hero (line, two-tone parts, note), section heads (label and note for each section), featured case studies (ordered references), featured notes.
- `pages/info`:
  - Found: paragraph parts, each `{ text, found: boolean }`; name; role.
  - ThreeSquares: four phrases, the statement, four state lines.
  - Section heads.
- `pages/notFound`: title, message.

**Collections:**

| Collection                                    | Fields                                                                                                                                                                                                                                                                                     | References                 |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------- |
| `caseStudies` (folder per entry, `index.mdx`) | slug, title, order, status, years, kind, role, line (≤ 13 words), lesson (closing line), body (`prose` \| `sections`), learned (`show` \| `hide`), cover { poster, clip?, alt, backdrop }, colours { fill, edgeOnLight, edgeOnDark, onFill?, inkOnLight?, inkOnDark? }, seo, redirectsFrom | pieces[], notes[]          |
| `notes` (`.mdx`)                              | slug, title, status, date, line, tags[], seo                                                                                                                                                                                                                                               | related: caseStudy or note |
| `pieces`                                      | slug, title, client, type → `pieceTypes`, year, line, formats[], tools[], slides[] { media, alt, ratio }, seo                                                                                                                                                                              | caseStudy?                 |
| `roles`                                       | title, place, years, text, links[], order                                                                                                                                                                                                                                                  | caseStudies[]              |
| `tools`                                       | name, group, mark? (SVG), order                                                                                                                                                                                                                                                            | —                          |
| `photographs`                                 | image, alt, series, link?, order                                                                                                                                                                                                                                                           | —                          |
| `pieceTypes`                                  | name, order                                                                                                                                                                                                                                                                                | —                          |

**Derived, never typed by hand:**

- Numbers (01, 02…) and "Next" come from `order`; the last case wraps to the first.
- Reading time and the contents list come from the note's body.
- The 404 page lists every page from the collections.

**Case-study bodies:**

- Each case's `index.mdx` is free-form and can import its own components from `./components/`, styled with tokens.
- Shared MDX components are available but not required: `Figure` (column, wide or bleed), `Gallery`, `Quote`, `Code`, `Stat`, `Callout`.
- When the same custom device appears in two cases, move it into the shared set. Composed bodies (`body: sections`, Yettel and Storytel) share `src/components/case/`; see its README.
- Notes use the shared components only.

**Placeholders** (this milestone):

- Seed 4 case studies, 2 notes, 6 pieces across 3 types, 3 roles, 6 tools and 4 photographs.
- Titles in brackets: `[Case study one]`, `[One line about it.]`.
- Media: neutral grey images at the right ratios, generated by a script (`scripts/placeholders.mjs`), not stock photos.
- Mark every seed `placeholder: true`. `npm run report:placeholders` lists every remaining placeholder.
- A production build (`VERCEL_ENV=production`) fails if a `live` entry still has `placeholder: true`.

Real copy for some of these exists in the canvas files (case lines, note drafts, Found, ThreeSquares phrases). **Do not copy it into content yet** unless Dimitar asks. The milestone is structure.

---

## 9. Responsive behaviour

- **390px is the phone reference; 1440px is the desktop reference; 1920px must look intended.** The frame stops content at 1920px.
- Type and spacing are fluid from 390px and reach full size at 1920px, where the layout fills the screen. Beyond that nothing changes but the side margins, so a wider screen gets the finished design with room around it rather than a 1440 design stretched or stranded.
- Sections place content by column-span tokens (`span.text` = 7, `span.media` = 8, `span.aside` = 4, etc.), not by pixel widths.
- Images: Astro `<Image>`/`<Picture>` with `sizes` derived from the column span; AVIF and WebP; explicit width and height to avoid layout shift. Loops are muted, inline `<video>` with a poster, paused under reduced motion, and only loaded once near the view.
- Hover-only behaviour always has a focus equivalent, and on touch either a tap equivalent or a when-in-view equivalent.

---

## 10. Interaction and motion rules

1. One gesture per section: point, pick, drag or switch.
2. Signal marks the one selected or active thing in view. Never decoration.
3. Reveal plays once per page view.
4. Nothing loses meaning under reduced motion; islands show their end state.
5. The cursor label ("Click and drag") appears only over something draggable.
6. Links are words with an arrow: → internal, ↗ external, ↓ a file. No underlines, no buttons styled as boxes. The only `<button>`s are real actions (copy, menu, theme, viewer controls).
7. Focus is always visible (2px Signal outline, offset 4px, square corners).

---

## 11. Build phases

Work in this order. Commit at the end of each phase, and check with Dimitar before moving on from phases 1, 3 and 6.

| Phase                       | Deliverable                                                                                                                                                           | Check                                                                              |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| 0 · Scaffold                | Astro 7 + TS strict, Prettier, ESLint, Stylelint, Playwright, `.nvmrc` (Node LTS), Vercel project, GitHub repo, `astro.config` with `site`, sitemap and MDX           | `npm run build` passes; preview URL works                                          |
| 1 · Tokens                  | `tokens/` with the section 6.2 values, Style Dictionary build, fluid type math, `tokens.css` and `tokens.ts`, dark mode, the direction mechanism, enforcement scripts | `/system` page shows colours, type scale, spacing, motion in both themes           |
| 2 · Layouts and chrome      | BaseLayout (head, SEO, theme script, skip link), PageLayout, ArticleLayout, Header, Menu, Footer, Lockup, Motion controller                                           | Every route renders a shell; keyboard and no-JS checks                             |
| 3 · Primitives and patterns | Text, Link, Square, Rule, Media, Slot, SectionHead, Card (all variants), Row, Chip, Meta                                                                              | All on `/system`, every variant and empty state                                    |
| 4 · Content                 | Schemas, adapters, placeholder seeds, placeholder report                                                                                                              | Build fails on a broken entry; report lists all seeds                              |
| 5 · Pages                   | Home, Pieces, Piece, Info (static sections), Case study frame, Notes index, Note, 404                                                                                 | Every page at 390/1440/1920, light and dark                                        |
| 6 · Islands                 | HeroPad, Found, ThreeSquares, Viewer, FilterBar, CopyEmail                                                                                                            | Each works with keyboard, touch, mouse and reduced motion; static fallback correct |
| 7 · Quality                 | Visual regression baselines (each page type × 3 widths × 2 themes, plus `/system`), axe checks, Lighthouse                                                            | Accessibility and SEO 100; performance ≥ 95 on Home, a case and a note             |

---

## 12. How to work in this repo

- **Before writing a component**, check `/system` and the layer table: can a variant of something existing do it?
- **Never** put a raw colour, size, duration or easing in `src/`. Add or use a token.
- **Never** style in `src/pages/`.
- **Do not add dependencies** beyond those named in this file without asking Dimitar. Name the package and why.
- **When you change** a component's behaviour, props or variants, update its README and its `/system` entry in the same change.
- **Record decisions** that change the system in `docs/system/decisions.md`: date, decision, why.
- **Design changes from Dimitar** ("make the hairlines darker", "try a serif for titles") go into tokens or a direction file first. Only if tokens cannot express a change do components change. Say which you did.
- **New page:** add a content singleton or entry → pick a layout → stack existing sections in `src/pages/`.
- **New case study:**
  1. Create `src/content/caseStudies/<slug>/index.mdx` with frontmatter per the schema.
  2. Write the free body; put case-only components in `./components/`.
  3. Set `order`.
  4. Keep it `draft` until it's final.
- **New content type:** schema with `status`, `placeholder` and required alt text → an adapter to `CardData` → routes only if it needs its own pages.
- **New visual direction:** `tokens/directions/<name>.json` overriding semantic values → preview with `?direction=<name>` on every page and `/system` → named variants only if unavoidable → log it → switch `settings.defaultDirection` when chosen.

Definition of done for any change:

- Works without JavaScript, and by keyboard.
- No raw values; lint, type and token checks pass.
- Reviewed in light and dark, at 390, 1440 and 1920px.
- Respects reduced motion.
- README and `/system` updated.
- Visual tests updated intentionally, never blindly.

---

## 13. The reference canvas (`reference/canvas/`)

These are exports of the design canvas Dimitar designed in. Each `.dc.html` file is one board or one reusable part, in a template format:

- The markup is inside `<x-dc>`. `<helmet>` holds the part's CSS.
- `{{name}}` is a value computed in the `<script type="text/x-dc">` at the bottom (`renderVals()` returns them).
- `<sc-for list="{{items}}" as="x">` repeats its children; `<sc-if value="{{flag}}">` shows them conditionally.
- `<dc-import name="Card" … />` places another part with props (it's `Card.dc.html`).
- The `T` object in each script is the colour table that becomes the tokens in 6.2. Every part repeats it; you build it once.
- `/_blob/<id>` URLs are images, loops and the font from the canvas; they are **not included**. Use placeholders.
- `var(--dm-side, …)` is the side margin (`grid.side`).

Use these files for layout, proportions, behaviour, interaction logic and states.

**Do not** copy their inline styles, repeated colour tables or class names. Rebuild them as tokens and components.

| File                                                                                          | What it specifies                                                            |
| --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `Home.dc.html`                                                                                | Home: hero, case-study grid logic, notes list                                |
| `SnapPanes.dc.html`                                                                           | HeroPad island (drawing, snapping, cursor label)                             |
| `Work.dc.html`, `Work-viewer.dc.html`                                                         | Pieces: filters, board, viewer                                               |
| `About.dc.html`                                                                               | Info page (Found, ThreeSquares, Roles tabs, Tools, Outside work)             |
| `Found.dc.html`, `ThreeSquares.dc.html`                                                       | Info islands                                                                 |
| `Storytel`, `Polyglot`, `Yettel`, `Photography .dc.html`                                      | Case-study pages: examples of free bodies inside the shared frame            |
| `CaseTop.dc.html`, `CaseEnd.dc.html`, `Cover.dc.html`                                         | The shared case-study frame and covers                                       |
| `Note.dc.html`                                                                                | Note template: top, contents, body styles, code block, quote, chips, Related |
| `NotFound.dc.html`                                                                            | 404                                                                          |
| `Header.dc.html`, `Header-menu.dc.html`, `Footer.dc.html`, `Lockup.dc.html`, `Motion.dc.html` | Chrome                                                                       |
| `Card.dc.html`, `Row.dc.html`                                                                 | Card and Row behaviour and states                                            |
| `System-*.dc.html`                                                                            | The system as audited: map of pages and parts, content model, styles, upkeep |
| `Rules-*.dc.html`                                                                             | Content, system and motion rules from earlier design rounds                  |
| `At1920.dc.html`                                                                              | How the layout behaves at 1920px and the frame decision                      |

Where the canvas and this file disagree, **this file wins** (routes, CMS, hosting and language were decided after the canvas was made). Tell Dimitar when you find a disagreement.
