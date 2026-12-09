# Text

A named type style, on whatever element the document needs.

> §7.1 calls the second prop `style`. It is **`variant`** here — §3.4's own word
> for a closed union — because a prop named `style` is parsed as an inline style
> by every HTML-aware tool, Stylelint included. See `docs/system/decisions.md`.

## Why the two props are separate

`as` is what the thing **is** — a heading, a paragraph, a span — and belongs to
the document outline. `variant` is what it **looks like**, and is one of the ten
named styles in CLAUDE.md §6.2. Keeping them apart lets a page set a Title in
an `<h2>` without the markup and the type having to agree about importance.

## Props

| Prop      | Type                                                                                | Default  |
| --------- | ----------------------------------------------------------------------------------- | -------- |
| `as`      | `p` `span` `div` `h1`–`h6` `li` `dt` `dd`                                           | `p`      |
| `variant` | `display` `title` `statement` `heading` `lead` `text` `read` `small` `chip` `label` | `text`   |
| `tone`    | `ink` `muted`                                                                       | `ink`    |
| `measure` | `boolean` — stop the line at the measure for its style                              | `false`  |
| `wrap`    | `normal` `balance` `pretty`                                                         | `normal` |
| `id`      | `string`                                                                            | —        |

## Measures

`measure` picks the right one for the style, so a caller never says a number:
`read` and `text` stop at `type.measure.text` (30em), `lead` at
`type.measure.lead`, and a set line — Display, Title, Statement — at
`type.measure.title` (22em), which is much sooner. A set line is read in one
glance, not scanned.

## States

None. It has no interaction of its own; a link inside it is a `Link`.

## Accessibility

- Choose `as` for the outline, never for the look. A page that jumps from `h2`
  to `h4` is wrong however it is set.
- `label` uppercases through CSS, so a screen reader still gets the real words.

## Do and don't

- **Do** add a new named style to `tokens/semantic/type.json` and to the union
  here when one is genuinely needed.
- **Don't** reach past it with a `font-size` in a parent. If a size is wrong,
  the token is wrong.
- **Don't** use `measure` on something inside a column that is already narrow:
  the two compound and the line ends up far shorter than either intended.
