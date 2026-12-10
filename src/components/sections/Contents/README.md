# Contents

What is in a note, read off its own second-level headings.

Nobody writes this list, so it cannot drift from what the note says (§8).

## Props

| Prop       | Type        | Default          |
| ---------- | ----------- | ---------------- |
| `headings` | `Heading[]` | —                |
| `label`    | `string`    | `'In this note'` |

## States

| State          | What it looks like                                |
| -------------- | ------------------------------------------------- |
| fewer than two | renders nothing — a list of one is not a contents |
| hover or focus | the number is traded for the Signal square        |

## Accessibility

- A `<nav>` labelled by its own head, so it can be skipped or jumped to.
- The square and the number occupy one cell, so the trade moves no text.

## Do and don't

- **Don't** list every heading level. Only `h2` — a contents with sub-points
  is an outline, which is a different thing.
