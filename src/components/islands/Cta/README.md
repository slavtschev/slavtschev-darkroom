# Cta

The closing invitation on Home, between the notes and the footer's Contact.

One sentence — "Let's design, build, grow together." — in which three of the
words keep changing. Each of those three is a **slot** holding a short list of
words that take its place in turn.

## Props

| Prop    | Type                                  | Default | Notes                            |
| ------- | ------------------------------------- | ------- | -------------------------------- |
| `parts` | `({ text } \| { words: string[] })[]` | —       | The sentence in pieces, in order |
| `note`  | `string`                              | —       | Optional Label under the line    |

A part is either fixed words (`{ text }`) or a slot (`{ words }`). Every word
is content and lives in `src/content/pages/home.json`; the commas and the
spacing between the pieces are part of the sentence, so they are content too.

## Behaviour

- One slot turns at a time, in order, every `cta.hold` (2600ms).
- A word crosses into the next over `cta.swap` (240ms) — the fade
  `motion.settle` already gives a phrase swapping everywhere on the site.
- Once the script has it, the words stack in one `inline-grid` cell so they can
  cross, and the cell takes the width of the word showing — measured by the
  element and eased over the same beat as the fade, so the tail of the line
  moves with the word rather than sitting behind a gap the length of the
  longest one. With no script each slot holds one word in the flow, and the
  sentence is spaced exactly as written.
- The words are the only thing on the page set in Signal.

## States

| State           | What happens                                                   |
| --------------- | -------------------------------------------------------------- |
| No script       | The sentence as written: the first word of every slot          |
| Off screen      | Nothing turns                                                  |
| Pointer over it | Holds still until the pointer leaves                           |
| Reduced motion  | The element never starts; the line as written is the end state |

## Accessibility

- The server renders the whole sentence. Only the word showing is in the
  accessibility tree; the rest carry `aria-hidden`. A screen reader hears one
  sentence, not three lists of verbs.
- When a slot turns, the arriving word joins the tree before the leaving one
  goes, so the sentence is never missing a verb and never has two.
- **No `aria-live` region**, which is the one place this island departs from
  the island rules in CLAUDE.md §7.4. A live region here would re-read the
  sentence every 2.6 seconds, forever — the rule exists so an island can
  report state a sighted visitor can see, and this island has no state, only a
  decorated word. Flagged for Dimitar.
- **No controls**, for the same reason: there is nothing to operate. Holding
  still on hover, stopping off screen and not starting at all under reduced
  motion are what stand in for a pause button. If Dimitar wants to meet WCAG
  2.2.2 by the letter rather than by `prefers-reduced-motion`, the answer is a
  visible pause control or a fixed number of rounds — worth deciding together
  rather than guessing.

## Do and don't

- **Do** change the words, add a slot, or take one away: it is all `home.json`.
- **Do** keep each slot's words close in length. The slot is as wide as the
  longest, so one much longer word leaves a gap in the line.
- **Don't** put the first word of a slot anywhere but first. It is the line as
  written — what the page says with no script and under reduced motion.
- **Don't** add a second thing that moves to this section. One gesture per
  section (§10.1), and this one is the page's last word.
