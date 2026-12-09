# SystemBorder

Hairlines, the strong rule, the Signal edge, the corner radius and the focus ring.

## Props

None.

## The focus sample is real

It is an actual link. Tab to it and the ring you see is the one `base.css` draws —
2px Signal, offset 4px, square corners.

Drawing a fake ring with a border would be a lie the moment `base.css` changed, and
the one thing this row exists to prove is that focus is always visible.

## Do / don't

- **Do** add a row when a border token is added.
- **Don't** simulate a state. If a state cannot be shown by entering it, show it by
  entering it somewhere that can.
