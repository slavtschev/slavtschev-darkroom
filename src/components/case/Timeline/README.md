# Timeline

Two ends of a span: a rule, the case's mark at each end, a year (in the Label
style, so a word like "Now" is set in capitals) and a note under each.

## Props

| Prop   | Type                             |
| ------ | -------------------------------- |
| `from` | `{ year: string; note: string }` |
| `to`   | `{ year: string; note: string }` |

At most `case.measure-timeline` wide (44rem: the designs' 44em of a 16px
base).

## Accessibility

Hidden from assistive technology: it only illustrates the paragraph above it,
which says the same thing in words.
