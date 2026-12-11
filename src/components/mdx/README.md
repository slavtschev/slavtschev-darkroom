# Shared MDX components

What a written body — a case study or a note — can use beyond plain Markdown.

A case study may import components of its own from `./components/`; a note
uses these only (§8). When the same device turns up in two cases, it moves
here.

| Component | What it is                                          |
| --------- | --------------------------------------------------- |
| `Opening` | The body's first line, set as a Title               |
| `Figure`  | A picture with a caption: `column`, `wide`, `bleed` |
| `Gallery` | Two or three pictures across                        |
| `Quote`   | A pulled quote, with a strong rule beside it        |
| `Code`    | A code block, on its own dark ground in both themes |
| `Stat`    | One number and what it counts                       |
| `Callout` | An aside that is still part of the argument         |

`Code` has no syntax palette. Shiki is set to `css-variables`, and `Code`
answers with `--code-ink` for everything and `--code-muted` for a comment, so
a code block is one ink on its own ground — the canvas's setting (Note.dc.html)
and §3.8. A highlighter's own theme would be a second design system, with its
own colours and its own contrast; the default one failed WCAG AA on comments.

`index.ts` re-exports all of them, so a page passes one object to `<Content
components={…} />` and every body has the same set available.

## Do and don't

- **Don't** add a component here for one case study. Put it in that case's own
  `components/` folder and move it here if a second case wants it.
- **Don't** style them from the case. They take tokens like everything else
  (§3.2); a case's own colours enter as `--case-fill` and `--case-edge`.
