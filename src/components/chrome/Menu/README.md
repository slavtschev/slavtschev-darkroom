# Menu

The navigation on a phone: a full-screen list under a two-line button. Below
`bp.sm` (700px) only.

## Why it is a `<details>`

The canvas builds this from a `<button>` and a `role="dialog"`, driven entirely
by component state — which renders **nothing at all** with JavaScript off. §3.5
says every page reads correctly and every link works without script, and §13
says the brief wins.

So the markup is a native disclosure. It opens, closes and takes the keyboard on
its own. `menu.element.ts` then adds what a disclosure cannot do for itself:

- **Escape** closes it and gives focus back to the button.
- The page behind it **does not scroll** (and does not jump sideways when the
  scrollbar goes).
- Everything behind it is made **`inert`**, level by level up to the body, so it
  cannot be reached by tab or pointer.
- `role="dialog"` and `aria-modal` are added **by the script** — a disclosure
  that claimed to be a modal it could not enforce would be lying.
- Following a link closes it, including a link to the page you are already on.

## One button, not two

When the menu is open the `<summary>` is lifted over its own panel
(`z.menu-control` > `z.menu`) and its two bars cross into a close mark. The
control that opened the menu is the one that closes it.

This is not a flourish: the panel covers the viewport, so a button left
underneath it would be unreachable, and a second button inside the panel would
be one more thing to keep in step.

## Rows

Each row is a number (`01`, `02`…) and a word. The number is replaced by the
`Square` on the current page, and on hover or focus — the two share one place,
one fading as the other arrives, so nothing shifts.

Opening stages: the panel fades (`menu.fade`), then each row draws its hairline
and lifts its word out of a mask, `menu.stagger` apart. Closing just fades.

## Accessibility

`<nav aria-label="Main">` inside the panel. While closed, its contents are out
of the accessibility tree — that is what a closed disclosure means.

## Do

- Test it with JavaScript off. That path is the reason for the design.

## Don't

- Move focus on open without also making the page inert. Half a modal is worse
  than none.
