# RolesTabs

The roles, each with where it was, when, and what it involved.

The canvas shows this as a vertical tablist with one role open at a time. That
is the **enhanced** form. What the server renders is the list: every role,
complete, in order. A tab with no script is a heading whose panel is already
open, so nothing is hidden behind a control that may never arrive (§3.5).

## Props

| Prop    | Type     | Default |
| ------- | -------- | ------- |
| `roles` | `Role[]` | —       |

## States

| State | What it looks like                                                 |
| ----- | ------------------------------------------------------------------ |
| any   | number and place left, title and paragraph right, hairline between |
| phone | the two stack                                                      |

## Accessibility

- An ordered list of real headings, which is what a list of roles is.
- When the tab behaviour arrives it must keep this markup underneath and add
  the roles of a tablist to it, not replace it.

## Do and don't

- **Don't** hide a role's text behind a control before the island exists.
