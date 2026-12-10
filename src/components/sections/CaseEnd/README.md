# CaseEnd

What closes a case study: the lesson, the other cases' lessons, and the next
one.

Each case states one closing line. Showing all of them together, with this
one in ink, is what makes the set read as a body of work rather than three
separate pages.

## Props

| Prop    | Type          | Default |
| ------- | ------------- | ------- |
| `entry` | `CaseStudy`   | —       |
| `cases` | `CaseStudy[]` | —       |

The next case comes from `order`, and the last wraps to the first (§8).

## States

| State         | What it looks like                                     |
| ------------- | ------------------------------------------------------ |
| current case  | in ink; its number is replaced by its own brand square |
| other cases   | muted, numbered                                        |
| only one case | the lessons list alone, with no Next                   |

## Accessibility

- The Next row is the same `Row` as everywhere else, so its arrow and its
  focus behave the way they do on every other list.

## Do and don't

- **Don't** write a different closing line here. The lesson is in the entry,
  where the rest of the case's facts are.
