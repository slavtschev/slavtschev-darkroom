# CaseCopy

A composed case study's running words, in the few shapes they take.

## Props

| Prop      | Type                                                                                                                                                    | Default |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `kind`    | `statement` · `text` · `muted` · `bridge` · `note` · `caption`                                                                                          | —       |
| `as`      | `p` · `span` · `figcaption`                                                                                                                             | `p`     |
| `measure` | `statement` · `statement-narrow` · `statement-mid` · `statement-long` · `statement-wide` · `text` · `text-wide` · `note` · `figure` · `body` · `bridge` | —       |
| `balance` | `boolean` — `text-wrap: balance`, for short lines set large                                                                                             | `false` |
| `pretty`  | `boolean` — `text-wrap: pretty`, for paragraphs                                                                                                         | `false` |
| `after`   | `close` (16px) · `loose` (24px) — the space after a statement                                                                                           | —       |
| `rv`      | `boolean` — arrives with the reveal                                                                                                                     | `false` |
| `live`    | `boolean` — an `aria-live` region, for words an island changes                                                                                          | `false` |

A `statement` carries `data-part="statement"`, which the handoffs' checks look for.

## Variants

`statement` is the site's Statement style; `text` and `muted` are Text, in ink
or muted ink; `bridge` is Text in the medium weight; `note` and `caption` are
the case set's small size (`case.caption-size`). Each `measure` is a
`case.measure-*` token.

## Don't

Don't add a measure for one line: pick the nearest. A new one is a token and a
row in this table.
