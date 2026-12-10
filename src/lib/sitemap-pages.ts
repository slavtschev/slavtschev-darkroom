/**
 * Every page on the site, as one list.
 *
 * The 404 shows it, so someone who landed nowhere can see everywhere. It is
 * built from the collections rather than typed, which is the only way it stays
 * true (CLAUDE.md §8) — and the reason the 404 is worth having at all.
 */
import { getCaseStudies, getNotes, getPieces, getPieceTypes } from '~/lib/content';
import { getSettings } from '~/lib/settings';
import { href } from '~/lib/adapters';
import { typeHref } from '~/lib/pieces';
import type { CardData } from '~/lib/card';

export async function everyPage(): Promise<CardData[]> {
  const settings = await getSettings();
  const [cases, notes, pieces, types] = await Promise.all([
    getCaseStudies(),
    getNotes(),
    getPieces(),
    getPieceTypes(),
  ]);

  const used = new Set(pieces.map((piece) => piece.data.type.id));

  const fixed: CardData[] = settings.nav.map((item) => ({
    title: item.label,
    href: item.route,
    meta: ['Page'],
  }));

  return [
    ...fixed,
    { title: 'Notes', href: '/notes', meta: ['Page'] },
    ...cases.map((entry) => ({
      title: entry.data.title,
      line: entry.data.line,
      href: href.caseStudy(entry.data.slug),
      meta: ['Case study'],
    })),
    ...notes.map((entry) => ({
      title: entry.data.title,
      line: entry.data.line,
      href: href.note(entry.data.slug),
      meta: ['Note'],
    })),
    ...types
      .filter((type) => used.has(type.id))
      .map((type) => ({
        title: type.data.name,
        href: typeHref(type.id),
        meta: ['Pieces'],
      })),
    ...pieces.map((entry) => ({
      title: entry.data.title,
      line: entry.data.line,
      href: href.piece(entry.data.slug),
      meta: ['Piece'],
    })),
  ];
}
