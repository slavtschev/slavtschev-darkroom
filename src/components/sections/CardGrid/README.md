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

`cases` is the Home arrangement (`HANDOFF-home-case-grid.md`, December 2026).
It has eight columns of its own and one gap, `card.gap-cases`, which is a share
of the list's own width — so the whole composition scales as one picture.

- **Four cases close it.** Big (5 of 8) and small (3) start on one line; small
  and big end on one. The third is bottom right and the fourth bottom left, so
  reading order, tab order and the order the eye takes are the same.
- **Covers end level, not captions.** The fourth is pushed down by
  `card.drop-cases`, the difference between a big cover's height and a small
  one's. It is never aligned to the bottom: two captions can have different
  numbers of lines.
- **Any other number** runs the open pattern, a brick-like run of eight that
  repeats, so a fifth case cannot break the page. The slots for both are the
  `CLOSED` and `OPEN` tables in the component.
- **Every cover is 4:3.** A five-column card is the `lead` variant, any other
  `feature`: they differ by width, never by shape or type.
- **Below a 1024 window**, one column, `card.air-cases` apart. The switch is a
  container query on the list (59.6rem wide), not on the window.

`even` is `across` equal columns.

`priority` loads the first two covers eagerly — for a grid above the fold.

## States

| State | What it looks like                   |
| ----- | ------------------------------------ |
| empty | renders nothing; the section says so |
| one   | the large card alone, on the left    |

## Accessibility

- It is an `<ol>`, so a screen reader counts the cards.
- `labelledBy` points at the section head, which names the list.

## Do and don't

- **Do** order the cases by `order`. The slot follows from the place in the list.
- **Don't** add a third arrangement for a page that is nearly `cases`. Either
  it is the Home shape or it is even.
- **Don't** pass `priority` below the fold: it costs the first paint.
