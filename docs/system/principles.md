# Principles

CLAUDE.md §3 is the short form. This is where each principle grows as the system
teaches us something. Add to it when a rule turns out to need a reason, an exception,
or a sharper edge — and date the addition.

## 1 · Content never knows how it looks

Entries hold words, files, order and references. No colours, sizes or layout.

The single exception is a case study's own brand colours, and they arrive as CSS
custom properties (`--case-fill`, `--case-edge`) set on the card or the page, never
as a token and never as a class.

## 2 · Components never hold raw values

Every colour, size, space, radius, duration and easing comes from a token.

Fine to write literally: `0`, `1px` hairlines through `border.hairline`, `2px` focus
rings, percentages, and the keywords that name a shape rather than a measurement
(`solid`, `none`, `auto`, `inherit`).

Two checks enforce this; `docs/system/decisions.md` explains which does what.

**If no token fits, the answer is a new semantic role or a component dial.** It is
never a primitive, and it is never a literal with a comment promising to fix it.

## 3 · Pages compose; they do not style

A page file picks a layout and stacks sections. There is no `<style>` in `src/pages/`.

When a page seems to need CSS, what it actually needs is a component — even on
`/system`, where the catalogues are components for exactly this reason.

## 4 · Variants are named, not improvised

Options are a closed union (`variant`, `size`, `tone`) mapped to `data-*` attributes.
A new look is a new named variant. It is never a one-off override, and it is never a
`[data-direction="x"] .card { … }`.

## 5 · HTML first, script second

Every page reads correctly, and every link works, with JavaScript off. Islands
upgrade a static version that already worked.

`tests/interaction` runs a page with JavaScript disabled for this reason, and it
should keep doing so for every page type.

## 6 · Rules live next to what they govern

Token descriptions sit in the token files — they are what `/system` prints beside
each value, so a token with no description is undocumented on the page too. A
component's rules sit in its README. Change behaviour and the README changes in the
same commit.

## 7 · Change by direction, not by page

A new visual direction is a token file, switched on in one place.

## 8 · Restraint

No gradients, shadows, glassmorphism, pills, decorative blobs, rounded cards or
gratuitous motion. Corners are 0 everywhere. Hairlines carry the layout. One Signal
colour marks the one selected thing.

Stylelint refuses gradients, box-shadow, text-shadow and backdrop-filter outright,
and allows exactly one value for `border-radius`. That is not belt and braces — it is
so the decision stays in `tokens/`, where changing it is one line.

Ask what can be removed before adding anything.
