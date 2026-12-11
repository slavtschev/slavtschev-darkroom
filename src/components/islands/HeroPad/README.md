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

## Upgraded

The pad can be drawn on. The still already in the page was worked out at build
time by the functions in `src/lib/stroke.ts`; the island draws the visitor's
line with those same functions, so it adds a gesture and not a second
implementation of the idea.

| How            | What happens                                              |
| -------------- | --------------------------------------------------------- |
| pointer        | press and drag on the hand sheet                          |
| keyboard       | Tab to the sheet; arrows move the pen, Shift a whole cell |
| Enter or Space | clears it, back to the example                            |
| Clear          | the same, for a pointer                                   |

**Every line stays.** Starting a new one does not take the last away: the pad
keeps them all, draws them as subpaths of one `d`, and answers each against
the same grid on the system side. A pad you can only draw on once is a demo,
not a pad.

The only way to lose a line is to say so — the **Clear** button, or Enter on
the keyboard. Clear is hidden until there is something to clear and until the
script that does the clearing is running: with no script the pad is a still,
and a button that wiped nothing would be a lie. Clearing puts back the example
the markup shipped with, which is what the pad shows at rest.

The pen and the words beside it (**Click and drag**, or **Touch and drag** on a
touch screen) are in the markup, hidden, and shown once the island is there —
an element made in a script carries none of this component's styles, and a pen
that cannot be moved is a picture of a cursor.

The pad is sixteen cells by six at every width, so the still and the live pad
are the same grid. The canvas used a different grid on phones; see
`docs/system/decisions.md`.

## Accessibility

- The line is the page's `<h1>`.
- The two tones are a `<span>` each, so the sentence reads as one sentence.
- The sheet is `role="application"`, focusable, and says what it is and how to
  use it.
- An `aria-live` region says what the system made of the line, in moves.

## Do and don't

- **Don't** give the island a size to animate to. The size is a consequence of
  the words and the column.
