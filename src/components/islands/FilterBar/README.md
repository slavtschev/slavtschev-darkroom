# FilterBar

The pieces board, filtered without a page change.

**`Filters` already works.** Every filter is a link to a page that exists, so
the board can be filtered, shared and bookmarked with no script at all (§3.5,
§7.4). This wraps that and makes it instant.

**It does not hide pieces.** Each filtered page is its own document and should
be the truth about what is on it, for a search engine as much as for a reader.
So the island fetches the page the link already points at, takes the board and
the bar out of it, and puts them in place of the ones here. Nothing is
duplicated, nothing is hidden, and the address ends up saying exactly what a
full page load would have said.

## Props

| Prop    | Type     | What it is                             |
| ------- | -------- | -------------------------------------- |
| `count` | `string` | What to say for the board as it stands |

It takes the head, the bar and the board as its slot.

## What it needs in the markup

| Hook                 | On                            |
| -------------------- | ----------------------------- |
| `[data-filters]`     | the `Filters` nav             |
| `[data-board]`       | the board, or its empty state |
| `[data-count-label]` | the "6 pieces" line           |

## States

| State       | What happens                                                                          |
| ----------- | ------------------------------------------------------------------------------------- |
| `data-busy` | the board on show is held back while the next one arrives                             |
| arrived     | the new board gets `data-arriving`, and its pieces rise in a beat apart (Board's CSS) |

Held, not blanked: a board that vanished and came back would read as a page
change, which is the thing this avoids.

## It stays out of other people's history

The viewer pushes and pops entries over the same board. A `popstate` is this
bar's business only when the new address is one of its own filters — otherwise
rebuilding the board would throw away the cards, including the one the viewer
is about to put focus back on.

## Falls back

A modified click, another origin, a `target`, no History API, a failed fetch, a
document with no board in it: the browser follows the link.

## Accessibility

- The filters are links and stay links.
- An `aria-live` region says what is now showing ("Showing 2 pieces.").
- `document.title` is taken from the fetched page, so the tab agrees with the
  address.
