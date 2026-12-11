# Viewer

One piece, its slides, and the way back to the board.

**Two shapes, one component.** On its own page the viewer is a document: a
shared link, and a page with no script, read top to bottom. Opened over the
board, `ViewerLayer` sets `data-in-layer` on the copy it adopts and the same
markup becomes what the canvas draws — a stage filling the window with the
words beside it (`viewer.side`, 320–460px) above 60rem, the stepper under the
stage, and nothing that scrolls. The only inset is `viewer.stage-pad` around
the slide. Neither shape is a fork; the attribute is true of the copy only.

**The static half is a whole page.** `/pieces/<slug>` renders the piece with
every slide down the page: that is what a visitor arriving from a shared link
or a search result gets, and what anyone with no script gets (§7.4).

`ViewerLayer` lifts this same markup into a layer over the board, putting
`/pieces/<slug>` in the address with the History API. Nothing here changes for
that: the slides are already a list, and the way back is already a link.

## Props

| Prop          | Type        | Default |
| ------------- | ----------- | ------- |
| `entry`       | `Piece`     | —       |
| `type`        | `PieceType` | —       |
| `tools`       | `Tool[]`    | `[]`    |
| `relatedCase` | `CaseStudy` | —       |
| `backHref`    | `string`    | —       |

## States

| State    | What it looks like                        |
| -------- | ----------------------------------------- |
| no media | each slide is a `Slot` at its own ratio   |
| no case  | the link to a case study is simply absent |

## Accessibility

- An `<article>` labelled by the piece's title.
- A slide keeps its whole picture on the raised ground: nothing is cropped.

## Upgraded

The island does two things to this markup, wherever it finds it — on the
piece's own page or lifted into the layer over the board:

1. **Stacks the slides and steps through them.** One slide is in view, reachable
   and readable; the others are `visibility: hidden`, so they leave the
   accessibility tree as well as the page. A stepper whose screen reader still
   walks all four slides is not a stepper.
2. **Makes the keys work.** Left and right step and wrap; Escape raises
   `dm-viewer:leave` for whoever opened it — the layer closes, and on the
   piece's own page nothing happens, because the way out there is the link
   that was always in the markup.

The stepper's buttons are in the markup, `hidden` until the script runs: with
no script every slide is already down the page, which is the honest way to
show four pictures, and a prev/next pair that did nothing would not be.

A piece with one slide is left exactly as the page has it. One slide is not a
sequence.

## Accessibility

- An `<article>` labelled by the piece's title.
- Each slide is a `role="group"` with `aria-roledescription="slide"` and its
  place in the sequence.
- An `aria-live` region says which slide is in view.
- The counter is `01 / 04` for the eye; the region carries the words.

## Do and don't

- **Don't** make the overlay the only way to see a piece. The page is the
  thing; the overlay is a convenience on top of it.
