# Square

The mark that means **this one**. The current page, the open tab, the selected
piece. Never decoration, and never more than one of it in view (§10.2).

## Props

| Prop     | Type                       | Default    | Notes                                                       |
| -------- | -------------------------- | ---------- | ----------------------------------------------------------- |
| `size`   | `'mark' \| 'dot'`          | `'mark'`   | `mark` is 10px; `dot` is the 7px one nav links use          |
| `state`  | `'on' \| 'quiet' \| 'off'` | `'on'`     | See below                                                   |
| `place`  | `'before' \| 'inline'`     | `'before'` | In the gap ahead of a label, or at the start of its own box |
| `accent` | `{ fill, edge }`           | —          | A case study's own colours, in place of Signal              |

## States

- **on** — filled with Signal, or with the accent. This is "you are here".
- **quiet** — hollow, half opacity. An answer to a pointer, not a selection.
- **off** — drawn but not shown. It is still in the DOM, which is the point:
  nothing moves when it arrives.

## The hover contract

`off` is not simply invisible. It reads `--square-show`, which whatever owns the
hover sets to `1`:

```css
.link:hover,
.link:focus-visible {
  --square-show: 1;
}
```

The square then arrives hollow. This keeps every rule about how the square looks
inside this component, while the thing that knows about hovering — the link —
only has to set one number. The same trick drives the Lockup's script switch.

## Accessibility

`aria-hidden`. It is a picture of a state that is already said in words: the
link it marks carries `aria-current`. Do not use it as the only indication of
anything.

## Do

- Put it inside something `position: relative`.
- Give it the case's colours on a case-study page.

## Don't

- Use it as a bullet, a separator, or a decoration.
- Show two at once in the same list.
