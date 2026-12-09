# SystemSection

A section of `/system`: a label on the left, a muted note on the right, a hairline
under both, and the content below.

## Props

| Prop    | Type     | Required | Notes                                                       |
| ------- | -------- | -------- | ----------------------------------------------------------- |
| `id`    | `string` | yes      | The anchor, and the base of the heading's id                |
| `label` | `string` | yes      | Set as Label: uppercase, tracked. Never a sentence          |
| `note`  | `string` | no       | Set as Small, muted. Omit it and the head is just the label |

Content goes in the default slot.

## Accessibility

The section is a `<section>` with `aria-labelledby` pointing at its own `<h2>`, so it
is a real landmark in the document outline. The label is the heading — there is no
separate visually-hidden one to fall out of step with it.

## Do / don't

- **Do** keep the note short enough to sit on one line beside the label at 1440px.
- **Don't** write a sentence in `label`. It is a Label, and Labels are not sentences.
- **Don't** use this for the site. The site's equivalent is `SectionHead` (phase 3),
  which is a separate component on purpose.
