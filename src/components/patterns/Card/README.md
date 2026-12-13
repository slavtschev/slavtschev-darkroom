# Card

One thing in a list, shown as a picture and a name.

There is **one** Card. The five variants are the same anatomy at different
weights, not five components: nothing is added to a lead, it is the same card
set larger (CLAUDE.md §7.3).

## Props

| Prop       | Type                                              | Default   |
| ---------- | ------------------------------------------------- | --------- |
| `data`     | `CardData` — from an adapter in `src/lib/`        | —         |
| `variant`  | `lead` `feature` `compact` `piece` `text`         | `feature` |
| `as`       | `h2` `h3` `h4` `span` — the title's heading level | `h3`      |
| `priority` | `boolean` — the first cover on the page           | `false`   |
| `sizes`    | `string` — from the column span                   | —         |

## Variants

| Variant   | Where                                     | Cover                                                                                                                         |
| --------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `lead`    | first case study on Home                  | 4:3 from 1200px, 3:2 below; bigger title and line                                                                             |
| `feature` | other case studies on Home                | 4:3, becomes a loop when pointed at; in the wide row's small card the years go under the title and the title steps to Heading |
| `compact` | related work at the end of a case or note | 3:2, or none                                                                                                                  |
| `piece`   | the Pieces board                          | a square, `card.ratio-piece`, whatever the piece's own shape is                                                               |
| `text`    | a note shown as a card                    | none; the reading time drops below the line                                                                                   |

## States

| State      | What happens                                     |
| ---------- | ------------------------------------------------ |
| no `media` | `Media` renders a `Slot` at the right ratio      |
| no `href`  | a `<div>`, not a link; nothing answers a pointer |
| hover      | the mark rises in the gap before the title       |
| focus      | the same mark, plus the page's focus ring        |

Both empty states are handled here, so no page asks.

## The mark

`Square` is always rendered, out of the flow, at `--square-show: 0`. Hover and
focus set it to 1. Nothing is added or removed, so the title never moves — and
it needs no script. With an `accent` it takes the case study's own colours.

## The one viewport query

CLAUDE.md §9 asks for container queries, and this component has one exception:
the lead's crop. It follows the _page_, not the card — at full width the lead
is a row of its own and takes the wider 3:2, and from 1200px up it sits in
five columns beside two others and takes the taller 4:3. The card's own width
cannot tell those apart (a full row at 1199px is wider than five columns at
1440px), so the page has to say. Logged in `docs/system/decisions.md`.

## Open: the lead's title size

§7.3 says the lead's title is **Statement**, and that is what `card.title-lead`
points at. The canvas sets it larger, to 64px at the top end, which would make
the lead read as the lead in type as well as in area. Changing that one token
switches it; nothing in the component moves.

## Accessibility

- Pass `as` so the titles sit correctly under the section's own heading.
- The whole card is one link, so there is one stop per card, not three.

## Do and don't

- **Do** pass `sizes` from the column span.
- **Don't** add a variant for a one-off look. A new look is a named variant
  used in more than one place, or it is a token (§3.4).
