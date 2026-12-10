# ThemeToggle

System, Light, Dark — with the Signal square on the one in force.

**Three choices, not two.** The theme follows `prefers-color-scheme` until the
visitor decides otherwise (§6.3), and a two-position switch throws that away:
press it once and there is no way back to "whatever my computer says". A
machine that turns dark at sunset should keep doing so unless someone has
actually said no. `system` is a real choice and it is the default.

**A radio group**, because that is what a setting among three is. The browser
gives it arrow keys, a group name and the right announcement — the same reason
the viewer is a real `<dialog>` rather than a div pretending to be one.

**Not rendered until its script has run.** Without one it could change the page
but never remember the change, and the page is already in the system's theme.
A control that forgets is worse than none (§3.5).

## Props

| Prop   | Type     | Default      | What it is                                                                       |
| ------ | -------- | ------------ | -------------------------------------------------------------------------------- |
| `name` | `string` | `'dm-theme'` | The radio group's name. Two toggles in one document would otherwise be one group |

## States

| State      | The word | The mark                           |
| ---------- | -------- | ---------------------------------- |
| chosen     | Ink      | filled Signal                      |
| not chosen | Muted    | nothing                            |
| hovered    | Ink      | hollow                             |
| focused    | —        | hollow, plus the ring on the label |

Each option carries both marks in one cell and shows one, the way `CopyEmail`
does: a `Square`'s state is an attribute, so it cannot be switched in CSS.

## Where the choice lives

`src/lib/theme.ts` holds all of it — the inline `<head>` script that decides
the theme before first paint, and the reading and writing this uses. The
element adds only what a script in `<head>` cannot do: show the control,
remember a new choice, and keep following the system while nobody has
overridden it.

Choosing `system` **removes** the stored key rather than storing the word. The
inline script reads anything that is not `light` or `dark` as "follow the
system", so an absent key and the word mean the same to it — and an absent key
is the one that keeps working if this vocabulary ever changes.

## Accessibility

- Real radios. Tab reaches the group, the arrow keys move within it.
- The input is clipped, not hidden: it is still the control, and it keeps the
  focus. The ring is drawn on the label, which is what is on screen. It does
  **not** use the `.visually-hidden` utility — that one reappears on `:focus`,
  which is right for a skip link and wrong here.
- Its own `role="status"` says what happened, and says both halves when the
  answer is `system`: "Theme: system, currently light." `system` does not tell
  you which theme that turned out to be, and `dark` does not tell you whether
  it will keep up with the machine.

## Do and don't

- **Do** leave it in the footer. It is about reading the site, not about the
  site, and in the header it would compete with the navigation for the one
  Signal mark in view (§10.2).
- **Don't** reduce it to two positions.
