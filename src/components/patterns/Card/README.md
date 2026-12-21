# Card

One thing in a list, shown as a picture and a name.

There is **one** Card. The five variants are the same anatomy at different
weights, not five components (CLAUDE.md §7.3). On Home the large and small
cards set their words identically — Statement name, Text line, the same gaps —
and differ by width alone (Dimitar, December 2026).

## Props

| Prop       | Type                                              | Default   |
| ---------- | ------------------------------------------------- | --------- |
| `data`     | `CardData` — from an adapter in `src/lib/`        | —         |
| `variant`  | `lead` `feature` `compact` `piece` `text`         | `feature` |
| `as`       | `h2` `h3` `h4` `span` — the title's heading level | `h3`      |
| `priority` | `boolean` — the first cover on the page           | `false`   |
| `sizes`    | `string` — from the column span                   | —         |

## Variants

| Variant   | Where                                         | Cover                                                                   |
| --------- | --------------------------------------------- | ----------------------------------------------------------------------- |
| `lead`    | a large card on Home (five columns of eight)  | 4:3 at every width; words the same as `feature`                         |
| `feature` | a small card on Home (three or four of eight) | 4:3, like the large card (`card.ratio-feature`); a loop when pointed at |
| `compact` | related work at the end of a case or note     | 3:2, or none                                                            |
| `piece`   | the Pieces board                              | 4:3 (`card.ratio-piece`); the piece placed inside it on the hatch       |
| `text`    | a note shown as a card                        | none; the reading time drops below the line                             |

## States

| State      | What happens                                                |
| ---------- | ----------------------------------------------------------- |
| no `media` | `Media` renders a `Slot` at the right ratio                 |
| no `href`  | a `<div>`, not a link; nothing answers a pointer            |
| hover      | the mark rises in the gap before the title                  |
| focus      | the same mark, plus the page's focus ring                   |
| pressed    | a `piece` cover settles to 98.5% (`card.press`)             |
| `action`   | on hover or focus, the word ("Open") takes the facts' place |
| `tally`    | a piece's count of views, at the end of its Label row       |

Both empty states are handled here, so no page asks.

## The piece card

As the canvas's board draws it:

- **Words.** A Label row — client · type · year (`Meta variant="label"`) at the
  left, the count of views (`CardData.tally`) at the right, which "Open"
  replaces on hover and focus — then the name in Text at 500
  (`card.title-piece`), then the line in muted Text. A piece is one of many,
  so its name is read, not announced.
- **Cover.** Always 4:3. A piece of another shape is placed, not cropped
  (`src/lib/cover.ts`): already 4:3 → fills; at least `card.piece-wide` (1.4)
  wide → full width, letterboxed; squarer or taller → in the middle on an 8%
  mat (`media.mat`). Whatever the picture leaves shows the hatch
  (`hatch.pattern`), and so does a piece with no picture yet.

## The mark

`Square` is always rendered, out of the flow, at `--square-show: 0`. Hover and
focus set it to 1. Nothing is added or removed, so the title never moves — and
it needs no script. With an `accent` it arrives **filled in the case study's
own colours, at full strength** (`state="reveal"`), as the canvas's Card has
it; without one it is the hollow outline every other link uses.

## What a click does

`CardData.action` is a word for what a click does when it is not "go to a
page" — the board's pieces say "Open", because a click opens the viewer over
the board. It sits in the same grid cell as the facts and swaps with them on
hover and focus, so nothing moves. It is `aria-hidden`: the link already says
where it goes.

## Not ported: light and depth

The canvas's Card also lays a soft radial highlight that follows the pointer
and a darkened edge over a cover while its loop plays. Both are gradients,
which §3.8 rules out, so they are left out; the cover's 1.4% lift
(`media.lift`, in Media) is kept.

## The one viewport query

CLAUDE.md §9 asks for container queries, and this component has one exception:
a small card's crop. From 700px it takes `card.ratio-feature`; on a phone,
where every card is the whole column, it takes the large card's. The card's own
width cannot tell those apart (a phone's column is wider than a small card at
1440px), so the page has to say. Today both are 4:3 (Dimitar, December 2026),
so the query changes nothing you can see; it stays so the small cards' shape
remains one token. Logged in `docs/system/decisions.md`.

## The lead's words

`card.title-lead`, `card.line-lead`, `card.measure-lead` and
`card.media-gap-lead` all point at the ordinary card's tokens: Dimitar asked
for every Home card to set its words at one size (December 2026). They stay as
dials, so the lead can be set apart again in one place — the canvas had its
title larger, up to 64px.

## Accessibility

- Pass `as` so the titles sit correctly under the section's own heading.
- The whole card is one link, so there is one stop per card, not three.

## Do and don't

- **Do** pass `sizes` from the column span.
- **Don't** add a variant for a one-off look. A new look is a named variant
  used in more than one place, or it is a token (§3.4).
