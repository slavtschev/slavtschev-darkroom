# Media

A picture, or a picture that becomes a short loop.

It is the only place the site decides what to do when an image is missing, so
no caller ever asks whether media is there (CLAUDE.md §7.2).

## Props

| Prop        | Type                                       | Default   |
| ----------- | ------------------------------------------ | --------- |
| `poster`    | `ImageMetadata \| string`                  | —         |
| `clip`      | `string` — a muted loop                    | —         |
| `alt`       | `string` — required                        | —         |
| `ratio`     | `string`                                   | —         |
| `focal`     | `string` — where the crop is anchored      | `50% 50%` |
| `backdrop`  | `string` — a case study's own colour       | —         |
| `slotLabel` | what the Slot says when there is no poster | `Image`   |
| `sizes`     | `string` — from the column span            | —         |
| `priority`  | `boolean` — the first image on a page      | `false`   |
| `fit`       | `cover` `contain`                          | `cover`   |
| `mat`       | `boolean` — with `contain`, an 8% mat      | `false`   |
| `ground`    | `fill` `hatch` — what shows around it      | `fill`    |

`ground="hatch"` draws the board's striped ground (`hatch.pattern`) wherever
the picture does not reach, and under a missing one. It is how a piece of any
shape sits in a 4:3 piece card: placed on the board, not cut to fit. The
stripes are a repeating gradient, the one the tokens sanction; a gradient
written in a component still fails Stylelint.

An **imported** image goes through Astro's pipeline: AVIF and WebP, width and
height written in so nothing shifts as it loads. A **string** src — a generated
placeholder, a file in `public/` — is rendered as given.

## States

| State        | What happens                                                                                                                              |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| no `poster`  | a `Slot` at the same ratio                                                                                                                |
| `clip`, idle | the poster alone; the file is not even fetched                                                                                            |
| `clip`, near | fetched once the card comes within 240px of the window                                                                                    |
| `clip`, on   | the loop crossfades in over `motion.swap`, and the picture comes forward 1.4% (`media.lift`, over `media.lift-duration`) inside its frame |

## The loop

It plays for someone with a pointer who has not asked for less motion. Everyone
else keeps the still — which is the loop's own first frame, so nothing is lost;
the cut is only ever felt as motion starting.

The trigger is the nearest `<a>` or `[data-media-trigger]`, not the picture, so
pointing at the title starts it too. Focus counts as pointing.

## Accessibility

- `alt` is required by the type. Write it, or pass `''` for a picture that adds
  nothing a reader needs — never omit the decision.
- The loop is `aria-hidden` and `tabindex="-1"`: it shows exactly what the
  poster shows, and the poster already carries the words.

## Do and don't

- **Do** pass `sizes` derived from the column span (CLAUDE.md §9).
- **Do** set `priority` on the one image above the fold, and on no others.
- **Don't** use a clip as the only way to see something. It is a flourish on a
  still that already says it.
