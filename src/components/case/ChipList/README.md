# ChipList

A short list of qualities, each a small `Chip` (`size="small"`): words in
hairline boxes, never buttons.

## Props

| Prop    | Type                | What it is                            |
| ------- | ------------------- | ------------------------------------- |
| `items` | `readonly string[]` | The words                             |
| `label` | `string`            | What the list is, as its `aria-label` |

## Accessibility

A `ul` with an `aria-label`, since it has no heading of its own.
