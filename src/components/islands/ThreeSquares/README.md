# ThreeSquares

Design, Systems and Technology, as three squares that can be dragged over one
another. Where two overlap, that pair's phrase appears; where all three do,
the statement is true.

**Phase 5 builds the static half only**: the squares at rest in their
three-way overlap — the arrangement the statement describes — with the
statement beside them. That is the island's end state, which is what reduced
motion shows too (§10.4). The dragging, the snapping to 1/30 of a side, the
keyboard path and the phrase fitting arrive in phase 6 (§7.4).

## Props

| Prop        | Type                     | Default           |
| ----------- | ------------------------ | ----------------- |
| `statement` | `string`                 | —                 |
| `phrases`   | `Record<string, string>` | —                 |
| `states`    | `Record<string, string>` | —                 |
| `id`        | `string`                 | `'three-squares'` |

A phrase breaks after its comma, so the entry writes the break as a newline
and the CSS keeps it (`white-space: pre-line`).

## Do and don't

- **Don't** put the geometry in content. The phrases and the state lines are
  words; where the squares sit is the island's business.
