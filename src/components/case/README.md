# The case-study set

Parts a composed case study (`body: sections` in its frontmatter) builds its
body from. They started as Yettel's own and moved here when Storytel needed the
same devices (CLAUDE.md §8: a device used by two cases moves to the shared
set). A case's one-off parts stay in its own `components/` folder.

| Part                    | What it is                                                     |
| ----------------------- | -------------------------------------------------------------- |
| [CaseBody](CaseBody/)   | The frame: the case's colours and the `case` container         |
| [CasePart](CasePart/)   | One section: label, note, hairline, the case's section space   |
| [CaseCopy](CaseCopy/)   | The running words: statement, paragraph, bridge, note, caption |
| [CasePoint](CasePoint/) | One row of the closing: a muted label left, what it says right |
| [ChipList](ChipList/)   | A short list of qualities as small chips                       |
| [Timeline](Timeline/)   | Two ends of a span with the case's mark at each                |
| [Recap](Recap/)         | Where the work went, step by step, the last step dashed        |

Their dials are the `case.*` tokens in `tokens/semantic/components.json`. The
widths they change at are container queries on `case`: 42rem (a window of about
720px), 56rem (about 960px) and 59.6rem (about 1024px), as the case designs
measure them.

## Do and don't

- Do compose a case's body from these and its own parts, inside one `CaseBody`.
- Do keep the words in the MDX, on the line that opens each component: on a
  line of their own MDX wraps them in a paragraph.
- Don't use them outside a case study: the site's own sections are in
  `src/components/sections/`.
