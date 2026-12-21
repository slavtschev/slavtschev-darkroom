# Header

The name, and the three places to go. On every page, 72px tall, inside the
frame.

## Props

| Prop       | Type             | Default  | Notes                                  |
| ---------- | ---------------- | -------- | -------------------------------------- |
| `settings` | `Settings`       | required | The name and the nav come from content |
| `current`  | `string \| null` | required | The nav `key` this page sits under     |
| `deep`     | `boolean`        | `false`  | True below a section's own index       |
| `accent`   | `{ fill, edge }` | —        | A case study's colours, for its mark   |

`current` and `deep` are worked out by `src/lib/nav.ts` from the pathname, in
BaseLayout. A page never passes them itself.

## The mark

A `Square` sits before the current page's label, out of the flow, so no link
moves when it appears.

- **current page** — filled Signal, or the case's `accent`.
- **hover / focus** — hollow, on any link. Hover only where there is a pointer,
  so a tap does not leave a mark on a link you did not end up on.
- `aria-current="page"` on the section's own page; `aria-current="true"` one
  level down, where the link still goes somewhere.

## Both navigations, always

The row of links **and** the phone `Menu` are rendered at every width; CSS picks
one at `bp.sm` (700px). Nothing waits for a measurement, and the right one is
there with JavaScript off.

> The canvas switches at 720px. `CLAUDE.md` §6.2 ties the phone menu to
> `bp.sm` = 700px, and the brief wins (§13). Flagged to Dimitar.

## The name

Pointing at the lockup turns it Cyrillic. The Header only sets `--lockup-on: 1`
on hover (where there is a pointer) and focus — see the Lockup's README.

**A page loading never turns it.** The pointer is still on the name after a
click, so each new page used to play the change again. A small inline script
right after the link, run before first paint, sees to it:

- the click remembers, for this tab, whether the name had turned
  (`sessionStorage`), and the next page opens with it that way (`data-kept`);
- a page that opens under a resting pointer does not answer it (`data-quiet`)
  until the pointer has been somewhere else.

So one visit to the name is one change there and one back, across however many
pages. Without script, hover still works; only the replay comes back.

## Accessibility

`<header>` landmark; the row of links is `<nav aria-label="Main">`. The lockup
link is labelled "<name>, home". Both navigations carry the same label, but only
one is in the accessibility tree at a time: the phone menu's lives inside a
closed `<details>`.

## Do

- Let `nav.ts` decide what is current.

## Don't

- Add a fourth link without adding it to `settings.nav` — the header renders
  what content says, in `order`.
