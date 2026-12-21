/**
 * The hand and the system: a line as it is drawn, and the same line snapped
 * to a grid.
 *
 * This is the argument the Work hero makes, so the maths is here rather than
 * inside the island: the page renders an example of it at build time, with no
 * script at all, and the island draws the visitor's own line with exactly the
 * same functions. One behaviour, two callers.
 *
 * Everything here is pure, takes plain numbers and knows nothing about the
 * DOM. Points are `[x, y]` in whatever space the caller is working in — the
 * unit box of the static SVG, or pad pixels.
 */

export type Point = readonly [number, number];

/**
 * The pad's grid, in cells: twelve across, like the page, and seven down. The
 * island may take rows away, so that both sheets fit a short window; it never
 * adds any.
 */
export const COLUMNS = 12;
export const ROWS = 7;
/** Fewer than this and the example line has nowhere to go. */
export const ROWS_LEAST = 3;
/** One cell, in the units the static SVG is drawn in. */
export const CELL = 100;
/** How much a hand wavers, in those units: about a pixel and a half on screen. */
export const WAVER = CELL / 55;

/**
 * The example line, as fractions of the pad. It is the one thing here that is
 * a drawing rather than a rule: a line with a rise, a peak, a fall and a
 * recovery, so that snapping it has something to say.
 */
export const EXAMPLE: readonly Point[] = [
  [0.04, 0.66],
  [0.13, 0.52],
  [0.21, 0.6],
  [0.33, 0.26],
  [0.44, 0.12],
  [0.55, 0.3],
  [0.64, 0.74],
  [0.73, 0.88],
  [0.8, 0.78],
  [0.88, 0.5],
  [0.96, 0.3],
];

const round = (n: number): number => Math.round(n * 10) / 10;

/** Catmull-Rom: the curve that passes through its points rather than near them. */
function spline(a: number, b: number, c: number, d: number, t: number): number {
  return (
    0.5 *
    (2 * b +
      (c - a) * t +
      (2 * a - 5 * b + 4 * c - d) * t * t +
      (3 * b - a - 3 * c + d) * t * t * t)
  );
}

/**
 * A line through the given anchors, drawn as a hand would: curved between
 * them, and wavering along its length.
 *
 * The waver is three sine waves at different wavelengths, read off the
 * distance travelled rather than the index, so it does not bunch up where the
 * points are close together. `seed` moves the whole pattern along; `scale`
 * sets how large the waver is in the caller's units.
 */
export function handLine(anchors: readonly Point[], seed = 2.1, scale = 1): Point[] {
  const dense: Point[] = [];

  for (let i = 0; i < anchors.length - 1; i += 1) {
    const p0 = anchors[Math.max(0, i - 1)]!;
    const p1 = anchors[i]!;
    const p2 = anchors[i + 1]!;
    const p3 = anchors[Math.min(anchors.length - 1, i + 2)]!;
    const steps = Math.max(3, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / (5 * scale)));

    for (let s = 0; s < steps; s += 1) {
      const t = s / steps;
      dense.push([spline(p0[0], p1[0], p2[0], p3[0], t), spline(p0[1], p1[1], p2[1], p3[1], t)]);
    }
  }
  dense.push(anchors[anchors.length - 1]!);

  let along = 0;
  return dense.map((point, i) => {
    const before = dense[Math.max(0, i - 1)]!;
    const after = dense[Math.min(dense.length - 1, i + 1)]!;
    const dx = after[0] - before[0];
    const dy = after[1] - before[1];
    const length = Math.hypot(dx, dy) || 1;
    if (i > 0) along += Math.hypot(point[0] - dense[i - 1]![0], point[1] - dense[i - 1]![1]);

    const off =
      scale *
      (1.5 * Math.sin(along / (41 * scale) + seed) +
        0.7 * Math.sin(along / (14 * scale) + seed * 2.1) +
        0.3 * Math.sin(along / (5 * scale) + seed * 0.6));

    return [point[0] - (dy / length) * off, point[1] + (dx / length) * off] as Point;
  });
}

/** The first `share` of a line, measured along its length rather than its points. */
export function prefix(points: readonly Point[], share: number): Point[] {
  if (share >= 1 || points.length < 2) return [...points];

  const run = [0];
  for (let i = 1; i < points.length; i += 1) {
    run.push(
      run[i - 1]! +
        Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![1] - points[i - 1]![1]),
    );
  }

  const goal = run[run.length - 1]! * Math.max(0, share);
  const out: Point[] = [points[0]!];

  for (let i = 1; i < points.length; i += 1) {
    if (run[i]! <= goal) {
      out.push(points[i]!);
      continue;
    }
    const f = (goal - run[i - 1]!) / (run[i]! - run[i - 1]! || 1);
    out.push([
      points[i - 1]![0] + (points[i]![0] - points[i - 1]![0]) * f,
      points[i - 1]![1] + (points[i]![1] - points[i - 1]![1]) * f,
    ]);
    break;
  }
  return out;
}

/** In fast, out slow, symmetric: the shape of a line being drawn. */
export const ease = (t: number): number => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));

/** The hand's line as an SVG path, smoothed once so the samples do not show. */
export function handPath(points: readonly Point[]): string {
  if (points.length < 2) return '';

  const soft = points.map((p, i) => {
    if (i === 0 || i === points.length - 1) return p;
    const a = points[i - 1]!;
    const c = points[i + 1]!;
    return [(a[0] + 2 * p[0] + c[0]) / 4, (a[1] + 2 * p[1] + c[1]) / 4] as Point;
  });

  let d = `M${round(soft[0]![0])} ${round(soft[0]![1])}`;
  for (let i = 1; i < soft.length - 1; i += 1) {
    const here = soft[i]!;
    const next = soft[i + 1]!;
    d += `Q${round(here[0])} ${round(here[1])} ${round((here[0] + next[0]) / 2)} ${round((here[1] + next[1]) / 2)}`;
  }
  const last = soft[soft.length - 1]!;
  return `${d}L${round(last[0])} ${round(last[1])}`;
}

/** The nearest rule to a value, by binary search. */
function nearest(rules: readonly number[], value: number): number {
  let lo = 0;
  let hi = rules.length - 1;
  if (value <= rules[lo]!) return lo;
  if (value >= rules[hi]!) return hi;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (rules[mid]! <= value) lo = mid;
    else hi = mid;
  }
  return value - rules[lo]! <= rules[hi]! - value ? lo : hi;
}

/**
 * Which rule a point belongs to, given where it was before.
 *
 * It only moves on once the hand is clearly past the midpoint — 0.62 of the
 * way, not 0.5 — so a line wandering along a rule does not flicker between
 * two of them.
 */
function stick(rules: readonly number[], from: number, value: number): number {
  let i = from;
  while (i < rules.length - 1 && value > rules[i]! + (rules[i + 1]! - rules[i]!) * 0.62) i += 1;
  while (i > 0 && value < rules[i]! - (rules[i]! - rules[i - 1]!) * 0.62) i -= 1;
  return i;
}

/**
 * The system's line: the hand's, walked along the grid.
 *
 * Every point goes to the nearest crossing of `xs` × `ys`, one step at a time,
 * so a curve becomes a staircase. A step walked straight back is dropped, a
 * run in one direction becomes one move, and a single rise at either end —
 * which is only ever the first or last point sitting between two rules — is
 * taken off, so the line starts and ends travelling across, as the hand did.
 */
export function snapLine(
  points: readonly Point[],
  xs: readonly number[],
  ys: readonly number[],
): Point[] {
  if (points.length < 2 || xs.length < 2 || ys.length < 1) return [];

  let gap = Infinity;
  for (let k = 1; k < xs.length; k += 1) gap = Math.min(gap, xs[k]! - xs[k - 1]!);
  for (let k = 1; k < ys.length; k += 1) gap = Math.min(gap, ys[k]! - ys[k - 1]!);
  const step = Math.max(2, gap / 4);

  let ci = nearest(xs, points[0]![0]);
  let cj = nearest(ys, points[0]![1]);
  const cells: [number, number][] = [[ci, cj]];

  const visit = (x: number, y: number): void => {
    const ni = stick(xs, ci, x);
    const nj = stick(ys, cj, y);
    while (ci !== ni || cj !== nj) {
      const rx = Math.abs(xs[ni]! - xs[ci]!);
      const ry = Math.abs(ys[nj]! - ys[cj]!);
      if (ci !== ni && (cj === nj || rx >= ry)) ci += ni > ci ? 1 : -1;
      else cj += nj > cj ? 1 : -1;
      cells.push([ci, cj]);
    }
  };

  for (let k = 1; k < points.length; k += 1) {
    const a = points[k - 1]!;
    const b = points[k]!;
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let s = 1; s <= n; s += 1) {
      visit(a[0] + ((b[0] - a[0]) * s) / n, a[1] + ((b[1] - a[1]) * s) / n);
    }
  }

  /* A step straight back on itself is a wobble, not a decision. */
  const walked: [number, number][] = [];
  for (const cell of cells) {
    const n = walked.length;
    if (n >= 2 && walked[n - 2]![0] === cell[0] && walked[n - 2]![1] === cell[1]) {
      walked.pop();
      continue;
    }
    if (n >= 1 && walked[n - 1]![0] === cell[0] && walked[n - 1]![1] === cell[1]) continue;
    walked.push(cell);
  }
  if (walked.length < 2) return [];

  /* Only the turns are kept: a run in one direction is one move. */
  const turns: [number, number][] = [walked[0]!];
  for (let k = 1; k < walked.length - 1; k += 1) {
    const a = turns[turns.length - 1]!;
    const b = walked[k]!;
    const c = walked[k + 1]!;
    if (
      Math.sign(b[0] - a[0]) !== Math.sign(c[0] - b[0]) ||
      Math.sign(b[1] - a[1]) !== Math.sign(c[1] - b[1])
    ) {
      turns.push(b);
    }
  }
  turns.push(walked[walked.length - 1]!);

  const stub = (a: [number, number], b: [number, number]): boolean =>
    a[0] === b[0] && Math.abs(a[1] - b[1]) === 1;
  if (turns.length > 2 && stub(turns[0]!, turns[1]!)) turns.shift();
  if (turns.length > 2 && stub(turns[turns.length - 1]!, turns[turns.length - 2]!)) turns.pop();

  return turns.map(([i, j]) => [xs[i]!, ys[j]!] as Point);
}

/** The system's line as a path: straight segments, because that is what it is. */
export function sysPath(points: readonly Point[]): string {
  if (points.length < 2) return '';
  return points.map((p, i) => `${i ? 'L' : 'M'}${round(p[0])} ${round(p[1])}`).join('');
}

/** The grid itself, as one path of hairlines. */
export function gridPath(xs: readonly number[], ys: readonly number[]): string {
  let d = '';
  for (const x of xs) d += `M${x} ${ys[0]}V${ys[ys.length - 1]}`;
  for (const y of ys) d += `M${xs[0]} ${y}H${xs[xs.length - 1]}`;
  return d;
}

/** The rules of the pad's grid, in the units a pad of this size is drawn in. */
export function rules(width: number, height: number, rows = ROWS): { xs: number[]; ys: number[] } {
  const xs: number[] = [];
  const ys: number[] = [];
  for (let k = 0; k <= COLUMNS; k += 1) xs.push((k * width) / COLUMNS);
  for (let j = 0; j <= rows; j += 1) ys.push((j * height) / rows);
  return { xs, ys };
}

/** Fractions of the pad, in the pad's own units. */
export const onPad = (points: readonly Point[], width: number, height: number): Point[] =>
  points.map(([u, v]) => [u * width, v * height] as Point);
