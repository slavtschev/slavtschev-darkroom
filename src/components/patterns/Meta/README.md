# Meta

The short facts beside a name: a span of years, a client, a type, a reading
time.

## Props

| Prop      | Type                                                                          | Default  |
| --------- | ----------------------------------------------------------------------------- | -------- |
| `items`   | `readonly string[]`                                                           | —        |
| `names`   | `readonly string[]` — in the same order, for a reader                         | —        |
| `layout`  | `inline` `stack`                                                              | `inline` |
| `variant` | `small` `label` — `label` runs the facts together with a middle dot, in Label | `small`  |

## Values, not pairs

"2018–2024" and "Yettel" say what they are. A visible `YEAR` above a year is
noise, so the list holds values only. Where a value genuinely needs saying —
three bare words in a row on a piece card — pass `names`: they are announced
but not shown, so the eye reads the row the way the canvas draws it.

## States

An empty `items` renders **nothing at all**, not an empty list. A caller never
has to check (CLAUDE.md §7.2).

## Accessibility

Years are `tabular-nums`, so a column of cards lines up. Each value does not
wrap, so a date is never broken across two lines.

## Do and don't

- **Do** keep it to three facts. More than that is a table.
- **Don't** pass a sentence. That is the `line`, and it belongs to `Card`.
