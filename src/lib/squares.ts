/**
 * Three squares, and what their overlaps make.
 *
 * Design, Systems and Technology sit on a stage and can be moved over one
 * another. Where two overlap, the ground is raised and that pair's phrase
 * appears; where all three overlap, it turns Signal and the statement beside
 * it is true.
 *
 * The maths lives here, away from the DOM, for the same reason the stroke
 * maths does: the page renders the resting arrangement at build time with no
 * script, and the island moves the same squares with the same functions.
 *
 * Everything is in units of a square's side, so a resize changes nothing: the
 * stage is `U` by `V` units and a square is 1 by 1. Positions become
 * percentages of the stage, which is why the stage must keep the aspect ratio
 * `U / V` — at that ratio, and only at it, a square is square.
 */

export type Rect = { x: number; y: number; w: number; h: number };
export type Spot = { x: number; y: number };

/** Which square is which. The order is the order they are drawn in. */
export const NAMES = ['Design', 'Systems', 'Technology'] as const;
export type Which = 0 | 1 | 2;

/** The three pairs, and the key each one's phrase is filed under. */
export const PAIRS = [
  { of: [0, 1] as const, key: 'designSystems' },
  { of: [1, 2] as const, key: 'systemsTechnology' },
  { of: [0, 2] as const, key: 'designTechnology' },
] as const;

/** A square settles on a grid of a thirtieth of its side. */
export const STEP = 1 / 30;

/** The stage, in units of a square's side. Wider than tall, so there is room to part them. */
export const U = 3;
export const V = 1.55;
/** On a phone the stage is taller instead, so a square can be pulled clear downwards. */
export const PHONE_V = 2.1;

const round = (n: number): number => Math.round(n * 1e4) / 1e4;

/**
 * Where the squares start: all three overlapping, centred.
 *
 * Technology's width is cut into the overlap with Design, the middle, and the
 * overlap with Systems — 9, 12 and 9 thirtieths — so the middle is wide
 * enough to hold its two lines.
 */
export function atRest(v: number = V): Spot[] {
  const side = 9 * STEP;
  const x = round((U - 1 - 2 * side) / 2);
  const y = round(v === V ? 3 * STEP : STEP);
  return [
    { x, y },
    { x: round(x + 2 * side), y },
    { x: round(x + side), y: round(y + 10 * STEP) },
  ];
}

/** A square's box, from where its top left corner sits. */
export const boxOf = (spot: Spot): Rect => ({ x: spot.x, y: spot.y, w: 1, h: 1 });

/** What two boxes share, or nothing. */
export function meet(a: Rect, b: Rect): Rect | null {
  const x = Math.max(a.x, b.x);
  const y = Math.max(a.y, b.y);
  const r = Math.min(a.x + a.w, b.x + b.w);
  const t = Math.min(a.y + a.h, b.y + b.h);
  /* Touching edges are not an overlap: there is nothing between them to fill. */
  if (r - x <= 1e-6 || t - y <= 1e-6) return null;
  return { x: round(x), y: round(y), w: round(r - x), h: round(t - y) };
}

export type Arrangement = {
  /** Each pair's overlap, in the order of PAIRS; null where that pair is apart. */
  pairs: (Rect | null)[];
  /** Where all three meet, or null. */
  all: Rect | null;
  /** How many pairs are overlapping at all. */
  crossing: number;
};

/** What the squares make, as they stand. */
export function arrange(spots: readonly Spot[]): Arrangement {
  const boxes = spots.map(boxOf);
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
  if (!words.includes('{missing}')) return words;
  const crossing = made.pairs.findIndex(Boolean);
  const pair = PAIRS[crossing];
  if (!pair) return words.replace('{missing}', '');
  const third = ([0, 1, 2] as Which[]).find((which) => !pair.of.includes(which as never));
  return words.replace('{missing}', NAMES[third ?? 0].toLowerCase());
}

/** Which of the four lines describes this arrangement. */
export function stateOf({ all, crossing }: Arrangement): 'all' | 'twoPairs' | 'onePair' | 'none' {
  if (all) return 'all';
  if (crossing >= 2) return 'twoPairs';
  if (crossing === 1) return 'onePair';
  return 'none';
}

/** A rect as percentages of the stage, ready for `style`. */
export function onStage(rect: Rect, v: number = V): Record<string, string> {
  return {
    left: `${round((rect.x / U) * 100)}%`,
    top: `${round((rect.y / v) * 100)}%`,
    width: `${round((rect.w / U) * 100)}%`,
    height: `${round((rect.h / v) * 100)}%`,
  };
}

/** The same, as a style string — what an Astro template wants. */
export const styleOf = (rect: Rect, v: number = V): string =>
  Object.entries(onStage(rect, v))
    .map(([k, value]) => `${k}: ${value}`)
    .join('; ');

/** Keep a square on the stage. */
export function hold(spot: Spot, v: number = V): Spot {
  return {
    x: Math.max(0, Math.min(U - 1, spot.x)),
    y: Math.max(0, Math.min(v - 1, spot.y)),
  };
}

/** The nearest step of a thirtieth of a side, still on the stage. */
export function settle(spot: Spot, v: number = V): Spot {
  const snap = (value: number, most: number): number =>
    Math.max(0, Math.min(Math.floor(most * 30 + 1e-6) / 30, Math.round(value * 30) / 30));
  return { x: snap(spot.x, U - 1), y: snap(spot.y, v - 1) };
}

/**
 * What is left of a pair's overlap once the three-way middle is taken out of
 * it: up to four bands around the middle.
 *
 * A pair's phrase goes in the largest of these that will hold it, so it is
 * never written over the Signal middle, which has a phrase of its own.
 */
export function bands(pair: Rect, middle: Rect | null): Rect[] {
  if (!middle) return [pair];
  const out: Rect[] = [];
  const push = (r: Rect): void => {
    if (r.w > 1e-6 && r.h > 1e-6) out.push(r);
  };

  push({ x: pair.x, y: pair.y, w: round(middle.x - pair.x), h: pair.h });
  push({
    x: round(middle.x + middle.w),
    y: pair.y,
    w: round(pair.x + pair.w - (middle.x + middle.w)),
    h: pair.h,
  });
  push({ x: pair.x, y: pair.y, w: pair.w, h: round(middle.y - pair.y) });
  push({
    x: pair.x,
    y: round(middle.y + middle.h),
    w: pair.w,
    h: round(pair.y + pair.h - (middle.y + middle.h)),
  });

  return out.sort((a, b) => b.w * b.h - a.w * a.h);
}
