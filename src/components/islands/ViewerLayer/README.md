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

| State             | What it looks like                                  |
| ----------------- | ---------------------------------------------------- |
| closed            | nothing; the cards are links                        |
| open              | the piece over the board, full bleed, the same ground |
| reduced motion    | it appears instead of growing into place            |

## Accessibility

- The dialog is labelled with the piece's own title.
- Focus lands on the piece, not the close button: a reader arriving at a piece
  should be at the piece, and the button is one Tab away.
- Back and forward open and close it, because the address is the state.
