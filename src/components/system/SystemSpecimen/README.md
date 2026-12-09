# SystemSpecimen

One component's entry on `/system`: name, one line, the path to its README, and
each variant and state rendered live under its own caption.

Part of the style guide, not of the site. See `src/components/system/README.md`.

## Props

| Prop   | Type     | Notes                       |
| ------ | -------- | --------------------------- |
| `name` | `string` | The component's name        |
| `line` | `string` | What it is for, in one line |
| `path` | `string` | Where its own README lives  |

Children are the cases — use `SystemCase` for each, so every one is captioned.

## Do

- Caption every case. A row of marks says nothing unless each is named.
- Show the empty state, not only the full one.
