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

Opening stages: the panel's ground fades up (`menu.fade`), and only then does
each row draw its hairline and lift its word out of a mask, `menu.stagger`
apart. Closing is the same move backwards — the element holds the disclosure
open for one fade so it can play, then shuts it.

None of this used to run. A `<details>` goes from not rendered to rendered,
and a transition with no start style has nothing to leave, so the whole panel
simply appeared, hairlines and words included; the tokens described a
choreography the page never performed. `@starting-style` is what gives it a
state to leave. With no script the disclosure still opens and shuts at once,
which is the honest fallback.

The lockup in the panel takes no `cap` and no `script`: it is the header's
lockup, in the same bar at the same height, so opening the menu cannot change
the logo's size, position or proportions. Passing anything there is what made
it shrink.

## Accessibility

`<nav aria-label="Main">` inside the panel. While closed, its contents are out
of the accessibility tree — that is what a closed disclosure means.

## Do

- Test it with JavaScript off. That path is the reason for the design.

## Don't

- Move focus on open without also making the page inert. Half a modal is worse
  than none.
