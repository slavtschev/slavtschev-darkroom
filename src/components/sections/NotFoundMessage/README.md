# NotFoundMessage

What the 404 says before it lists the site.

## Props

| Prop      | Type     | Default       |
| --------- | -------- | ------------- |
| `title`   | `string` | —             |
| `message` | `string` | —             |
| `id`      | `string` | `'not-found'` |

Both come from `src/content/pages/notFound.json`, so the words are content
like any other page's (§8).

## Accessibility

- The title is the page's `<h1>`.

## Do and don't

- **Don't** apologise at length. The list under it is the useful part.
