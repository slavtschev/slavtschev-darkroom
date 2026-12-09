/**
 * Reading the collections: what is published, in what order, and what follows
 * what.
 *
 * Every rule here is one of the canvas's own content rules, and each exists so
 * that nothing is typed twice:
 *
 *   · Numbers are positions. 01, 02 come from `order`.
 *   · Next is the following case study; the last wraps to the first.
 *   · A draft shows in preview, never on the site.
 *
 * A page asks for a list and gets the right one. It never filters drafts
 * itself, because the one page that forgets is the one that leaks.
 */
import { getCollection, getEntries, type CollectionEntry } from 'astro:content';

export type CaseStudy = CollectionEntry<'caseStudies'>;
export type Note = CollectionEntry<'notes'>;
export type Piece = CollectionEntry<'pieces'>;
export type Role = CollectionEntry<'roles'>;
export type Tool = CollectionEntry<'tools'>;
export type Photograph = CollectionEntry<'photographs'>;
export type PieceType = CollectionEntry<'pieceTypes'>;

/**
 * Drafts are built when PREVIEW=true and never otherwise (§4).
 *
 * Read once, at module scope: it is a build-time switch, and a page that could
 * see a different answer than its neighbour would be worse than no switch.
 */
export const SHOWS_DRAFTS = import.meta.env['PREVIEW'] === 'true';

type Stateful = { data: { status: 'draft' | 'live' } };

function published<T extends Stateful>(entries: T[]): T[] {
  return SHOWS_DRAFTS ? entries : entries.filter((entry) => entry.data.status === 'live');
}

type Ordered = { data: { order: number } };

function byOrder<T extends Ordered>(entries: T[]): T[] {
  return [...entries].sort((a, b) => a.data.order - b.data.order);
}

/* ── the lists ───────────────────────────────────────────────────────── */

export async function getCaseStudies(): Promise<CaseStudy[]> {
  return byOrder(published(await getCollection('caseStudies')));
}

/** Newest first: a note is a dated thing, and the last one written leads. */
export async function getNotes(): Promise<Note[]> {
  const notes = published(await getCollection('notes'));
  return [...notes].sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getPieces(): Promise<Piece[]> {
  return byOrder(published(await getCollection('pieces')));
}

export async function getRoles(): Promise<Role[]> {
  return byOrder(published(await getCollection('roles')));
}

export async function getTools(): Promise<Tool[]> {
  return byOrder(published(await getCollection('tools')));
}

export async function getPhotographs(): Promise<Photograph[]> {
  return byOrder(published(await getCollection('photographs')));
}

export async function getPieceTypes(): Promise<PieceType[]> {
  return byOrder(await getCollection('pieceTypes'));
}

/* ── what follows what ───────────────────────────────────────────────── */

/**
 * The case study after this one, wrapping from the last back to the first.
 *
 * Nobody types this (canvas content rule 02). Reorder the list and every Next
 * follows, which is the whole reason `order` exists.
 */
export async function nextCaseStudy(current: CaseStudy): Promise<CaseStudy | undefined> {
  const all = await getCaseStudies();
  if (all.length < 2) return undefined;

  const here = all.findIndex((entry) => entry.data.slug === current.data.slug);
  if (here === -1) return undefined;

  return all[(here + 1) % all.length];
}

/** Where an entry sits in its own list, 1-based. The number on a row. */
export async function positionOf(current: CaseStudy): Promise<number | undefined> {
  const all = await getCaseStudies();
  const here = all.findIndex((entry) => entry.data.slug === current.data.slug);
  return here === -1 ? undefined : here + 1;
}

/* ── following a reference ───────────────────────────────────────────── */

/** The collections anything points at. */
type Referenced = 'caseStudies' | 'notes' | 'pieces' | 'tools';

/**
 * Resolve a reference, and drop it if what it points at is not published.
 *
 * A live case study may well list a draft piece — that is how work in progress
 * is written down. What it must not do is link to a page that will 404.
 */
export async function resolve<C extends Referenced>(
  refs: { collection: C; id: string }[],
): Promise<CollectionEntry<C>[]> {
  const entries = (await getEntries(refs)) as (CollectionEntry<C> | undefined)[];
  return entries.filter(
    (entry): entry is CollectionEntry<C> =>
      entry !== undefined && (SHOWS_DRAFTS || entry.data.status === 'live'),
  );
}

/* ── reading a note's body ───────────────────────────────────────────── */

/** Words a minute. The usual figure for considered prose, not for skimming. */
const READING_PACE = 200;

export type Heading = { depth: number; text: string; slug: string };

/**
 * Reading time and the contents list, both read off the body (§8).
 *
 * Astro renders a note's headings for us, so the contents cannot drift from
 * what the page actually says — which is the point of not typing it.
 */
export function readingTime(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / READING_PACE));
}

/** Only the second level: a contents list of every heading is not a list. */
export function contentsFrom(headings: readonly Heading[]): Heading[] {
  return headings.filter((heading) => heading.depth === 2);
}
