# TokenTable

Every token, listed. The audit, not the demonstration.

## Props

| Prop      | Type                                       | Required | Notes                                      |
| --------- | ------------------------------------------ | -------- | ------------------------------------------ |
| `caption` | `string`                                   | yes      | What this table covers                     |
| `tier`    | `'primitive' \| 'semantic' \| 'component'` | no       | Limit to one tier                          |
| `group`   | `string`                                   | no       | Limit to one top-level group, e.g. `color` |

With neither filter it lists everything.

## Why it is a real table

It is tabular data, so it is a `<table>` with a `<caption>`, a `<thead>` and a row
header per token. A wide table scrolls inside its own container rather than pushing
the page sideways — `tests/interaction` checks there is no page-level horizontal
overflow at 390px.

## Where the rows come from

`src/lib/token-manifest.json`, written by the token build. Nothing here is typed by
hand, and the count in the caption is the real one.

**If something is missing from this table, it does not exist.**

## Do / don't

- **Do** trust the count. It is `rows.length`.
- **Don't** add a row by hand. Add the token.

## Accessibility

On a phone the table is wider than the screen, so the wrapper is focusable
(`tabindex="0"`) and named (`role="group"`, the caption as its label): a region
that can only be scrolled by dragging is closed to the keyboard. A group rather
than a region, because a dozen landmarks called almost the same thing is worse
than none.
