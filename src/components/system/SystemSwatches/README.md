# SystemSwatches

Every colour token of one tier, shown in both themes at once.

## Props

| Prop   | Type                                       | Required | Notes              |
| ------ | ------------------------------------------ | -------- | ------------------ |
| `tier` | `'semantic' \| 'primitive' \| 'component'` | yes      | Which tier to list |

## How the two themes work

Each swatch is two halves inside one hairline box. The left half carries
`data-theme="light"`, the right `data-theme="dark"`, and both read the _same_ token.

That works because the build writes both theme blocks as attribute selectors rather
than only redefining `:root`. Nesting the attribute re-declares the semantic colours
for that subtree alone, in either direction. It is the reason this page needs no
script and no second URL — and it is a standing test that the theme attribute
composes. `tests/interaction/system.spec.ts` asserts the same thing directly.

## States

A token with no dark override shows its one value and no `dark …` figure, and its two
halves are identical. That is correct: primitives have no mode.

## Do / don't

- **Do** add the description in the token's own JSON. It is what prints here.
- **Don't** hard-code a hex anywhere in this component. The swatch reads `var(--name)`.
