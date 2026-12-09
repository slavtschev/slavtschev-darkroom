# Link

Words with an arrow. Never underlined, never a box (§10.6).

## Props

| Prop    | Type                                 | Default      | Notes                                      |
| ------- | ------------------------------------ | ------------ | ------------------------------------------ |
| `href`  | `string`                             | —            | Absent → plain words, no arrow             |
| `kind`  | `'internal' \| 'external' \| 'file'` | `'internal'` | → stays here, ↗ leaves, ↓ downloads        |
| `bare`  | `boolean`                            | `false`      | Drop the arrow (an address, a name)        |
| `label` | `string`                             | —            | `aria-label` when the words are not enough |

## States

- **hover / focus** — the arrow moves `motion.nudge` (3px) in its own
  direction: → right, ↗ up and right, ↓ down. Nothing else moves.
- **no href** — renders a `<span>`: the words, no arrow, no focus ring. A page
  never has to ask whether a link exists (§7.2).

## Accessibility

`kind="external"` adds `target="_blank"`, `rel="noreferrer"`, and a visually
hidden "(opens in a new tab)". The arrow itself is `aria-hidden` — it is a
picture of the same fact.

## Do

- Let the kind be the truth about the destination, not a style choice.

## Don't

- Underline it, box it, or make it a `<button>`. Buttons are for actions.
