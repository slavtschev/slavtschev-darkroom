# CopyEmail

The copy button beside the footer's address.

**It says "Copied" only when the copy happened** (§7.4). A button that said it
anyway would be worse than no button: the reader would walk away with an empty
clipboard and no reason to doubt it.

**It is not in the page until its script has run.** The markup renders it
`hidden`, and the element removes that on upgrade. The address beside it is a
`mailto:` link and is selectable, so nothing is lost without it — and a dead
button is never shipped.

## Props

| Prop    | Type     | Default | What it is                          |
| ------- | -------- | ------- | ----------------------------------- |
| `value` | `string` | —       | The address to put on the clipboard |

## How it tries

1. `navigator.clipboard.writeText`.
2. If that is closed to the page — no permission, no secure context, an older
   browser — a hidden textarea and `document.execCommand('copy')`. The
   textarea is used rather than the address itself so the reader never sees
   their own selection taken away, and focus is handed back where it was.
3. If neither works: it says **Copy failed** and selects the address, so the
   keyboard can finish what the button could not.

## States

| State    | Word        | Mark          | Held for |
| -------- | ----------- | ------------- | -------- |
| `idle`   | Copy        | hollow        | —        |
| `ok`     | Copied      | filled Signal | 1800ms   |
| `failed` | Copy failed | hollow        | 2600ms   |

All three words are in the markup, sharing one grid cell, so the button never
changes width as it changes its mind. The two that are not current are
`visibility: hidden`, not `opacity: 0` — at `opacity: 0` a screen reader would
read the button as "Copy Copied Copy failed".

## Accessibility

- A real `<button>`, reached and pressed like any other.
- Its own `role="status"` region announces the result once, in words
  ("Address copied."), not by repeating the label.
- The mark that fills is the only Signal thing in view when it does.

## Do and don't

- **Do** keep the address a `mailto:` link beside it. The button is a
  convenience, never the way through.
- **Don't** make it say Copied optimistically.
