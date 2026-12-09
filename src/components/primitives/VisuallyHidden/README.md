# VisuallyHidden

Words for a screen reader that the page says another way.

## Props

| Prop | Type                             | Default |
| ---- | -------------------------------- | ------- |
| `as` | `span` `div` `h1` `h2` `h3` `h4` | `span`  |

## When to use it

- A name for a value whose meaning is obvious by sight: "Year: 2024".
- "(opens in a new tab)" beside an arrow that means the same thing.
- A heading that structures a list the eye already reads as a list.

## Do and don't

- **Don't** use it to hide something nobody needs. Delete that instead.
- **Don't** put interactive content in it. It is off-screen, not off-limits:
  a link inside will take focus and the visitor will not see where they are.
