# Viewer

One piece, its slides, and the way back to the board.

**The static half is a whole page.** `/pieces/<slug>` renders the piece with
every slide down the page: that is what a visitor arriving from a shared link
or a search result gets, and what anyone with no script gets (§7.4).

In phase 6 the island lifts this same markup into a layer over the board,
steps through the slides one at a time, closes on Escape and returns focus to
the card it opened from, putting `/pieces/<slug>` in the address with the
History API. Nothing here has to change for that: the slides are already a
list, and the way back is already a link.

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

## Do and don't

- **Don't** make the overlay the only way to see a piece. The page is the
  thing; the overlay is a convenience on top of it.
