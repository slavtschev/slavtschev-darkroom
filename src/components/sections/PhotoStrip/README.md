# PhotoStrip

Photographs along one line, each keeping its own shape.

They sit on a common baseline rather than in equal boxes, so a portrait and a
landscape stand together the way prints do on a shelf.

## Props

| Prop          | Type           | Default |
| ------------- | -------------- | ------- |
| `photographs` | `Photograph[]` | —       |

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
