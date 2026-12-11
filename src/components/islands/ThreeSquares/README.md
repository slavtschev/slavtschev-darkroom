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

A phrase breaks after its comma — what it is, then what that makes. The break
is the component's, not the writer's: `partsOf` splits on the first comma and
sets each part on its own line. An entry writes a plain sentence, because a
newline in content would be layout living in content (§3.1).

## Upgraded

The squares can be moved — dragged, or focused and nudged — and every overlap,
phrase, the statement and the line under it answer as you go. The geometry is
in `src/lib/squares.ts`, which is also what renders the resting arrangement at
build time.

| How        | What happens                                                                   |
| ---------- | ------------------------------------------------------------------------------ |
| drag       | on release it settles on a grid of a thirtieth of a side, over `motion.settle` |
| arrow keys | a thirtieth of a side; six thirtieths with Shift, and no settling to do        |

Every fill and every phrase is in the markup, whether or not it is showing.
The island turns them on with `data-on` and moves them with `style`; it never
makes one, because an element made in a script carries none of this
component's styles.

A phrase shows only where it fits: it goes in the largest part of its overlap
that the three-way middle leaves, and only if every word fits the width and
every line fits the height. The words are measured as they are actually set
(a canvas `measureText` against the computed font) rather than from a table of
widths for one typeface — the typeface here is not settled (§2).

The same words are set properly in the list beside the stage, so nothing is
ever said only on the stage. The copies on it are `aria-hidden`.

## States

| Arrangement | The line reads    | The statement |
| ----------- | ----------------- | ------------- |
| all three   | `states.all`      | ink           |
| two pairs   | `states.twoPairs` | muted         |
| one pair    | `states.onePair`  | muted         |

`states.onePair` may contain `{missing}`, which is replaced by the name of the
square that would complete the middle — "The middle needs technology too." It
is the one instruction an arrangement can actually give, so it names a square
rather than describing the shape. Worked out from the crossing pair; the words
stay in the entry.
| none | `states.none` | muted |

## Accessibility

- Each square is its own stop, `role="application"`, named, and described by
  the line that reads the arrangement.
- An `aria-live` region names the pairs that overlap once a square comes to
  rest.
- Under reduced motion a released square lands on the grid without the tween.

## Do and don't

- **Don't** put the geometry in content. The phrases and the state lines are
  words; where the squares sit is the island's business.
