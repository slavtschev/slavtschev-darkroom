# Filters

The bar that chooses which pieces are shown.

Every filter is a **link to a page that exists**: `/pieces`, and
`/pieces/type/<slug>` for each type. So the bar works with no script, each
choice can be shared and bookmarked, and the back button does what it should
(§3.5). The `FilterBar` island upgrades these links into an in-place filter and
keeps the address in step — an enhancement, not the mechanism (§7.4).

## Props

| Prop      | Type       | Default                 |
| --------- | ---------- | ----------------------- |
| `filters` | `Filter[]` | —                       |
| `label`   | `string`   | `'Show pieces by type'` |

A `Filter` is `{ label, href, count, selected }`. A type with nothing in it
never reaches the bar: a filter that can only empty the board is a dead end,
not a choice.

## States

| State    | What it looks like                                  |
| -------- | --------------------------------------------------- |
| default  | muted words and a count                             |
| selected | ink words, with the Signal square in the gap before |
| hover    | ink words                                           |

## Accessibility

- A `<nav>` with its own label, and `aria-current="page"` on the chosen one,
  so the choice is not carried by the square alone.
- Each filter is at least `filter.target` tall, to be hit with a thumb.

## Do and don't

- **Don't** make a filter a `<button>`. It goes somewhere, so it is a link.
- **Don't** let the square take space. It sits in the gap, so choosing one
  moves nothing.
