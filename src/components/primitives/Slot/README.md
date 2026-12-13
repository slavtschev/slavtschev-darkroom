# Slot

The shape of something that is not there yet: a raised fill at the right ratio
with its name in brackets.

A page being written therefore has the proportions of the finished one, and
nothing moves when the real thing arrives.

## Props

| Prop     | Type                                          | Default |
| -------- | --------------------------------------------- | ------- |
| `label`  | `string` — what is missing, without brackets  | —       |
| `ratio`  | `string` — `'16 / 10'`, `'4 / 3'`             | —       |
| `ground` | `fill` `none` — `none` when its box draws one | `fill`  |

With no `ratio` it fills whatever box it was given.

## A note on its layer

CLAUDE.md §7.1 lists Slot under patterns (layer 2), but `Media` is a primitive
(layer 1) and needs it, and a layer may only use the layers below it. Slot
depends on nothing at all, which is what layer 1 means, so it lives here.
Logged in `docs/system/decisions.md`.

## Accessibility

`aria-hidden`. It is scaffolding, not content: a screen reader should hear
nothing where a picture is merely missing. Where the missing thing is the whole
point of the section, say so in words outside the Slot.

## Do and don't

- **Do** name what will go there — `[Cover image and loop]`, not `[Image]`.
- **Don't** leave one in a `live` entry. `npm run report:placeholders` finds
  them, and a production build fails on them.
