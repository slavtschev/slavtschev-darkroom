/**
 * Three squares, and what their overlaps make.
 *
 * Design, Systems and Technology sit on a stage and can be moved over one
 * another. Where two overlap, the ground is raised and that pair's phrase
 * appears; where all three overlap, it turns Signal and the statement beside
 * it is true. Ported from reference/canvas/ThreeSquares.dc.html.
 *
 * The maths lives here, away from the DOM. Where a square is, is kept in
 * sides of a square, so it survives a resize; what the squares make is worked
 * out in whole pixels, so an overlap's edge is always the square's own edge.
 */
import { three } from '~/lib/tokens';

/** Which square is which. The order is the order they are drawn in. */
export const NAMES = ['Design', 'Systems', 'Technology'] as const;

/** The three pairs, and the key each one's phrase is filed under. */
export const PAIRS = [
  { of: [0, 1] as const, key: 'designSystems' },
  { of: [1, 2] as const, key: 'systemsTechnology' },
  { of: [0, 2] as const, key: 'designTechnology' },
] as const;

/** A square settles on a grid of a thirtieth of its side. */
export const STEP = 1 / 30;

/** A square's top left corner, in sides. */
export type Spot = { x: number; y: number };

/** A box on the stage, in px, by its edges. */
export type Box = { x0: number; y0: number; x1: number; y1: number };

/** The stage at one size. */
export type Stage = {
  phone: boolean;
  /** In px. */
  width: number;
  height: number;
  /** A square's side, in px. */
  side: number;
  /** The stage in sides, across and down. */
  u: number;
  v: number;
  /** A phrase's type size and the room around it, in px. */
  type: number;
  inset: number;
};

const between = (least: number, value: number, most: number): number =>
  Math.max(least, Math.min(most, value));

/** The stage for the width it is given. */
export function stageFor(width: number, layout: 'wide' | 'row' | 'phone'): Stage {
  const phone = layout === 'phone';
  const share = width * (phone ? three.sidePhone : three.side);
  const side =
    layout === 'wide'
      ? Math.round(share)
      : Math.min(phone ? three.sideMostPhone : three.sideMost, Math.floor(share + 1e-3));
  const height = Math.round(side * (phone ? three.tallPhone : three.tall));
  return {
    phone,
    width,
    height,
    side,
    u: width / side,
    v: height / side,
    type: between(three.phrase.least, Math.round(side * three.phrase.share), three.phrase.most),
    inset: between(three.inset.least, Math.floor(side * three.inset.share), three.inset.most),
  };
}

/** Where the squares start: all three overlapping, in the middle of the stage. */
export function atRest({ phone, u }: Stage): Spot[] {
  const cut = phone ? three.cutPhone : three.cut;
  const y = phone ? three.openPhone : three.open;
  const x = Math.max(0, Math.round(((u - 1 - 2 * cut) / 2) * 30) / 30);
  return [
    { x, y },
    { x: x + 2 * cut, y },
    { x: x + cut, y: y + 1 / 3 },
  ];
}

/** Keep a square on the stage. */
export const hold = ({ x, y }: Spot, { u, v }: Stage): Spot => ({
  x: between(0, x, Math.max(0, u - 1)),
  y: between(0, y, Math.max(0, v - 1)),
});

/** The nearest step of a thirtieth of a side, still on the stage. */
export function settle({ x, y }: Spot, { u, v }: Stage): Spot {
  const snap = (value: number, most: number): number =>
    between(0, Math.round(value * 30) / 30, Math.floor(most * 30 + 1e-6) / 30);
  return { x: snap(x, u - 1), y: snap(y, v - 1) };
}

/** A square's box, in whole pixels. */
export function boxOf({ x, y }: Spot, { side }: Stage): Box {
  const x0 = Math.round(x * side);
  const y0 = Math.round(y * side);
  return { x0, y0, x1: x0 + side, y1: y0 + side };
}

const across = (box: Box): number => box.x1 - box.x0;
const down = (box: Box): number => box.y1 - box.y0;

/** What two boxes share, or nothing. A pixel is an edge touching, not an overlap. */
export function meet(a: Box, b: Box): Box | null {
  const box = {
    x0: Math.max(a.x0, b.x0),
    y0: Math.max(a.y0, b.y0),
    x1: Math.min(a.x1, b.x1),
    y1: Math.min(a.y1, b.y1),
  };
  return across(box) > 1 && down(box) > 1 ? box : null;
}

export type Arrangement = {
  /** Each pair's overlap, in the order of PAIRS; null where that pair is apart. */
  pairs: (Box | null)[];
  /** Where all three meet, or null. */
  all: Box | null;
  /** How many pairs are overlapping at all. */
  crossing: number;
};

/** What the squares make, as they stand. */
export function arrange(boxes: readonly Box[]): Arrangement {
  const pairs = PAIRS.map(({ of }) => meet(boxes[of[0]]!, boxes[of[1]]!));
  const first = pairs[0];
  const all = first ? meet(first, boxes[2]!) : null;
  return { pairs, all, crossing: pairs.filter(Boolean).length };
}

/**
 * A phrase in its two parts: what it is, then what that makes.
 *
 * §7.4: "they break after the comma". The break belongs to the phrase, not to
 * whoever types it — a newline in an entry would be layout living in content,
 * which §3.1 forbids — so it is worked out here, from the first comma. A
 * phrase with no comma is one part.
 */
export function partsOf(text: string): string[] {
  const at = text.indexOf(',');
  if (at < 0) return [text];
  return [text.slice(0, at + 1), text.slice(at + 1).trim()].filter(Boolean);
}

/** Which of the four lines describes this arrangement. */
export function stateOf({ all, crossing }: Arrangement): 'all' | 'twoPairs' | 'onePair' | 'none' {
  if (all) return 'all';
  if (crossing >= 2) return 'twoPairs';
  if (crossing === 1) return 'onePair';
  return 'none';
}

/**
 * The line for this arrangement, with `{missing}` filled in.
 *
 * With one pair crossing, the canvas names the square that would complete the
 * middle — "The middle needs technology too." — because that is the one
 * instruction the arrangement can actually give. The words stay in content;
 * only the name is worked out here, from the pair that is crossing.
 */
export function lineFor(made: Arrangement, states: Record<string, string>): string {
  const words = states[stateOf(made)] ?? '';
  const pair = PAIRS[made.pairs.findIndex(Boolean)];
  const missing = NAMES.find((_, which) => !pair?.of.includes(which as never));
  return words.replace('{missing}', pair ? (missing ?? '').toLowerCase() : '');
}

export type Side = 'whole' | 'top' | 'bottom' | 'left' | 'right';
export type Band = Box & { side: Side };

/**
 * Where a pair's phrase could go: what is left of the overlap once the middle,
 * which has a phrase of its own, is taken out of it.
 */
export function bands(pair: Box, middle: Box | null): Band[] {
  if (!middle) return [{ ...pair, side: 'whole' }];
  const out: Band[] = [
    { ...pair, side: 'top', y1: middle.y0 },
    { ...pair, side: 'bottom', y0: middle.y1 },
    { ...pair, side: 'left', x1: middle.x0 },
    { ...pair, side: 'right', x0: middle.x1 },
  ];
  return out.filter((band) => across(band) > 1 && down(band) > 1);
}

/** How many lines a text takes at a width, or Infinity when a word does not fit. */
export type Measure = (text: string, width: number) => number;

/** Where a phrase sits: its corner and the width it wraps in. */
export type Place = { x: number; y: number; w: number };

/** More lines than this in a sliver reads as a mistake. */
const MOST_LINES = 4;

/**
 * A phrase at the top left of its box, under any square's name in the way —
 * or not at all.
 */
export function placePhrase(
  text: string,
  box: Box,
  { type, inset }: Stage,
  names: readonly Box[],
  measure: Measure,
): Place | null {
  const w = across(box) - 2 * inset;
  const lines = partsOf(text).reduce((sum, part) => sum + measure(part, w - 1), 0);
  if (lines > MOST_LINES) return null;

  const tall = lines * type * three.phrase.leading;
  const x = box.x0 + inset;
  let y = box.y0 + inset;
  for (let tries = 0; tries < names.length; tries += 1) {
    const over = names.find((n) => n.x0 < x + w && n.x1 > x && n.y0 < y + tall && n.y1 > y);
    if (!over) break;
    y = over.y1 + three.nameClear;
  }
  return y + tall > box.y1 - inset + 1 ? null : { x, y, w };
}

/**
 * The largest band a pair's phrase fits — or the one it was in last, while
 * that is still a good share of the largest, so that it does not jump about
 * under a square being dragged.
 */
export function chooseBand(
  text: string,
  from: readonly Band[],
  last: Side | null,
  stage: Stage,
  names: readonly Box[],
  measure: Measure,
): { place: Place; side: Side } | null {
  const area = (band: Band): number => across(band) * down(band);
  const fits = from.flatMap((band) => {
    const place = placePhrase(text, band, stage, names, measure);
    return place ? [{ band, place }] : [];
  });
  if (fits.length === 0) return null;
  const best = fits.reduce((a, b) => (area(b.band) > area(a.band) ? b : a));
  const same = fits.find(({ band }) => band.side === last);
  const pick = same && area(same.band) >= 0.6 * area(best.band) ? same : best;
  return { place: pick.place, side: pick.band.side };
}
