# Content

Every word, file and order on the site. Nothing here knows how it looks
(CLAUDE.md §3.1) — the one exception is a case study's brand colours, which
are the client's, not the site's.

The schemas in [`src/content.config.ts`](../content.config.ts) are the
specification, and they are written to be read: a field that is easy to get
wrong fails the build with a sentence saying what it wants.

## What is where

| Folder            | What it is                                      | Shown on                        |
| ----------------- | ----------------------------------------------- | ------------------------------- |
| `settings.json`   | Read by every page: name, nav, address, links   | Header, Footer, every `<head>`  |
| `pages/`          | One file per page that has words of its own     | Home, Info, 404                 |
| `caseStudies/`    | A folder each: frontmatter, body, media         | Home, `/work/[slug]`, Next, 404 |
| `notes/`          | One `.mdx` each                                 | Home, `/notes`, `/notes/[slug]` |
| `pieces/`         | One `.json` each, media in `pieces/media/`      | `/pieces`, the viewer           |
| `roles/`          | One `.json` each                                | Info                            |
| `tools/`          | One `.json` each                                | Info                            |
| `photographs/`    | One `.json` each, media in `photographs/media/` | Info                            |
| `pieceTypes.json` | The filter names                                | `/pieces`                       |

## Rules that are not typed

Four things are read off what is already there, so they cannot drift:

- **Numbers are positions.** `01`, `02` come from `order`. Reorder the list and
  every number follows.
- **Next is the following case study**, and the last wraps to the first.
- **Reading time and the contents list** come from a note's body.
- **The 404 lists every page**, from the collections.

## Status and placeholder

Every entry carries both, and they mean different things:

- `status: 'draft' | 'live'` — a draft is built only with `PREVIEW=true`
  (`npm run preview:drafts`). It never gets a production route, a sitemap entry
  or a link.
- `placeholder: true | false` — the words are stand-ins. Brackets mark them:
  `[One line about it.]`. **A bracket on the live site is a bug.**

`npm run report:placeholders` lists everything still unfinished, and separately
flags brackets in a `live` entry that does _not_ admit to being a placeholder —
the dangerous case. A production build (`VERCEL_ENV=production`) runs that
check and fails on either.

## Adding something

**A case study.** Make `caseStudies/<slug>/index.mdx`, fill in the frontmatter,
set `order`, write the body free-form. Case-only components go in
`./components/`, media in `./media/`. Keep it `status: draft` until it is final.

**A note.** One `.mdx` in `notes/`. Shared components only — no note brings its
own.

**A piece.** One `.json` in `pieces/`, slides pointing at `./media/`. `type`
must name an entry in `pieceTypes.json`.

**A rename.** Put the old slug in `redirectsFrom` so the old address keeps
working. Never derive a slug from a title: titles get improved, URLs should not.

## The placeholder pictures

`npm run placeholders` writes grey fields at the ratios the real media will
have, so a half-written page has the proportions of the finished one. It only
writes files that are missing, so dropping a real picture in its place is safe;
`-- --force` rewrites them.
