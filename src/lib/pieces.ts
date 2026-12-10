/**
 * The pieces board, and the filters over it.
 *
 * Every filter is a page that exists, so the counts and the links are built
 * in one place and used by all of them (CLAUDE.md §3.5).
 */
import { getEntry } from 'astro:content';
import { getPieceTypes, getPieces, type Piece, type PieceType } from '~/lib/content';
import { piecesToCards } from '~/lib/adapters';
import type { Filter } from '~/components/sections/Filters/Filters.astro';

export const BOARD_ROOT = '/pieces';
export const typeHref = (slug: string) => `${BOARD_ROOT}/type/${slug}`;

export type Board = {
  pieces: Piece[];
  filters: Filter[];
  /** The chosen type, or undefined for all of them. */
  type?: PieceType | undefined;
  count: number;
};

/**
 * @param typeId  the chosen type's id, or undefined for every piece.
 *
 * A type with nothing in it is left out of the bar: a filter that can only
 * ever empty the board is a dead end, not a choice.
 */
export async function board(typeId?: string): Promise<Board> {
  const all = await getPieces();
  const types = await getPieceTypes();

  const countFor = (id: string) => all.filter((piece) => piece.data.type.id === id).length;

  const pieces = typeId ? all.filter((piece) => piece.data.type.id === typeId) : all;

  const filters: Filter[] = [
    {
      label: 'All',
      href: BOARD_ROOT,
      count: all.length,
      selected: typeId === undefined,
    },
    ...types
      .filter((type) => countFor(type.id) > 0)
      .map((type) => ({
        label: type.data.name,
        href: typeHref(type.id),
        count: countFor(type.id),
        selected: type.id === typeId,
      })),
  ];

  const type = typeId ? await getEntry('pieceTypes', typeId) : undefined;

  return { pieces, filters, type, count: pieces.length };
}

export async function boardCards(pieces: readonly Piece[]) {
  return piecesToCards(pieces);
}

/** "6 pieces", "1 piece" — said the same way wherever it is said. */
export function pieceCount(n: number): string {
  return `${n} ${n === 1 ? 'piece' : 'pieces'}`;
}
