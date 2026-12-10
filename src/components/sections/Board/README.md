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

| State   | What it looks like               |
| ------- | -------------------------------- |
| empty   | the `empty` line, in Lead, muted |
| ≥700px  | two across                       |
| ≥1056px | three across                     |

## Accessibility

- Each card is a link to the piece's own page, so the board works before the
  `Viewer` island exists and remains shareable after it.

## Do and don't

- **Don't** force the covers to a common ratio.
