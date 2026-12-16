# CaseBody

The frame around a composed case study's body.

## Props

| Prop     | Type     | What it is                                         |
| -------- | -------- | -------------------------------------------------- |
| `accent` | `Accent` | The case's colours, from its frontmatter `colours` |

## What it does

- Sets the case's colours as `--local-*` properties, so `color.accent-*` reads
  the case's fill, edge, text on fill and brand ink.
- Makes the focus ring the case's edge colour, and a text selection the case's
  fill with its text-on-fill colour.
- Is the container named `case`: every part inside sizes against it.

## Accessibility

The focus ring keeps its width and offset; only its colour changes. Check the
case's edge colour against both grounds (3:1) when a new case arrives.
