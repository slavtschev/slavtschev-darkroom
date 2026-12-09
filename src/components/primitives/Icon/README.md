# Icon

Every mark the site draws, on one 24-unit grid, in `src/components/primitives/Icon/icons.ts`.

Each is two strokes — a shaft and a head — so an arrow can be drawn at any size
with one stroke width. `travel` says where it goes when it is pointed at, in
multiples of `motion.nudge`, which is how Link and Row both move the same arrow
the same distance without either of them knowing the number.

## Props

| Prop   | Type                                           | Default |
| ------ | ---------------------------------------------- | ------- |
| `name` | `arrow-right` `arrow-out` `arrow-down` `close` | —       |
| `size` | a length, from a token                         | `1em`   |

`1em` means it matches the text it sits in without being told.

## Accessibility

It is always `aria-hidden` and `focusable="false"`. An icon here never carries
meaning on its own — it pictures something the page has already said in words.
If you find yourself wanting an icon with a label, the words are the component
and the icon is its decoration: see `Link`.

## Do and don't

- **Do** add new marks to `icons.ts`, so there is one place to look.
- **Don't** give one a title or a `role="img"`. If it needs a name, the thing
  around it needs the name.
