# RolesTabs

The roles, one open at a time — the Info page's working history.

## Purpose

`About.dc.html` makes this a vertical tablist: five rows on the left (7 of 12
parts), each a number, the role's name at Heading and its place on the right
— the chosen one in ink with the Signal square where its number was, the rest
muted — and, beside them on the right (5 of 12), one panel with that role's
place and years as a Label, its name at Statement, its words and its links.
Below a 45rem page the panel goes under the list and the place under the
name. The role being done now says so in its row ("Storytel, now"). Picking one is the page's one gesture here
(§10.1), and it is a real choice, not a hover effect.

## Props

| Prop    | Type              | Notes                                                 |
| ------- | ----------------- | ----------------------------------------------------- |
| `roles` | `readonly Role[]` | In `order`. Fewer than two and the island stands down |
| `id`    | `string`          | Ties each tab to its panel. Defaults to `roles`       |

## Links

A panel's links are the role's `caseStudies` first, each as "The <title> case
study →", then any `links` the entry carries.

## What the server renders

Everything: every row, then every role's words in order, read straight down.
That is the page with no script, and it is complete — nothing is behind a
control that may never arrive (§3.5, §7.4). The rows are list items, not
buttons, because without the script there is nothing for a button to do.

## What the island adds

- `role="tablist"` on the list, `role="tab"` on each row, `role="tabpanel"`
  on each panel, and the `aria-controls` / `aria-labelledby` pair between them.
- One tab stop. The chosen row has `tabindex="0"`, the rest `-1`, so Tab
  leaves the list instead of walking five rows of it.
- Arrow keys (either axis), Home and End, wrapping at both ends.
- Hiding every panel but the chosen one.

It opens on the role being done now — the one whose `years` reads `now`,
falling back to the last. Read from the entries, so adding a role does not
quietly change which one greets you.

## States

| State     | Row                                     | Panel     |
| --------- | --------------------------------------- | --------- |
| Resting   | Muted, its number showing               | Hidden    |
| Hover     | Ink                                     | —         |
| Chosen    | Ink, Signal square replacing the number | Shown     |
| Focus     | The 2px Signal outline, offset 4        | —         |
| No script | Muted, numbered, not focusable          | All shown |

## Motion

Choosing a role plays its words in: each line 8px up, `motion.settle`, 30ms
apart (`roles.step`), which is what the canvas does. The animation is
restarted on every choice, including choosing the same role again, so the
gesture always answers. Under `prefers-reduced-motion` nothing moves and the
panel simply appears.

## Accessibility

- A real tablist, with the roles and the keyboard the pattern expects.
- Each panel is focusable (`tabindex="0"`) so a keyboard reaching it can
  scroll it.
- The row keeps its number in the markup; the square that replaces it is
  decorative and `aria-hidden`.

## Do

- Keep the panel's own copy of the role's name and place. The row is the
  thing you pick; the panel is the thing you read, and the canvas repeats it.

## Don't

- Don't render the rows as buttons on the server. Without script they do
  nothing, and a control that does nothing is a lie about the page.
- Don't hide a panel in the markup. Hiding is the island's job, and only
  once it is running.
