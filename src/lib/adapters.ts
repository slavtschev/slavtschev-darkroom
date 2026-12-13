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
export function caseStudyToCard(entry: CaseStudy, options: { index?: number } = {}): CardData {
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
     * Both edges travel on, and CSS picks: the theme can change after the page
     * has loaded, so an edge chosen here would be the wrong one as soon as the
     * visitor switched (§6.3).
     */
    accent: colours,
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
 * §7.3 says a piece card shows client, type and year. The canvas's board
 * sets those three as one Label row over the piece's own name and line, and
 * counts its views at the far end — so that is what the adapter hands over.
 */
export async function pieceToCard(entry: Piece): Promise<CardData> {
  const type = await getEntry(entry.data.type);
  const { slides } = entry.data;
  const [first] = slides;

  return {
    title: entry.data.title,
    line: entry.data.line,
    meta: [entry.data.client, type?.data.name, entry.data.year].filter((value): value is string =>
      Boolean(value),
    ),
    href: href.piece(entry.data.slug),
    /* A piece opens in the viewer, over the board; the card says so on hover. */
    action: 'Open',
    tally: slides.length > 1 ? `${slides.length} views` : undefined,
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
