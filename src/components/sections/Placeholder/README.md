# Placeholder

**Temporary.** A page that has its shell but not its content yet.

Phase 2 builds the chrome and the layouts, so every route has to render
something between the header and the footer. This says plainly what is missing
and which phase fills it, rather than pretending to be the page.

## Props

| Prop    | Type              | Notes                                      |
| ------- | ----------------- | ------------------------------------------ |
| `title` | `string`          | Set as Title                               |
| `line`  | `string`          | One muted line about what the page will be |
| `parts` | `string[]`        | The sections still to come                 |
| `back`  | `{ href, label }` | For a dead end, like the 404               |

## When this goes

Phase 5. Every use is replaced by the real sections, and this folder is deleted.
If it is still here after phase 5, that is a bug.
