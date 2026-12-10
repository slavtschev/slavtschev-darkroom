# Found

The Info hero: a paragraph in the muted ink, with certain words in the full
ink. Those words are the argument; the rest is the sentence they sit in.

Nothing here needs script. The island in phase 6 turns the marked words to ink
one after another as the paragraph comes into view (`motion.stagger`); what is
rendered is that same paragraph with them already turned — which is also what
reduced motion gets (§10.4).

## Props

| Prop    | Type                         | Default   |
| ------- | ---------------------------- | --------- |
| `parts` | `{ text, found: boolean }[]` | —         |
| `name`  | `string`                     | —         |
| `role`  | `string`                     | —         |
| `id`    | `string`                     | `'found'` |

## States

| State           | What it looks like |
| --------------- | ------------------ |
| `found` part    | full ink           |
| everything else | muted              |

## Accessibility

- The paragraph is the page's `<h1>`: on Info it is the statement, not an
  ornament above one.

## Upgraded

The markup already has every found word in ink. The island takes that back for
the length of the sequence and lets CSS put it right, one word at a time —
`data-finding` on the host, a `--local-turn` on each found part. Written the
other way round, a reader with no script would be left with a passage whose
point had been removed.

It happens once, when the passage is first seen (§10.3). Under reduced motion
the island does nothing at all, which leaves the end state, which is the
markup.

**There is no live region, deliberately.** The island reports no state because
it has none: every word is in the page from the start, in its final colour,
and a screen reader has read the whole passage before any of this runs. A
region announcing "found" four times would invent an event only sighted
readers are having.

## Do and don't

- **Don't** guess which words are found from the text. The entry marks them
  (§3.1).
