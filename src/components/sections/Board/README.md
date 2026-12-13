# Board

The pieces, as many across as fit.

A piece's cover keeps its own shape, so the board is not a grid of equal
boxes: it is a wall of work of different sizes, which is what a body of pieces
actually looks like.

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

- **Don't** force the covers to a common ratio.
