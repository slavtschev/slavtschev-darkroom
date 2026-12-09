# SkipLink

The first thing in the tab order, and the only way past the header for someone
using a keyboard.

## Props

| Prop   | Type     | Default   | Notes                                        |
| ------ | -------- | --------- | -------------------------------------------- |
| `href` | `string` | `'#main'` | Every layout gives its main landmark that id |

## States

Invisible until focused, then it slides down from above. It is `position: fixed`
so nothing on the page moves when it appears.

## Do

- Keep it the first element in `<body>`.
- Keep `id="main"` on the main landmark of every layout.

## Don't

- Hide it with `display: none` — that would take it out of the tab order, which
  is the only thing it is for.
