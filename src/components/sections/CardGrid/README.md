# CardGrid

Cards on the 12-column grid, in one of two arrangements.

## Props

| Prop          | Type                | Default  |
| ------------- | ------------------- | -------- |
| `items`       | `CardData[]`        | —        |
| `arrangement` | `'cases' \| 'even'` | `'even'` |
| `across`      | `2 \| 3 \| 4`       | `3`      |
| `labelledBy`  | `string`            | —        |
| `as`          | heading level       | `'h3'`   |
| `priority`    | `boolean`           | `false`  |

`cases` is the Home arrangement from `reference/canvas/Home.dc.html`: the first
card leads across 8 columns and two rows, the next two sit at 9–12 one above
the other, and anything further runs four columns each underneath. `even` is
`across` equal columns.

`priority` loads the first two covers eagerly — for a grid above the fold.

## States

| State | What it looks like                    |
| ----- | ------------------------------------- |
| empty | renders nothing; the section says so  |
| one   | the lead card alone, spanning one row |

## Accessibility

- It is a `<ul>`, so a screen reader counts the cards.
- `labelledBy` points at the section head, which names the list.

## Do and don't

- **Don't** add a third arrangement for a page that is nearly `cases`. Either
  it is the Home shape or it is even.
- **Don't** pass `priority` below the fold: it costs the first paint.
