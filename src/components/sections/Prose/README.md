# Prose

The element styling for a written body: an MDX case study or a note.

A body is written in Markdown, so its paragraphs and headings arrive as plain
elements with no classes to hang styles on. Prose is the one wrapper that
gives those elements the type styles — and the only place in the system where
styling is by element rather than by component.

## Props

| Prop    | Type                  | Default     |
| ------- | --------------------- | ----------- |
| `width` | `'measure' \| 'wide'` | `'measure'` |

`measure` holds the text at 30em (§6.2); `wide` lets a body that is mostly
figures use the column it is given.

## States

The first paragraph is set as Lead in full ink: an opening reads as an
opening without the writer marking it up as one.

## Accessibility

- Links in a body are underlined, unlike links elsewhere on the site: inside a
  paragraph there is nothing else to tell a link from the words around it
  (§10.6 is about standalone links).

## Do and don't

- **Don't** style body elements anywhere else. If a body needs something new,
  it is a shared MDX component (`src/components/mdx/`), not another rule here.
