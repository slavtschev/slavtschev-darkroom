# SystemType

The type scale, each named style set in itself, with its own figures beside it.

## Props

None. It reads the manifest.

## Why there is a specimen

A table of numbers cannot tell you whether Statement at 40px still reads as a
statement. The specimen is the point; the figures are the reference. Both come from
the same tokens, so they cannot disagree.

The specimen strings live in this file. They are examples, not content — real copy
never comes from a component.

## Adding a style

Add it to `tokens/semantic/type.json` as a `typography` token, then add its name to
`ORDER` and a line to `SPECIMEN` here. The figures appear on their own.

## Do / don't

- **Do** keep the specimens short enough to show the style rather than fill the page.
- **Don't** hand-write a `clamp()` here or anywhere. Sizes come from `fluid` tokens.
