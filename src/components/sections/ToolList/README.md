# ToolList

The tools, in the groups they belong to, each as a `Chip`.

## Props

| Prop    | Type     | Default |
| ------- | -------- | ------- |
| `tools` | `Tool[]` | —       |

The groups come from the entries' own `group` field, in the order they first
appear, so a new group needs no code (§8).

## States

| State | What it looks like                           |
| ----- | -------------------------------------------- |
| any   | group name left, chips right, hairline under |

## Accessibility

- Each group is a `<section>` with its name as a heading, so the groups can be
  stepped through.

## Do and don't

- **Don't** sort the groups alphabetically. `order` on the entries is the
  order Dimitar meant.
