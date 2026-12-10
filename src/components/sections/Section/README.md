# Section

A labelled stretch of a page: the `SectionHead` and whatever stands under it.

Every section on the site is this one component. That is what keeps the gap
above a section, the gap under its head and the weight of its hairline the
same everywhere without any page knowing those numbers (§3.3).

## Props

| Prop        | Type           | Default |
| ----------- | -------------- | ------- |
| `label`     | `string`       | —       |
| `note`      | `string`       | —       |
| `id`        | `string`       | —       |
| `as`        | `'h2' \| 'h1'` | `'h2'`  |
| `continues` | `boolean`      | `false` |
| `accent`    | `Accent`       | —       |

`continues` marks a section that carries on the one before it rather than
starting something new: it takes `space.section-minor` instead of
`space.section` (§6.2).

`accent` gives the head's rule a case study's own colour. Only a case study
has one; everywhere else the rule is the Signal.

## States

| State    | What it looks like                                     |
| -------- | ------------------------------------------------------ |
| default  | label left, note right, hairline under, content below  |
| accented | a short rule in the case's fill, drawn under the label |

## Accessibility

- The head is a real heading, so the sections are a page's outline.
- `id` ties the heading to the list under it (`aria-labelledby`), which is why
  a page passes one.

## Do and don't

- **Don't** stack two sections to make a bigger gap. Use `continues` the other
  way round: the gap is the default, and continuing is the exception.
- **Don't** write a sentence in `label`. It is a Label: a few words, upright
  (§6.2).
