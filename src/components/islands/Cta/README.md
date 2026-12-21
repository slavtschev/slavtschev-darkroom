# Cta

The closing invitation on Home, between the notes and the footer's Contact.

One sentence, set in **Title** — "Let's design together." — in which one word changes in place:
design, build, scale, and round again. Only one word is ever legible.

## Props

| Prop    | Type                                  | Default | Notes                            |
| ------- | ------------------------------------- | ------- | -------------------------------- |
| `parts` | `({ text } \| { words: string[] })[]` | —       | The sentence in pieces, in order |
| `note`  | `string`                              | —       | Optional Label under the line    |

A part is either fixed words (`{ text }`) or the slot (`{ words }`). Every word
is content and lives in `src/content/pages/home.json`. One slot is the design;
the script runs the first.

## Behaviour

- A word is held for `cta.hold` (2600ms) — or `cta.hold-first` (700ms) the
  first time round, until every word has shown and the line is back at its
  first: someone who has just scrolled here sees that it changes. The count is
  kept when the line leaves the window, so the quick round happens once. Then, in one beat of `cta.swap`
  (520ms, the page's curve): the old word lifts out by `cta.lift` and fades
  over `cta.out` (240ms); the new one rises into its place `cta.in-delay`
  (140ms) later; and the slot eases from the old word's width to the new
  one's.
- **The space is always one space.** The script reads every word's width in
  the type as set (from unseen, out-of-flow copies of each word) and sets the
  slot to the shown word's width, so " together." always follows the word at
  a single space — never the gap a fixed, longest-word slot would leave after
  "build". It replaced a typewriter that did exactly that (December 2026).
- **Nothing outside the line moves.** " together." glides with the slot; the
  line itself is held at the height of its tallest version (a longer word can
  wrap it onto another row on a phone), so the page under it never jumps. The
  interaction test checks the gap after every word and the line's height.
- Widths are read again whenever the element resizes: the type is fluid.
- The word is the only thing on the page set in Signal.

## States

| State           | What happens                                              |
| --------------- | --------------------------------------------------------- |
| No script       | "Let's design together." — the first word                 |
| Off screen      | Nothing changes                                           |
| Pointer over it | Holds still until the pointer leaves                      |
| Reduced motion  | The element never starts; the first word is the end state |

## Accessibility

- A visually hidden copy of the sentence names every word once —
  "Let's design, build, scale together." — and the moving line is
  `aria-hidden`. A screen reader hears one sentence, once.
- **No `aria-live` region**, the one place this island departs from the
  island rules in CLAUDE.md §7.4: a live region would re-read the line every
  few seconds forever. There is no state to report and nothing to operate.
  Holding still on hover, stopping off screen and not starting under reduced
  motion stand in for a pause control. If Dimitar wants WCAG 2.2.2 met by the
  letter, the answer is a visible pause or a fixed number of rounds.

## Do and don't

- **Do** change the words in `home.json`. Any lengths work: the slot follows
  each word.
- **Don't** put any word but the line as written first. It is what the page
  says with no script and under reduced motion.
- **Don't** add a second thing that moves to this section (§10.1).
