# Cta

The closing invitation on Home, between the notes and the footer's Contact.

One sentence — "Let's design together." — in which one word is typed, held,
taken back a letter at a time, and replaced by the next: design, build, scale,
and round again. Only one word is ever there.

## Props

| Prop    | Type                                  | Default | Notes                            |
| ------- | ------------------------------------- | ------- | -------------------------------- |
| `parts` | `({ text } \| { words: string[] })[]` | —       | The sentence in pieces, in order |
| `note`  | `string`                              | —       | Optional Label under the line    |

A part is either fixed words (`{ text }`) or the slot (`{ words }`). Every word
is content and lives in `src/content/pages/home.json`. One slot is the design;
the markup would type each slot in turn if there were more, but the script
runs the first.

## Behaviour

- The word is held for `cta.hold` (2600ms) with the caret blinking at
  `cta.blink`, taken back a letter every `cta.delete` (45ms), the slot stays
  empty for `cta.pause` (300ms), and the next word is typed a letter every
  `cta.type` (90ms). The phase is in `data-phase` on the element; the caret's
  blink is CSS.
- **Nothing moves but the letters.** Every word sits invisibly in the slot's
  one grid cell, so the slot is as wide as the longest word from first paint,
  with or without the script, and the typed word is laid over them. The caret
  is positioned out of the flow. " together." and everything below it stay
  exactly where they are (the interaction test samples it 40 times).
- The word and its caret are the only things on the page set in Signal.

## States

| State           | What happens                                              |
| --------------- | --------------------------------------------------------- |
| No script       | "Let's design together." — the first word, no caret       |
| Off screen      | Nothing types                                             |
| Pointer over it | Holds still until the pointer leaves                      |
| Reduced motion  | The element never starts; the first word is the end state |

## Accessibility

- A visually hidden copy of the sentence names every word once —
  "Let's design, build, scale together." — and the typed line is
  `aria-hidden`. A screen reader hears one sentence, never letters.
- **No `aria-live` region**, the one place this island departs from the
  island rules in CLAUDE.md §7.4: a live region would re-read the line every
  few seconds forever. There is no state to report and nothing to operate.
  Holding still on hover, stopping off screen and not starting under reduced
  motion stand in for a pause control. If Dimitar wants WCAG 2.2.2 met by the
  letter, the answer is a visible pause or a fixed number of rounds.

## Do and don't

- **Do** change the words in `home.json`. Keep them close in length: the slot
  is as wide as the longest, so a short word leaves room after it.
- **Don't** put any word but the line as written first. It is what the page
  says with no script and under reduced motion.
- **Don't** add a second thing that moves to this section (§10.1).
