# CasePart

One of a composed case study's sections: the site's `Section` (label, note,
hairline) with `case.section-gap` above it.

## Props

| Prop    | Type              | Default | What it is                                                     |
| ------- | ----------------- | ------- | -------------------------------------------------------------- |
| `name`  | `string`          | —       | The section's id in the handoff, set as `data-section`         |
| `id`    | `string`          | —       | The heading's id; the section is labelled by it                |
| `label` | `string`          | —       | The section's label, an `h2`                                   |
| `note`  | `string`          | —       | The muted note on the right                                    |
| `after` | `'none' \| 'row'` | `none`  | `row` leaves `space.row` under the last line, for a sticky bar |

Leave `name` out when a wrapper carries the `data-section` (Storytel's two
sides).

## Don't

Don't colour its hairline: the case's colour marks the page top and Next only.
