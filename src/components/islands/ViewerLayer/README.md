# ViewerLayer

The board's way of opening a piece without leaving the board.

Every card is already a link to a page that renders the piece in full, so with
no script, or on a slow network, a click does the plain thing. What this adds
is that the piece arrives **over** the board, the board keeps its scroll, and
closing puts you back on the card you came from.

**The layer is a real `<dialog>`.** Escape, the top layer, the focus trap and
making the rest of the page inert are the browser's work, not a script's —
which is the whole reason to use one.

It renders empty. There is nothing in it until a piece is fetched.

## It brings the piece's styles with it

Styles are bundled per page, so the board's own CSS knows nothing about the
viewer: the markup would arrive unstyled. The island copies any `<style>` block
or stylesheet link the fetched page has and this one does not, waits for them,
and marks them `data-dm-adopted` so a second piece does not bring the same
rules again.

Adopting into the head is what broke the board for a while. Astro had put the
Pieces page's own CSS at the end of the body, so an adopted block beginning
with the `layout` layer became the **first** layer declaration in the
document — and CSS fixes the order from the first one it sees. `layout` went
ahead of `reset`, the reset's `* { padding: 0 }` started beating
`.wrap { padding-inline: var(--grid-side) }`, and every wrap on the page lost
its side margins. It stayed lost after closing, because the adopted node
stays. `BaseLayout` now states the order first in the head, so nothing
adopted later can set it; `npm run check:tokens` keeps the two declarations
in step, and a test in `islands.spec.ts` holds the behaviour.

## The window, not a page in a window

The sheet has no padding and does not scroll. The piece lays itself out to the
space it is given and fits in it — stage, words beside it on a wide screen,
stepper under the stage — which is what `Work.dc.html` draws and what
`Viewer`'s own `[data-in-layer]` rules do. The layer marks the copy it adopts
with that attribute, so the piece's own page is untouched and still reads top
to bottom.

While it is open the page behind is held still and keeps the scrollbar's
width, so nothing shifts under the layer (the canvas's `lockPage`). A modal
dialog takes the keyboard and makes the rest inert by itself, but it does not
stop the page scrolling under it.

## Every way out goes one way

Escape on the dialog is caught (`cancel`, prevented) and routed through the
same close as the button, so the layer never shuts while the address still
says `/pieces/<slug>`. Closing is marked done before anything is done, because
Escape arrives twice — once from the viewer, once from the dialog — and a
second `history.back()` would leave the site.

Focus goes back to the card **after** the history step: the browser restores it
when the dialog closes and the step takes it away again, so restoring it any
earlier is undone.

## States

| State          | What it looks like                                                                                                                                                                                       |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| closed         | nothing; the cards are links                                                                                                                                                                             |
| opening        | the sheet fades in over `viewer.fade` (140ms, linear) and grows from 97% over `motion.swap`, from the middle of the card that was pressed; the piece inside grows from 96%, so it settles a moment after |
| open           | the piece filling the window, no padding, no scroll                                                                                                                                                      |
| closing        | one quick fade and a 1.5% shrink over `viewer.close` (160ms); the dialog closes when it is done                                                                                                          |
| reduced motion | it appears and goes, with no growing or shrinking                                                                                                                                                        |

## Accessibility

- The dialog is labelled with the piece's own title.
- Focus lands on the piece, not the close button: a reader arriving at a piece
  should be at the piece, and the button is one Tab away.
- Back and forward open and close it, because the address is the state.
