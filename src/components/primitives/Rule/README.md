# Rule

A hairline. These carry the layout — there are no boxes, no cards and no
shadows (CLAUDE.md §3.8), so a rule is usually the only thing saying where one
thing ends and the next begins.

## Props

| Prop   | Type                | Default    |
| ------ | ------------------- | ---------- |
| `tone` | `hairline` `strong` | `hairline` |

`hairline` is `color.line`; `strong` is `color.ink`, for an edge that matters.

## Accessibility

It renders `role="presentation"`, not an `<hr>`. An `<hr>` announces a thematic
break, and these lines are almost always drawing, not dividing. Where a break
really is thematic, write an `<hr>` in the content instead.

## Do and don't

- **Do** prefer a `border-block-end` on the thing itself when the line belongs
  to it — a row, a section head. Rule is for a line that stands alone.
- **Don't** use `strong` to emphasise. It is for an edge, not for weight.
