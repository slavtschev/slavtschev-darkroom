# CasePoint

One row of a case study's closing ("What it added up to", "What it taught
me"): a muted label left, what it says right; twelve columns from 56rem, stacked
below.

## Props

| Prop    | Type     | What it is     |
| ------- | -------- | -------------- |
| `label` | `string` | The row's name |

The slot holds the row's `CaseCopy` lines and one device: a `ChipList`, a
`Timeline` or a `Recap`.

## Accessibility

The label is a paragraph, not a heading, as designed: the section's label is
the heading, and these name its three points.
