# SystemSpace

Spacing roles, drawn at the width they actually are.

## Props

| Prop    | Type                | Required | Notes                         |
| ------- | ------------------- | -------- | ----------------------------- |
| `group` | `'space' \| 'grid'` | yes      | Which top-level group to draw |

## Why bars

Two of the roles are `clamp()`s. A figure in a table tells you nothing about what
`clamp(6rem, 11vw, 10rem)` is at the width you are looking at; a bar does, and it
changes as the window changes. Resize and `space.section` visibly moves between its
two ends.

A bar wider than its column is capped at 100% rather than overflowing the page.

## Do / don't

- **Do** give every new role a description. It prints beside the bar.
- **Don't** list primitives here. Primitives have no use to show, and nothing in
  `src/` may read them.
