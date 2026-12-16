/**
 * The work stage's geometry, ported from the design (design/HANDOFF.md §6.3).
 *
 * One sheet holds the six placements of one market in two rows. Each row's
 * placements keep their shapes and share one height, so the row fills the
 * sheet's width exactly; a caption band sits under each row. Zoomed out, the
 * sheet becomes the middle cell of a five-by-five field whose cells have the
 * stage's own shape, so the field fills the stage exactly.
 *
 * Everything inside a sheet is returned in percent of the sheet, so a sheet
 * shrinks as a whole. The pseudo-random bar lengths of the ghost sheets come
 * from a fixed formula, so every visit draws the same picture.
 *
 * The numbers here are the design's own, as it computes them from the
 * measured width; the stylesheet's fallback for a page with no script uses
 * the same rules in container units.
 */
import { placements, sheetRows, type PlacementId } from '../../content';

const clamp = (min: number, value: number, max: number) => Math.min(max, Math.max(min, value));
const byId = new Map(placements.map((p) => [p.id, p]));

/** Under each row: the gap to its captions, and the captions' own height. */
export const CAPTION_GAP = 8;
export const CAPTION_BAND = 34;
/** The field is five sheets by five. */
const FIELD = 5;

export type Box = { left: number; top: number; width: number; height: number };
export type Piece = { id: PlacementId; box: Box; caption: { left: number; top: number } };
export type Ghost = {
  box: Box;
  ring: 1 | 2;
  bars: { box: Box; bar: { left: number; top: number; width: number } }[];
};

/** The stage's height for a width, and where each placement sits on the sheet, in percent. */
export function sheet(width: number): { height: number; pieces: Piece[] } {
  const pad = Math.round(clamp(14, width * 0.028, 28));
  const gap = Math.round(clamp(8, width * 0.018, 18));
  const rowGap = Math.round(clamp(12, width * 0.022, 24));
  const inner = width - 2 * pad;
  const raw: { id: PlacementId; x: number; y: number; w: number; h: number }[] = [];
  let y = pad;
  for (const row of sheetRows) {
    const sum = row.reduce((total, id) => total + byId.get(id)!.r, 0);
    const h = (inner - (row.length - 1) * gap) / sum;
    let x = pad;
    for (const id of row) {
      const w = h * byId.get(id)!.r;
      raw.push({ id, x, y, w, h });
      x += w + gap;
    }
    y += h + CAPTION_GAP + CAPTION_BAND + rowGap;
  }
  const height = Math.round(y - rowGap + pad);
  const pc = (n: number, of: number) => Math.round((n / of) * 10000) / 100;
  return {
    height,
    pieces: raw.map((p) => ({
      id: p.id,
      box: {
        left: pc(p.x, width),
        top: pc(p.y, height),
        width: pc(p.w, width),
        height: pc(p.h, height),
      },
      caption: { left: pc(p.x, width), top: pc(p.y + p.h + CAPTION_GAP, height) },
    })),
  };
}

/** A fixed pseudo-random number in [0, 1) for a cell and a placement. */
function rnd(a: number, b: number): number {
  const v = Math.sin((a + 1) * 12.9898 + (b + 1) * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

/** The zoomed-out field: the middle cell, in px, and the 24 ghost sheets around it. */
export function field(
  width: number,
  height: number,
  pieces: Piece[],
): { middle: Box; ghosts: Ghost[] } {
  const gx = Math.round(clamp(5, width * 0.014, 14));
  const cw = (width - (FIELD - 1) * gx) / FIELD;
  const ch = (cw * height) / width;
  const gy = (gx * height) / width;
  const ghosts: Ghost[] = [];
  let middle: Box = { left: 0, top: 0, width, height };
  for (let r = 0; r < FIELD; r++) {
    for (let c = 0; c < FIELD; c++) {
      const box = { left: c * (cw + gx), top: r * (ch + gy), width: cw, height: ch };
      if (r === 2 && c === 2) {
        middle = box;
        continue;
      }
      const cell = r * FIELD + c;
      ghosts.push({
        box,
        ring: Math.max(Math.abs(r - 2), Math.abs(c - 2)) === 1 ? 1 : 2,
        bars: pieces.map((p, i) => ({
          box: p.box,
          bar: {
            left: p.box.left + p.box.width * 0.12,
            top: p.box.top + p.box.height * 0.22,
            width: p.box.width * 0.76 * (0.34 + 0.66 * rnd(cell, i)),
          },
        })),
      });
    }
  }
  return { middle, ghosts };
}
