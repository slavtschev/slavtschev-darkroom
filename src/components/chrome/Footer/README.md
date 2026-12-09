# Footer

The way to reach him, on every page.

## Props

| Prop       | Type       | Notes                                      |
| ---------- | ---------- | ------------------------------------------ |
| `settings` | `Settings` | Address, profiles, CV, place and time zone |

## The clock

The Contact label has the local time beside it. The server renders **the place
alone** — "Sofia" — and `clock.element.ts` adds the time and keeps it current
every 30 seconds.

The canvas renders the time on the server. That works for a live-rendered page;
this site is static output, built once and served for months, so a time in the
HTML would be wrong by the time anyone read it. "Sofia" is never wrong.

## The address

Set as a Statement, a `mailto:` link, with a hollow `Square` answering the
pointer. On the narrowest phones it wraps rather than running past the line.

**The Copy button is not here yet.** It is the `CopyEmail` island, in phase 6 —
it is a real action and needs script, and the brief is explicit that it may only
say "Copied" when the copy actually happened. The mailto link is the part that
has to work regardless.

## The links

Profiles (↗) and the CV (↓), from `settings`. The CV is normalised into the same
shape as a profile so there is one list, not two.

## Accessibility

`<footer>` landmark with `id="contact"`. The links are `<nav aria-label="Elsewhere">`.

## Do

- Add a profile by editing `settings.json`. Nothing here needs touching.

## Don't

- Render a time on the server. See above.
