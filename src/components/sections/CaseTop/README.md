# CaseTop

The head of a case study: where it sits, the way back, its title and its facts.

The frame around a free body (§2). Everything here is frontmatter, so no case
study has to remember to state its own years or type.

## Props

| Prop    | Type        | Default      |
| ------- | ----------- | ------------ |
| `entry` | `CaseStudy` | —            |
| `index` | `number`    | —            |
| `total` | `number`    | —            |
| `id`    | `string`    | `'case-top'` |

## States

| State | What it looks like                                             |
| ----- | -------------------------------------------------------------- |
| any   | the case's own square before the label, its colour on the rule |

## Accessibility

- The facts are a `<dl>`: each name is attached to its value, not merely
  above it.
- The way back is a link with a ← that steps away on hover and on focus.

## Do and don't

- **Don't** put the case's argument here. The top carries the facts; the body
  carries the case (§8).
