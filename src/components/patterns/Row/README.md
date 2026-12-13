# Row

The same thing a `Card` shows, as a line in a list.

It takes the same `CardData`, so any collection can be shown as cards or as
rows without new code (CLAUDE.md §7.3).

## Props

| Prop   | Type                  | Default |
| ------ | --------------------- | ------- |
| `data` | `CardData`            | —       |
| `as`   | `h2` `h3` `h4` `span` | `h3`    |

## Anatomy

Number, title and line, years, arrow. No picture. The number comes from
`index`, which comes from the entry's `order` — never typed by hand (§8).

## States

| State      | What happens                                                                                                                                                     |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| hover      | the number fades out as the square comes up in its place, filled — Signal, or the case study's colours (`Square state="reveal"`); the arrow moves `motion.nudge` |
| focus      | the same, plus the focus ring                                                                                                                                    |
| no `href`  | plain: no arrow, and nothing answers a pointer                                                                                                                   |
| no `index` | the column stays, empty, so a half-numbered list lines up                                                                                                        |
| phone      | the arrow goes; the row is a tap target in its own right                                                                                                         |

Neither the number nor the square is ever added or removed — they trade
opacity — so nothing in the row moves.

## Why it brings its own container

A row asks about its own width to drop the arrow, and an element cannot
container-query itself. So it renders a host that is the container, rather than
trusting every list around it to remember.

## Accessibility

- The index is `aria-hidden`: it is a visual ordinal, and the list already
  says what order it is in.
- The arrow is `aria-hidden` too; the link's words say where it goes.

## Do and don't

- **Do** put rows in an `<ol>` when the number means something.
- **Don't** nest a link inside one. The row is already the link.
