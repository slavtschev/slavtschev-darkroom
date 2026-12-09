# SystemList

A plain list of lines, for the parts of `/system` that are prose rather than a
specimen.

## Props

| Prop    | Type                | Required | Notes         |
| ------- | ------------------- | -------- | ------------- |
| `items` | `readonly string[]` | yes      | One line each |

## States

An empty array renders an empty `<ul>` and no text. The caller decides whether an
empty list should appear at all.

## Accessibility

`role="list"` is on the `<ul>` deliberately: Safari drops list semantics from a list
with `list-style: none` or a flex display, and this has both. The reset only removes
bullets from `ul[role='list']`, so restating the role is what keeps it a list for
VoiceOver. `astro/jsx-a11y/no-redundant-roles` is off for `.astro` files for this
reason.
