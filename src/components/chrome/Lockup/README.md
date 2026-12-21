# Lockup

The name, drawn, in two scripts. Д stays; every Latin letter turns into its
Cyrillic one, a letter at a time from the left.

## Props

| Prop     | Type                                | Default             | Notes                                     |
| -------- | ----------------------------------- | ------------------- | ----------------------------------------- |
| `label`  | `string`                            | required            | The spoken name, for `aria-label`         |
| `cap`    | CSS length                          | `var(--lockup-cap)` | Cap height — the one size the mark has    |
| `hold`   | `boolean`                           | `true`              | Keep the Latin width while Cyrillic shows |
| `script` | `'latin' \| 'cyrillic' \| 'switch'` | `'switch'`          | Fix it, or let an ancestor drive it       |

## How the switch works

There is **no JavaScript here.** The whole animation is driven by one number,
`--lockup-on`: `0` is Latin, `1` is Cyrillic. Every letter's opacity and
position is `calc()`ed from it, so whoever owns the state sets one property:

```css
.home:hover,
.home:focus-visible {
  --lockup-on: 1;
}
```

The canvas does this from a component's state. Deriving it instead means the
name switches for a reader with no script at all, which is the rule (§3.5).

It turns slowly, and only on purpose:

| Token            | Value | What it is for                                                 |
| ---------------- | ----- | -------------------------------------------------------------- |
| `lockup.wait`    | 120ms | The pointer has to stay. One passing by changes nothing        |
| `lockup.turn`    | 520ms | One letter becoming the other                                  |
| `lockup.stagger` | 45ms  | Between letters, left to right; about 0.95s for the whole name |

`hold` matters for a pointer: the Cyrillic name is shorter, so without it the
box would narrow out from under a cursor resting at the end of the word.

## The path data

`paths.ts` is **generated from `reference/canvas/Lockup.dc.html`** — Д, then
seven pairs of letters with the distance each travels and how much the
TSCH → Ч pair squeezes. None of it is a design decision, so none of it is a
token. Do not retype it by hand; re-extract it if the canvas changes.

## Accessibility

`role="img"` with the spoken name. The SVG is `aria-hidden`. Both scripts are
always in the DOM — one is simply transparent — so the accessible name never
changes mid-transition.

## Do

- Set the cap height from a token.
- Use `script="latin"` where there is nothing to drive the switch.

## Don't

- Animate it with a script. One custom property is the whole mechanism; the
  Header's script only decides when it may change.
