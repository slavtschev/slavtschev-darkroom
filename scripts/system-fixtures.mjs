/**
 * The pictures /system uses to show Media and Card.
 *
 * They are fixtures for the style guide, not content: neutral grey fields at
 * the ratios the card variants crop to, with their size written on them so a
 * screenshot says which one it is. Content's own placeholders are a separate
 * script (CLAUDE.md §8), written in phase 4.
 *
 *   node scripts/system-fixtures.mjs
 */
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const OUT = new URL('../src/assets/system/', import.meta.url);

/** Mid grey in both themes, so neither one is favoured. */
const FILL = '#9A9A9A';
const INK = '#5E5E5E';

const SHAPES = [
  { name: 'ratio-4-3', w: 1200, h: 900 },
  { name: 'ratio-3-2', w: 1200, h: 800 },
  { name: 'ratio-16-10', w: 1200, h: 750 },
];

await mkdir(OUT, { recursive: true });

for (const { name, w, h } of SHAPES) {
  /* The diagonals make a wrong crop obvious at a glance. */
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <rect width="${w}" height="${h}" fill="${FILL}"/>
    <path d="M0 0 L${w} ${h} M${w} 0 L0 ${h}" stroke="${INK}" stroke-width="2" fill="none"/>
    <text x="${w / 2}" y="${h / 2}" fill="${INK}" font-family="system-ui, sans-serif"
      font-size="${Math.round(w / 18)}" font-weight="500" text-anchor="middle"
      dominant-baseline="central">${w}×${h}</text>
  </svg>`;

  const file = new URL(`${name}.png`, OUT);
  await writeFile(file, await sharp(Buffer.from(svg)).png().toBuffer());
  console.log(`  ${name}.png  ${w}×${h}`);
}

console.log(`fixtures  ${SHAPES.length} written`);
