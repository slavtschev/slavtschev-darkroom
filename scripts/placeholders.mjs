/**
 * The pictures the placeholder content points at (CLAUDE.md §8).
 *
 * Neutral grey fields at the ratios the real media will have, so every page
 * has the proportions of the finished one and nothing moves when the real
 * pictures arrive. Generated, not stock: a stock photo in a placeholder slot
 * looks finished, and then nobody replaces it.
 *
 * Each one says its own size and what it stands for, so a screenshot of a
 * half-built page is still readable.
 *
 *   node scripts/placeholders.mjs
 *
 * Safe to re-run. It only writes files that are missing, so a real picture
 * dropped in its place is never overwritten — pass --force to rewrite them.
 */
import { access, mkdir, writeFile } from 'node:fs/promises';
import { argv } from 'node:process';
import sharp from 'sharp';

const ROOT = new URL('../src/content/', import.meta.url);
const FORCE = argv.includes('--force');

/* Mid grey, legible in both themes without favouring either. */
const FILL = '#9A9A9A';
const INK = '#5E5E5E';

/** Every picture the seeds refer to, and the shape each one has. */
const WANTED = [
  /* Case-study covers: 16:10, the feature card's crop. */
  ...['case-one', 'case-two', 'case-three'].map((slug) => ({
    path: `caseStudies/${slug}/media/cover.png`,
    w: 1600,
    h: 1000,
    label: 'Cover',
  })),

  /* Piece slides, each in its own shape, because real pieces are not uniform. */
  ...[
    {
      slug: 'piece-one',
      shapes: [
        [1600, 1000],
        [1600, 1000],
      ],
    },
    { slug: 'piece-two', shapes: [[1200, 1600]] },
    {
      slug: 'piece-three',
      shapes: [
        [1600, 900],
        [1600, 900],
        [1600, 900],
      ],
    },
    { slug: 'piece-four', shapes: [[1400, 1400]] },
    {
      slug: 'piece-five',
      shapes: [
        [1600, 1000],
        [1200, 1600],
      ],
    },
    { slug: 'piece-six', shapes: [[1600, 900]] },
  ].flatMap(({ slug, shapes }) =>
    shapes.map(([w, h], i) => ({
      path: `pieces/media/${slug}-${String(i + 1).padStart(2, '0')}.png`,
      w,
      h,
      label: `Slide ${i + 1}`,
    })),
  ),

  /*
   * Photographs: landscape 3:2 and portrait 4:5 in turn, as the canvas's
   * strip has them, so the strip shows what it does with mixed shapes.
   */
  ...[1, 2, 3, 4].map((n) => ({
    path: `photographs/media/photograph-${n}.png`,
    w: n % 2 ? 1500 : 1000,
    h: n % 2 ? 1000 : 1250,
    label: 'Photograph',
  })),
];

function field({ w, h, label }) {
  /* The diagonals make a wrong crop obvious at a glance. */
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <rect width="${w}" height="${h}" fill="${FILL}"/>
  <path d="M0 0 L${w} ${h} M${w} 0 L0 ${h}" stroke="${INK}" stroke-width="2" fill="none"/>
  <text x="${w / 2}" y="${h / 2 - w / 40}" fill="${INK}" text-anchor="middle"
    font-family="system-ui, sans-serif" font-size="${Math.round(w / 16)}" font-weight="500"
    letter-spacing="-0.02em">[${label}]</text>
  <text x="${w / 2}" y="${h / 2 + w / 22}" fill="${INK}" text-anchor="middle"
    font-family="system-ui, sans-serif" font-size="${Math.round(w / 32)}">${w}×${h}</text>
</svg>`;
}

async function exists(url) {
  try {
    await access(url);
    return true;
  } catch {
    return false;
  }
}

let written = 0;
let kept = 0;

for (const item of WANTED) {
  const file = new URL(item.path, ROOT);

  if (!FORCE && (await exists(file))) {
    kept += 1;
    continue;
  }

  await mkdir(new URL('.', file), { recursive: true });
  await writeFile(
    file,
    await sharp(Buffer.from(field(item)))
      .png()
      .toBuffer(),
  );
  written += 1;
}

console.log(
  `placeholders  ${written} written  ·  ${kept} already there` +
    (kept && !FORCE ? '  (--force to rewrite)' : ''),
);
