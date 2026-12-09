# SystemIntro

The head of `/system`: what the page is, how many tokens there are, and how to
preview a direction.

## Props

None.

## The counts are real

They come from the manifest, so the page can never claim a system it does not have.

## Directions

The note names the first direction the build found. With none defined it says so and
tells you where to add one. `?direction=<name>` works in development only —
in production the direction comes from settings, so a link can never change how the
site looks for a visitor (`src/lib/direction.ts`).
