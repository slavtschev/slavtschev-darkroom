# SystemMotion

The five named motions, each one playable.

## Props

None. Durations and curves come from `src/lib/tokens.ts`.

## Hover and keyboard

Each row's name is a real in-page link, and the demo runs on `.row:hover` and
`.row:focus-within`.

The first version used `tabindex="0"` on the `<li>`. That is how a hover demo becomes
unreachable: a focusable element with no role is a trap for anyone navigating by
keyboard, and the linter was right to refuse it. A real link is focusable because the
browser already knows what it is.

## Reduced motion

Under `prefers-reduced-motion: reduce` the squares jump straight to the end state,
because `base.css` collapses every duration to `--motion-none`. This row doubles as
the check that it does.

## Do / don't

- **Do** add a row when a motion token is added.
- **Don't** type a duration into this component. Import it.
- **Don't** make the only way to play a motion a hover.
