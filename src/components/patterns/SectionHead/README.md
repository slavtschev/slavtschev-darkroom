# SectionHead

A label on the left, a muted note on the right, a hairline under. Every section
of the site opens with one.

## Props

| Prop    | Type                 | Default |
| ------- | -------------------- | ------- |
| `label` | `string`             | —       |
| `note`  | `string`             | —       |
| `as`    | `h1` `h2` `h3` `div` | `h2`    |
| `id`    | `string`             | —       |

## The two halves

The **label** is a Label: two or three words, never a sentence (CLAUDE.md §6.2).
"Case studies", "Notes", "Contact".

The **note** is the aside — a count, a span of years, where the rest of it is.
It is optional, and most heads are better without one.

## Accessibility

Pass `id` and point the section's `aria-labelledby` at it, so the section is
announced by its own label rather than as an unnamed region. Use `as="div"`
when the head labels something that is not a section of the document.

## Do and don't

- **Do** let the note carry the number — "Four, 2018 to now" — rather than
  writing it into the label.
- **Don't** put a link in either half. A section that leads somewhere gets a
  `Link` or a `Row` under the head, where it can be seen and reached.
