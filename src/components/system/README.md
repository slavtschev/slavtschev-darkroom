# /system components

The parts `/system` is built from. These are **not** site components: they do not
appear in the layer table in CLAUDE.md §7.1, nothing outside `src/pages/system/`
imports them, and they are deliberately independent of the components they display —
`/system` has to keep working while the components it shows are being changed.

They exist because §3.3 forbids `<style>` in `src/pages/`. A catalogue that needs CSS
is a component, even when it is scaffolding.

| Component        | Shows                                         |
| ---------------- | --------------------------------------------- |
| `SystemIntro`    | The page head and the token counts            |
| `SystemSection`  | A labelled section with a note and a hairline |
| `SystemSwatches` | Colour, in both themes at once                |
| `SystemType`     | The type scale, each style set in itself      |
| `SystemSpace`    | Spacing roles, drawn at real width            |
| `SystemGrid`     | The real grid and the column spans            |
| `SystemBorder`   | Hairlines, radius and the focus ring          |
| `SystemMotion`   | The five motions, playable                    |
| `SystemList`     | A plain list of lines                         |
| `TokenTable`     | Every token, from the manifest                |

Everything they render comes from `src/lib/token-manifest.json`, which the token
build writes. That is the point: the style guide cannot describe a system the site
does not have, and a token added to the JSON appears here without anyone editing a
component.
