# Д Slavtschev — portfolio

Astro 7, static, plain CSS, no CMS. **`CLAUDE.md` is the source of truth** for how
this site is built; read it before changing anything.

## Requirements

**Node 26.15.0** (`.nvmrc`). Astro 7 needs at least 22.23.4 and will refuse to start
on anything older.

This machine has 22.17.0 and no version manager, so install one. `fnm` reads
`.nvmrc`, so it picks the right version on its own:

```bash
brew install fnm
```

Then add it to `~/.zshrc` and open a new terminal:

```bash
echo 'eval "$(fnm env --use-on-cd --shell zsh)"' >> ~/.zshrc
```

In the project folder, `fnm use --install-if-missing` installs and selects 26.15.0;
after that, entering the folder switches to it automatically.

## Getting started

```bash
npm install
npm run dev
```

Then `/` and `/system`.

## Scripts

| Script                 | What it does                                                    |
| ---------------------- | --------------------------------------------------------------- |
| `npm run dev`          | Build tokens, then the dev server                               |
| `npm run build`        | Build tokens, then a static site into `dist/`                   |
| `npm run tokens`       | Build `tokens.css`, `tokens.ts` and the manifest                |
| `npm run check`        | Types, tokens, CSS, JS and formatting                           |
| `npm run check:tokens` | Fail on a primitive read from `src/`, or an undeclared property |
| `npm test`             | Playwright: interaction and visual                              |
| `npm run format`       | Prettier, writing                                               |

`npm run check` is what has to pass.

## Where things are

| Path                | What                                                             |
| ------------------- | ---------------------------------------------------------------- |
| `CLAUDE.md`         | How the site is built. The brief.                                |
| `tokens/`           | Every design value. See `tokens/README.md`.                      |
| `docs/system/`      | Principles, motion, writing, and the decision log.               |
| `src/components/`   | Site components by layer; `system/` holds `/system`'s own parts. |
| `reference/canvas/` | The exported design canvas. Read-only, never built.              |
| `tests/`            | Playwright: `interaction/` and `visual/`.                        |

Generated and gitignored: `src/styles/tokens.css`, `src/lib/tokens.ts`,
`src/lib/token-manifest.json`. Edit the JSON under `tokens/` instead.

## State

Phases 0 and 1 of CLAUDE.md §11 are done: scaffold, tooling, the full token system,
dark mode, the direction mechanism, enforcement, and `/system`.

Phase 2 is next — layouts and chrome. `docs/system/decisions.md` lists what is still
open, including the domain and the Satoshi licence.
