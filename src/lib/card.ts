/**
 * CardData — what any collection looks like once it is ready to be listed.
 *
 * This is the whole reason there is one Card and one Row rather than one of
 * each per collection (CLAUDE.md §7.3). An adapter turns a case study, a note
 * or a piece into this shape, and from here on nothing knows which it was.
 *
 * The adapters themselves are phase 4, when the collections exist. The shape
 * is here because Card and Row are built against it.
 */
import type { Accent } from '~/lib/accent';
import type { MediaSource } from '~/components/primitives/Media/Media.astro';

export type CardData = {
  title: string;
  /** One sentence about it. Twelve words at the outside.  */
  line?: string | undefined;
  /** Short facts: ['2024–now'], or ['Client', 'Type', 'Year']. */
  meta?: readonly string[];
  /** Absent means it is listed but has no page yet: not a link. */
  href?: string | undefined;
  media?: MediaSource | undefined;
  /** A case study's own colours, for the mark that answers a pointer. */
  accent?: Accent | undefined;
  /** Its place in the order, for a row's number. Comes from `order`, never typed. */
  index?: number | undefined;
  /**
   * What a click does, in a word: "Open". Shown in the facts' place while the
   * card is pointed at or focused, where a click is not a page but a viewer.
   */
  action?: string | undefined;
  /**
   * A count for the far end of a piece card's label row: "7 views". The
   * action takes its place while the card is pointed at.
   */
  tally?: string | undefined;
};

/** 01, 02 … — a row's number is always two digits. */
export function indexLabel(index: number): string {
  return String(index).padStart(2, '0');
}
