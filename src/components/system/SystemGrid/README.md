# SystemGrid

The grid, drawn where it actually is.

## Props

None.

## Why it uses the real classes

It renders `.wrap` and `.grid` from `layout.css` rather than a picture of them, so
the side margin, the gutter and the frame are whatever the tokens currently say. A
diagram would go stale the first time a token changed; this cannot.

Widen past 1600px and the columns stop growing while the margins take the slack —
`(100vw - frame) / 2`. `tests/interaction` asserts that at 1920px.

## Do / don't

- **Do** add a span here when a new one is added to `tokens/semantic/grid.json`.
- **Don't** give the demo its own grid. If the real grid looks wrong here, it is
  wrong everywhere, and that is what this is for.
