# PhotoStrip

Photographs along one line, each keeping its own shape, then one line about
them and, if there is one, a link to the rest.

Each photograph's column is as wide as its own ratio (1.5 for 3:2, 0.8 for
4:5), so every print comes out the same height, the way prints stand on a
shelf — `About.dc.html`'s `1.5fr 0.8fr 1.5fr 0.8fr`, read from the images.

## Props

| Prop          | Type              | Default |
| ------------- | ----------------- | ------- |
| `photographs` | `Photograph[]`    | —       |
| `statement`   | `string`          | —       |
| `link`        | `{ label, href }` | —       |

`statement` and `link` come from `pages/info.json` → `outside`. A link to an
`http` address gets ↗, any other →.

## States

| State    | What it looks like                    |
| -------- | ------------------------------------- |
| no image | the `Slot` at that photograph's ratio |
| phone    | two across instead of four            |

## Accessibility

- Each is a `<figure>` with its series as the caption; the alt text is the
  photograph's own, required by the schema.

## Do and don't

- **Don't** crop them to a common ratio. The shape is part of the picture.
