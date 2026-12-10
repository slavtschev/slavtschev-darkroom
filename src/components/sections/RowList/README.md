# RowList

A list of `Row`s under one head: the same `CardData` a grid takes, read as
lines instead of pictures.

## Props

| Prop         | Type          | Default |
| ------------ | ------------- | ------- |
| `items`      | `CardData[]`  | —       |
| `labelledBy` | `string`      | —       |
| `as`         | heading level | `'h3'`  |
| `numbered`   | `boolean`     | `true`  |

## States

| State | What it looks like |
| ----- | ------------------ |
| empty | renders nothing    |

## Accessibility

- An ordered list when numbered, because the numbers mean the order.

## Do and don't

- **Don't** reach for a grid when the titles are what matter. A row is the
  honest shape for a list that is read, not looked at (§7.3).
