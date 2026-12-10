# HeroPad

The Work hero: the line, and a pad where a stroke drawn by hand stands beside
its version snapped to a grid — hand and system.

**Phase 5 builds the static half only.** The line and the `Slot` where the two
strokes will be. The drawing, the snapping and the cursor pen arrive in phase
6 (§11); the markup here is what that island upgrades, and what anyone with
no script keeps.

## Props

| Prop    | Type                                 | Default  |
| ------- | ------------------------------------ | -------- |
| `parts` | `{ text, tone: 'ink' \| 'muted' }[]` | —        |
| `note`  | `string`                             | —        |
| `id`    | `string`                             | `'hero'` |

## How the line is sized

The hero line is the one place the Display style is used, and §6.2 says it is
"measured to fit the line". HeroPad counts the characters of its own parts and
sets `--type-fit-characters`; the Display style does the arithmetic against
the column it is in. So a longer line comes back smaller on its own, and
nothing here holds a size.

## Accessibility

- The line is the page's `<h1>`.
- The two tones are a `<span>` each, so the sentence reads as one sentence.

## Do and don't

- **Don't** give the island a size to animate to. The size is a consequence of
  the words and the column.
