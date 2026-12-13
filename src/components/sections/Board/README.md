# Board

The pieces, as many across as fit.

Every card has the same 4:3 cover, so the board reads as one grid, as the
canvas's board draws it. A piece of another shape is placed inside its cover
on the hatch rather than cut to fit (Card's piece variant, `src/lib/cover.ts`).
Rows are `board.gap-y` (48) apart, columns the gutter.

## Props

| Prop         | Type         | Default                       |
| ------------ | ------------ | ----------------------------- |
| `items`      | `CardData[]` | —                             |
| `labelledBy` | `string`     | —                             |
| `empty`      | `string`     | `'Nothing of this type yet.'` |

`BoardPage.astro` beside it is the whole Pieces page — `/pieces` and
`/pieces/type/<slug>` are the same page looking at a different slice, so they
are one component rather than two routes that drift apart.

## States

| State           | What it looks like                                                                                                                                               |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| empty           | the `empty` line, in Lead, muted                                                                                                                                 |
| ≥700px          | two across                                                                                                                                                       |
| ≥1056px         | three across                                                                                                                                                     |
| `data-arriving` | set by FilterBar on a board it has just put in: the pieces rise 8px (`board.rise`) and fade in over `motion.swap`, 30ms apart (`board.step`), five steps at most |

## Accessibility

- Each card is a link to the piece's own page, so the board works before the
  `Viewer` island exists and remains shareable after it.

## Do and don't

- **Don't** crop a piece to its cover. The cover is common; the piece keeps its
  shape inside it.
