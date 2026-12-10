# NoteTop

The head of a note: where it sits, the way back, what it is about, how long it
takes, its title, its line and who wrote it.

## Props

| Prop       | Type       | Default        |
| ---------- | ---------- | -------------- |
| `entry`    | `Note`     | —              |
| `index`    | `number`   | —              |
| `minutes`  | `number`   | —              |
| `settings` | `Settings` | —              |
| `id`       | `string`   | `'note-title'` |

The tags and the reading time are one line, because both answer the same
question: is this for me?

## Accessibility

- The title is the page's `<h1>` and the thing `ArticleLayout` is labelled by.

## Do and don't

- **Don't** type the reading time. It is counted from the body (§8).
