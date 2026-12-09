# Directions

A direction is one JSON file here. It overrides semantic or component tokens — never
primitives, and never a component's markup. The build compiles each file into a
`[data-direction="<name>"]` block in `tokens.css`; the default direction is `:root`.

To try one:

- In development, add `?direction=<name>` to any URL, `/system` included.
- In production, the direction comes from `settings.defaultDirection`.

If a direction needs something tokens cannot express, add a **named variant** to the
component and turn it on through the direction map in `src/lib/direction.ts`.
`[data-direction="x"] .card { … }` is not allowed, and a component is never forked
(CLAUDE.md §6.3).

`_example.json` is here to prove the mechanism, not as a candidate. Delete it once a
real direction exists.
