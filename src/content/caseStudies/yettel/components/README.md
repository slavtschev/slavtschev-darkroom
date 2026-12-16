# Yettel's own parts

The sections only the Yettel case study uses, built from its approved handoff
(December 2026). The parts it shares with other cases are in
`src/components/case/`. Dials are the `yettel.*` tokens; timings the scripts
read are `yettel` in `src/lib/tokens.ts`. Media are in `../media/`.

| Part         | Section (`data-section`) | Island            | Keyboard               | Without script                          |
| ------------ | ------------------------ | ----------------- | ---------------------- | --------------------------------------- |
| `Hero`       | `hero`                   | `dm-yettel-board` | Tab to a square        | Every subject's sentence listed         |
| `Job`        | `job`                    | `dm-yettel-job`   | The four step buttons  | The first step, the one ad              |
| `Trade`      | `trade`                  | `dm-yettel-trade` | Formats, phones, Pause | The first format, placed by CSS         |
| `Tv`         | `tv`                     | `dm-yettel-tv`    | The four tiles         | All four panels, each with its name     |
| `Production` | `production`             | —                 | —                      | Static                                  |
| `Pair`       | —                        | —                 | —                      | Two paragraphs side by side, or stacked |

Every island reports what it shows in a `VisuallyHidden` live region, plays
nothing under reduced motion, and stays under 15 kB. The template stage only
plays while it is in view, and has Pause.

## Do and don't

- Do change a timing or a size in `tokens/semantic/components.json`, not here.
- Don't reuse one of these in another case: move it to `src/components/case/`
  first, with a README.
