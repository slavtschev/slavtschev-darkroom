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

## Do and don't

- **Don't** guess which words are found from the text. The entry marks them
  (§3.1).
