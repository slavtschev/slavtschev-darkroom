/**
 * Entries in, CardData out (CLAUDE.md §7.3).
 *
 * This is the only place that knows a case study has `years` and a piece has a
 * `client`. Past it, a card and a row see the same four or five fields
 * whatever they came from — which is why there is one Card and one Row rather
 * than one of each per collection.
 *
 * These functions decide *what is shown*, never how. No colour, no size, no
 * layout crosses this line (§3.1).
 */
import { getEntry } from 'astro:content';
import type { CardData } from '~/lib/card';
import { readingTime, type CaseStudy, type Note, type Piece } from '~/lib/content';

/* The routes an entry lives at. One place, so a rename is one edit. */
export const href = {
  caseStudy: (slug: string) => `/work/${slug}`,
  note: (slug: string) => `/notes/${slug}`,
  piece: (slug: string) => `/pieces/${slug}`,
} as const;

/**
 * A case study.
 *
 * `index` is its place in the ordered list, passed in rather than looked up:
 * the caller already has the list, and an adapter that reads the collection
 * again per card would read it once per card.
 */
export function caseStudyToCard(
  entry: CaseStudy,
  options: { index?: number; theme?: 'light' | 'dark' } = {},
): CardData {
  const { colours, cover } = entry.data;

  return {
    title: entry.data.title,
    line: entry.data.line,
    meta: [entry.data.years],
    href: href.caseStudy(entry.data.slug),
    media: {
      poster: cover.poster,
      clip: cover.clip,
      alt: cover.alt,
      backdrop: cover.backdrop,
    },
    /*
     * The edge has to hold against the page it is drawn on, so the mark takes
     * the light or dark edge the entry carries. Both are content — they belong
     * to the client, not to the site (§6.2).
     */
    accent: {
      fill: colours.fill,
      edge: options.theme === 'dark' ? colours.edgeOnDark : colours.edgeOnLight,
    },
    index: options.index,
  };
}

/** A note, as a card: title, line, and how long it takes to read. */
export function noteToCard(entry: Note, body: string): CardData {
  return {
    title: entry.data.title,
    line: entry.data.line,
    meta: [`${readingTime(body)} min`],
    href: href.note(entry.data.slug),
  };
}

/** A note, as a row in a list: the date rather than the reading time. */
export function noteToRow(entry: Note, index?: number): CardData {
  return {
    title: entry.data.title,
    line: entry.data.line,
    meta: [String(entry.data.date.getFullYear())],
    href: href.note(entry.data.slug),
    index,
  };
}

/**
 * A piece.
 *
 * §7.3 says a piece card shows client, type and year — so the client *is* the
 * title here, and the name of the piece is not shown at all. That is the
 * adapter's call to make, not the card's.
 */
export async function pieceToCard(entry: Piece): Promise<CardData> {
  const type = await getEntry(entry.data.type);
  const [first] = entry.data.slides;

  return {
    title: entry.data.client,
    meta: [type?.data.name, entry.data.year].filter((value): value is string => Boolean(value)),
    href: href.piece(entry.data.slug),
    media: first
      ? { poster: first.media, clip: first.clip, alt: first.alt, ratio: first.ratio }
      : undefined,
  };
}

export function piecesToCards(entries: readonly Piece[]): Promise<CardData[]> {
  return Promise.all(entries.map((entry) => pieceToCard(entry)));
}

/**
 * Anything, as the compact card at the end of a case study or a note.
 *
 * It is deliberately the same shape for both: "related work" is one list, and
 * what the reader wants is the next thing to read, not its provenance.
 */
export function toCompactCard(entry: CaseStudy | Note): CardData {
  const isCase = 'years' in entry.data;

  return {
    title: entry.data.title,
    line: entry.data.line,
    href: isCase ? href.caseStudy(entry.data.slug) : href.note(entry.data.slug),
    media:
      isCase && 'cover' in entry.data
        ? { poster: entry.data.cover.poster, alt: entry.data.cover.alt }
        : undefined,
  };
}
