# Motion

CLAUDE.md §6.2 holds the token values; `/system` plays each one. This is how they are
meant to be used.

## The rules

1. **One gesture per section.** Point, pick, drag or switch — not two.
2. **Signal marks the one selected or active thing in view.** Never decoration.
3. **Reveal plays once per page view.** Not on every scroll back.
4. **Nothing loses meaning under reduced motion.** Islands show their end state.
5. **The cursor label appears only over something draggable.**
6. **Links are words with an arrow:** → internal, ↗ external, ↓ a file. No underlines,
   no buttons styled as boxes. The only `<button>`s are real actions.
7. **Focus is always visible:** 2px Signal, offset 4px, square corners.

## The five motions

| Token           | For                                                              |
| --------------- | ---------------------------------------------------------------- |
| `motion.quick`  | Hover, an arrow moving 3px, a colour change, the cursor label    |
| `motion.settle` | A dragged square settling onto its grid                          |
| `motion.swap`   | A phrase fading out and the next one in                          |
| `motion.page`   | Page content fading in once on arrival. The header does not move |
| `motion.rise`   | A `[data-rv]` block rising in once, on first view                |

`motion.stagger` (90ms) separates the members of a sequence; `motion.delay` (80ms)
comes before a rise begins.

## Reduced motion

Written once, in `src/styles/base.css`: every duration and delay becomes
`--motion-none`, and `animation-iteration-count` becomes 1.

Durations collapse to zero rather than animations being removed, so an island waiting
on `transitionend` still gets its event and still lands in its end state. An island
that would be left mid-way by a zero duration has a bug, not an exemption.

`tests/interaction/system.spec.ts` asserts the collapse under
`prefers-reduced-motion: reduce`. Every island added in phase 6 should extend that
test with its own end state.

## Reading timings from script

Islands import from `src/lib/tokens.ts`, which the token build generates alongside
`tokens.css`:

```ts
import { motion } from '~/lib/tokens';
// motion.settle.duration === 180
```

Never re-read a computed custom property, and never type a duration into a script.
Both let the stylesheet and the script drift apart; the import cannot.
