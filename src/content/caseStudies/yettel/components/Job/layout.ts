/**
 * Where everything on The job's stage goes, worked out from the stage's size.
 *
 * Ported from the design's own arithmetic (design/source/YJobA.dc.html,
 * `renderVals`), which the handoff makes part of the design: each step lays
 * out the real work at its own scale, so the numbers are not decoration.
 * Pure functions, so the server and the script place things the same way.
 */

export type Box = { x: number; y: number; w: number; h: number };
export type Shape = { w: number; h: number };
export type Placed = Box & { index: number };
export type Tag = {
  text: string;
  x: number;
  y: number;
  w: number;
  align: 'center' | 'left';
  small: boolean;
};

/** The stage's own margins, wider on a large stage. */
export const geometry = (narrow: boolean) => ({
  pad: narrow ? 20 : 40,
  /** Below the stage's meta line. */
  top: 44,
  /** Between the template's formats. */
  gap: narrow ? 10 : 16,
  /** The arrow between two campaign ads. */
  arrow: narrow ? 20 : 28,
});

/** Step 1: the one ad, as large as the stage allows. */
export function asset(sw: number, sh: number, narrow: boolean): Box {
  const { pad, top } = geometry(narrow);
  const side = Math.max(40, Math.min(sw - pad * 2, sh - top - pad - 8));
  return { x: (sw - side) / 2, y: top + (sh - top - pad - side) / 2 + 8, w: side, h: side };
}

/**
 * Shelf packing at one scale for every item: the largest scale at which the
 * shelves fit the box, found by halving.
 */
function pack(items: readonly Shape[], width: number, height: number, gap: number) {
  const fit = (s: number) => {
    const rows: { items: { i: number; w: number; h: number }[]; w: number; h: number }[] = [];
    let row: (typeof rows)[number] = { items: [], w: 0, h: 0 };
    items.forEach((item, i) => {
      const w = item.w * s;
      const h = item.h * s;
      if (row.items.length && row.w + gap + w > width) {
        rows.push(row);
        row = { items: [], w: 0, h: 0 };
      }
      row.w += (row.items.length ? gap : 0) + w;
      row.h = Math.max(row.h, h);
      row.items.push({ i, w, h });
    });
    rows.push(row);
    return { rows, total: rows.reduce((sum, r) => sum + r.h, 0) + gap * (rows.length - 1) };
  };
  let lo = 0.02;
  let hi = 1.5;
  for (let n = 0; n < 22; n++) {
    const mid = (lo + hi) / 2;
    if (fit(mid).total <= height) lo = mid;
    else hi = mid;
  }
  return fit(lo);
}

/** Step 2: the template's nine formats, all at one scale, each row centred. */
export function template(
  shapes: readonly Shape[],
  sw: number,
  sh: number,
  narrow: boolean,
): Placed[] {
  const { pad, top, gap } = geometry(narrow);
  const packed = pack(shapes, sw - pad * 2, sh - top - pad, gap);
  const out: Placed[] = [];
  let y = top + (sh - top - pad - packed.total) / 2 + pad / 2;
  for (const row of packed.rows) {
    let x = (sw - row.w) / 2;
    for (const item of row.items) {
      out.push({ index: item.i, x, y: y + row.h - item.h, w: item.w, h: item.h });
      x += item.w + gap;
    }
    y += row.h + gap;
  }
  return out;
}

/** Step 3: the campaign's four ads at one height, in journey order, arrows between. */
export function campaign(
  shapes: readonly (Shape & { label: string })[],
  sw: number,
  sh: number,
  narrow: boolean,
): { boxes: Placed[]; tags: Tag[] } {
  const { pad, top, arrow } = geometry(narrow);
  const cols = narrow ? 2 : 4;
  const width = sw - pad * 2;
  const h = narrow
    ? Math.min(120, (sh - top - pad - 80) / 2)
    : Math.min(
        300,
        (width - arrow * 3) / shapes.reduce((sum, s) => sum + s.w / s.h, 0),
        sh - top - pad - 40,
      );
  const rows = narrow ? 2 : 1;
  const total = rows * (h + 24) + (rows - 1) * 16;
  let y = top + (sh - top - pad - total) / 2 + 12;
  const boxes: Placed[] = [];
  const tags: Tag[] = [];
  for (let r = 0; r < rows; r++) {
    const row = shapes.slice(r * cols, r * cols + cols).map((s, j) => ({
      index: r * cols + j,
      w: (h * s.w) / s.h,
      label: s.label,
    }));
    let x = (sw - (row.reduce((sum, c) => sum + c.w, 0) + arrow * (row.length - 1))) / 2;
    row.forEach((c, j) => {
      boxes.push({ index: c.index, x, y, w: c.w, h });
      tags.push({
        text: c.label,
        x: x - 20,
        y: y + h + 10,
        w: c.w + 40,
        align: 'center',
        small: true,
      });
      if (j < row.length - 1) {
        tags.push({
          text: '→',
          x: x + c.w,
          y: y + h / 2 - 8,
          w: arrow,
          align: 'center',
          small: false,
        });
      }
      x += c.w + arrow;
    });
    y += h + 24 + 16;
  }
  return { boxes, tags };
}

/** Step 4: two Figma views, side by side, or stacked on a phone. */
export function process(
  labels: readonly string[],
  sw: number,
  sh: number,
  narrow: boolean,
): { boxes: Placed[]; tags: Tag[] } {
  const { pad, top } = geometry(narrow);
  const gap = 16;
  const width = sw - pad * 2;
  const ratio = 1600 / 822;
  const w = narrow ? Math.min(width, ((sh - top - pad - 60) / 2) * ratio) : (width - gap) / 2;
  const h = w / ratio;
  const total = narrow ? h * 2 + gap + 56 : h + 28;
  const y0 = top + (sh - top - pad - total) / 2 + 12;
  const boxes: Placed[] = [];
  const tags: Tag[] = [];
  labels.forEach((label, j) => {
    const x = narrow ? (sw - w) / 2 : pad + j * (w + gap);
    const y = narrow ? y0 + j * (h + 28 + gap) : y0;
    boxes.push({ index: j, x, y, w, h });
    tags.push({ text: label, x, y: y + h + 10, w, align: 'left', small: true });
  });
  return { boxes, tags };
}
