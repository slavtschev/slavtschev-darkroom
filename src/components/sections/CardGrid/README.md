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

`cases` is the Home arrangement, after ramotion.com's (Dimitar, December
2026): from 1200px, rows of three — large, medium, small, left to right
(`span.large` 5, `span.medium` 4, `span.small` 3), every cover 4:3 so the
three step down in height — and the fourth starts a new row at the left.
From 720 to 1199px the first card is a full row at 3:2 and the others go two
across; below 720, one column. `even` is `across` equal columns.

`priority` loads the first two covers eagerly — for a grid above the fold.

## States

| State | What it looks like                   |
| ----- | ------------------------------------ |
| empty | renders nothing; the section says so |
| one   | the large card alone, five columns   |

## Accessibility

- It is a `<ul>`, so a screen reader counts the cards.
- `labelledBy` points at the section head, which names the list.

## Do and don't

- **Don't** add a third arrangement for a page that is nearly `cases`. Either
  it is the Home shape or it is even.
- **Don't** pass `priority` below the fold: it costs the first paint.
