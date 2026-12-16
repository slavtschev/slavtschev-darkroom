# Chip

One hairline box holding a name: a tool, a format, a tag, a filter.

A chip is a **label on a thing**, never a button. The words are the thing; the
box is only there to say where one ends and the next begins.

## Props

| Prop       | Type                                 | Default |
| ---------- | ------------------------------------ | ------- |
| `href`     | `string`                             | —       |
| `mark`     | `string` — inline SVG, a tool's logo | —       |
| `selected` | `boolean`                            | `false` |
| `external` | `boolean`                            | `false` |
| `size`     | `'default' \| 'small'`               | default |
| `state`    | `'kept' \| 'dropped'`                | —       |

With no `href` it is a `<span>`; with one it is an `<a>` and looks exactly the
same, because where it goes is a property of the words, not of the box.

## States

| State      | What it looks like                           |
| ---------- | -------------------------------------------- |
| default    | hairline box, ink words                      |
| hover      | the hairline becomes ink (pointer only)      |
| `selected` | filled with ink, words in the surface colour |
| `external` | gains the ↗ arrow                            |
| `small`    | the words a step smaller (`chip.small-size`) |
| `kept`     | ink words in an ink box                      |
| `dropped`  | muted words, struck through, hairline box    |

`kept` and `dropped` are for a set that shows which items of a fixed list
something has — on the Yettel case study, which parts an ad format keeps. The
strike-through is not read aloud, so put the state in the words as well, in a
`VisuallyHidden` suffix.

## Accessibility

- `selected` on a link renders `aria-current="true"`, so a filter says which
  one is on without relying on the fill.
- `external` opens a new tab and sets `rel="noreferrer"`.
- A `mark` is `aria-hidden`: the name beside it already says what it is.

## Do and don't

- **Don't** use a chip for an action. A real action is a `<button>` (§10.6).
- **Don't** put more than a few words in one. It never wraps.
