# PenCursor

The pen that takes the cursor's place over something draggable: the 8px Signal
square, and an inverted label beside it. One part, used by `HeroPad` and
`ThreeSquares`, so the same gesture is announced the same way.

## Props

| Prop    | Type              | Default            |
| ------- | ----------------- | ------------------ |
| `words` | `string`          | `'Click and drag'` |
| `state` | `'on' \| 'press'` | — (for `/system`)  |

## States

Set by `Pen` in `src/lib/pen.ts`; an island never writes them itself.

| Attribute           | What it looks like                                     |
| ------------------- | ------------------------------------------------------ |
| none                | not shown                                              |
| `data-on`           | the square and the label                               |
| `data-press`        | the square alone: the hand is already doing it         |
| `data-side="left"`  | the label on the left, near the right edge             |
| `data-rest="pen"`   | waiting at the end of a line, with a mouse: the square |
| `data-rest="words"` | the same on touch: the words in ink, with no plate     |

## Accessibility

`aria-hidden`. It repeats what the control's own label says, so nothing is only
here. The control beneath it carries the name, the instructions and the focus.

## Do and don't

- **Do** put it in a positioned element: it is placed as a share of that box.
- **Don't** show it over anything that cannot be dragged (CLAUDE.md §10.5).
- **Don't** show it for a finger. A pen under a fingertip cannot be seen.
