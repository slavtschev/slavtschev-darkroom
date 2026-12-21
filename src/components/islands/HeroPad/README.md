# HeroPad

The Work hero: the line, and a pad where a stroke drawn by hand stands beside
its version snapped to a grid — hand and system.

With no script it is the line and a still of one stroke, drawn and snapped. The
island draws on top of exactly that.

## How it is drawn

As SnapPanes.dc.html draws it, measured against it side by side:

| Part                | Colour | Weight                                   |
| ------------------- | ------ | ---------------------------------------- |
| the grid            | Line   | `pad.line`, 1px, on whole pixels         |
| the hand's stroke   | Muted  | `pad.stroke`, 2px; Ink while being drawn |
| the system's stroke | Ink    | `pad.stroke`, 2px                        |
| the crop marks      | Muted  | 1px, `pad.crop-arm` (14px) long          |

Every stroke is `non-scaling-stroke`. The drawing is scaled to its sheet, and
lines that scaled with it came out thinner than a pixel, which is why the grid
once looked transparent.

The grid is twelve columns by seven rows. Side by side, the rows are fitted to
the window's height (three at least), so the line and both sheets make one
first screen. Under each sheet is a caption: "Your hand · draw here", then the
number of points; "The system" and the number of segments.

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

The only way to lose a line is to say so — the **Clear** button beside the hand's caption, or Enter on
the keyboard. Clear is hidden until there is something to clear and until the
script that does the clearing is running: with no script the pad is a still,
and a button that wiped nothing would be a lie. Clearing puts back the example
the markup shipped with, which is what the pad shows at rest.

## The intro

Once, as the page opens — SnapPanes.dc.html's intro, in two halves:

1. **The type (CSS, with or without script).** The line's two halves, the
   note and the captions rise in on `motion.rise` — 12px, 640ms — one
   `motion.stagger` (90ms) apart after `motion.delay`, in reading order; the
   two sheets fade in `pad.sheets-delay` (360ms) in.
2. **The pad (the island).** Once the pads are on screen, in a tab someone is
   looking at, and `pad.intro-wait` (420ms) later, the example line draws
   itself over `pad.intro-draw` (2200ms), in fast and out slow, while the
   system snaps it step by step beside it with its Signal pen at the head
   (`data-intro`). `pad.intro-rest` (360ms) after it ends, the pen comes to
   rest at the end of the line (`data-resting`): the square alone with a
   mouse, the square and "Touch and drag" on touch. It is handed over.

The still in the markup is cleared the moment the island arrives — the sheets
are still faded out then, so nothing is seen to vanish. Pressing, drawing or a
key on the pad ends the intro where it is, and the pen stops resting. Under
reduced motion nothing rises or draws: the line is there and the pen rests.

The pen and the words beside it (**Click and drag**, or **Touch and drag** on a
touch screen) are in the markup, hidden, and shown once the island is there —
an element made in a script carries none of this component's styles, and a pen
that cannot be moved is a picture of a cursor.

The cursor is `PenCursor`, driven by `src/lib/pen.ts`; ThreeSquares uses the
same pair. A finger moving up or down over the pad scrolls the page
(`touch-action: pan-y`); a stroke shorter than 24px is not a stroke.

## Accessibility

- The line is the page's `<h1>`.
- The two tones are a `<span>` each, so the sentence reads as one sentence.
- The sheet is `role="application"`, focusable, and says what it is and how to
  use it.
- An `aria-live` region says what the system made of the line, in moves.

## Do and don't

- **Don't** give the island a size to animate to. The size is a consequence of
  the words and the column.
