# Recap

Where the work went, step by step: a rule per step with the case's mark at its
start, the step's title and a note. A step marked `next` is dashed, with an
empty mark: it happened somewhere else (the next case).

## Props

| Prop    | Type                                                         | What it is              |
| ------- | ------------------------------------------------------------ | ----------------------- |
| `steps` | `readonly { title: string; note: string; next?: boolean }[]` | Any number of steps     |
| `label` | `string`                                                     | The list's `aria-label` |

As many columns as steps; below 42rem the rule runs down the left and the steps
stack.

## Accessibility

An ordered list with an `aria-label`. The dashed step says "next" only in its
look, so its note should say it in words (Storytel: "Polyglot, imagined.").
