# ThreeSquares

Design, Systems and Technology, as three squares that can be moved over one
another. Where two overlap, that pair's phrase appears; where all three do, the
statement beside them is true. It looks and behaves as `ThreeSquares.dc.html`
does, measured side by side.

With no script it is the squares at rest in their three-way overlap, with the
statement in ink: the arrangement the statement describes, and what reduced
motion opens with (§10.4).

## Props

| Prop        | Type                     | Default           |
| ----------- | ------------------------ | ----------------- |
| `statement` | `string`                 | —                 |
| `phrases`   | `Record<string, string>` | —                 |
| `states`    | `Record<string, string>` | —                 |
| `id`        | `string`                 | `'three-squares'` |

A phrase breaks after its comma. The break is the component's, not the
writer's: `partsOf` splits on the first comma and sets each part on its own
line, because a newline in content would be layout living in content (§3.1).

The section's heading is the page's: Info puts this in a `Section`.

## Layout

| Page width | Stage                                                | Words           |
| ---------- | ---------------------------------------------------- | --------------- |
| ≥ 1056     | columns 1–8; a square is a third of it               | columns 9–12    |
| 700–1055   | the row; a square is a third of it, 300 at most      | above the stage |
| < 700      | the row; a square is three fifths of it, 260 at most | above the stage |

The geometry is in `src/lib/squares.ts` and its numbers in `three.*`. The
static page places the squares in CSS, in sides of a square; the island takes
over the same boxes in whole pixels.

## States of a square

| State                     | Edge                                                    |
| ------------------------- | ------------------------------------------------------- |
| at rest                   | 1px Ink                                                 |
| pointed at                | Signal, and the pen (`PenCursor`) with "Click and drag" |
| held                      | Signal; the words go. The other two do not answer       |
| focused with the keyboard | Signal, doubled inwards                                 |

Only that square's edge changes, over `motion.quick`. The last one touched is
in front.

## Moving them

| How        | What happens                                                                   |
| ---------- | ------------------------------------------------------------------------------ |
| drag       | on release it settles on a grid of a thirtieth of a side, over `motion.settle` |
| arrow keys | a thirtieth of a side, over the same; six thirtieths with Shift                |

What an arrangement stops making fades where it last was (`three.fade`). Every
fill and phrase is in the markup, whether or not it shows: an element made in a
script carries none of this component's styles.

A pair's phrase goes in the largest part of its overlap that the middle leaves,
under any name in the way, and only if it fits in four lines. It stays in the
part it was in while that is still 60% of the largest, so it does not jump
about under a drag. Words are measured in the family they are set in.

## The line

| Arrangement | The line reads    | The statement |
| ----------- | ----------------- | ------------- |
| all three   | `states.all`      | ink           |
| two pairs   | `states.twoPairs` | muted         |
| one pair    | `states.onePair`  | muted         |
| none        | `states.none`     | muted         |

`states.onePair` may contain `{missing}`, replaced by the name of the square
that would complete the middle.

## Accessibility

- Each square is its own stop, `role="application"`, named, and described by
  the line that reads the arrangement.
- The phrases on the stage are `aria-hidden`: they come and go. A hidden
  sentence, built from the content, describes the group and says all four.
- An `aria-live` region names the pairs that overlap once a square comes to
  rest.
- Under reduced motion a released square lands on the grid without the tween.

## Do and don't

- **Don't** put the geometry in content. The phrases and the state lines are
  words; where the squares sit is the island's business.
