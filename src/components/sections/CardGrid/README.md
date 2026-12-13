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

`cases` is the Home arrangement, after Ramotion's work grid (Dimitar,
December 2026): an asymmetric, editorial two-column grid.

- **Columns.** From 700px, two columns with `card.gap-x-cases` (64) between
  them. Odd cards go left, even cards right.
- **Stagger.** Every card spans two grid rows and the second card starts on
  row 2, so the cards interleave like bricks and the right column starts
  about half a card lower. The rows size themselves; nothing is measured by
  script, and the reading order, the tab order and the order down the page
  are the same thing.
- **Sizes.** A four-beat pattern: cards 1 and 4 of every four are large
  (`lead`, the full column), 2 and 3 small (`feature`). So the left column
  reads large, small, large… and the right small, large, small… Every cover
  is 4:3, landscape (Dimitar, December 2026): the cards differ by width, not
  shape.
- **Small cards from 1200px** are 72.5% of their column
  (`card.width-small`, measured from the reference grid) and keep to the outer edge — left in the left column,
  right in the right — so the middle of the page stays open.
- Below 700px, one column; every cover 4:3.

`even` is `across` equal columns.

`priority` loads the first two covers eagerly — for a grid above the fold.

## States

| State | What it looks like                       |
| ----- | ---------------------------------------- |
| empty | renders nothing; the section says so     |
| one   | the large card alone, in the left column |

## Accessibility

- It is a `<ul>`, so a screen reader counts the cards.
- `labelledBy` points at the section head, which names the list.

## Do and don't

- **Don't** add a third arrangement for a page that is nearly `cases`. Either
  it is the Home shape or it is even.
- **Don't** pass `priority` below the fold: it costs the first paint.
