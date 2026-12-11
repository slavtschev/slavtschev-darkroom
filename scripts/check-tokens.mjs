/**
 * The token check (CLAUDE.md §6.1, "Enforcement").
 *
 * Stylelint already refuses a raw colour or a stray px in a component. This
 * catches the two things it cannot see:
 *
 *   1. A file under src/ reading a **primitive** custom property. Primitives are
 *      the semantic tier's raw material; a component that reads --color-grey-800
 *      has stepped around the system even though its CSS is token-shaped.
 *
 *   2. A **custom property that does not exist**. `var(--color-signl)` is silent
 *      at runtime and invisible in review. Here it fails the build.
 *
 * Run it with `npm run check:tokens`. It needs src/styles/tokens.css, so
 * `npm run tokens` comes first.
 */

import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { glob } from 'node:fs/promises';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOKENS_CSS = join(root, 'src/styles/tokens.css');

/**
 * Primitives, by the shape of their name. These are the paths in
 * tokens/primitives/, and nothing in src/ may read them.
 */
const PRIMITIVE = [
  /^--color-(grey|blue)-\d+$/,
  /^--size-\d+$/,
  /^--space-\d+$/,
  /^--duration-\d+$/,
  /^--ease-[a-z-]+$/,
];

/** Custom properties a component may define and read for itself. */
const LOCAL_ALLOWED = [
  /^--case-/, // a case study's own brand colours, which arrive as content
  /^--dc-/, // scratch values inside an island, scoped to its own element
  /^--local-/, // a value a component computes for its own subtree
];

const SEARCH = ['src/**/*.astro', 'src/**/*.css', 'src/**/*.ts', 'src/**/*.mdx', 'src/**/*.svg'];

const SKIP = ['src/styles/tokens.css', 'src/lib/tokens.ts'];

const isPrimitive = (name) => PRIMITIVE.some((re) => re.test(name));
const isLocal = (name) => LOCAL_ALLOWED.some((re) => re.test(name));

/** Every custom property tokens.css declares. */
async function declaredTokens() {
  if (!existsSync(TOKENS_CSS)) {
    throw new Error(
      'src/styles/tokens.css is missing. Run `npm run tokens` before `npm run check:tokens`.',
    );
  }
  const css = await readFile(TOKENS_CSS, 'utf8');
  const names = new Set();
  for (const match of css.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gim)) {
    names.add(match[1]);
  }
  return names;
}

async function files() {
  const out = [];
  for (const pattern of SEARCH) {
    for await (const path of glob(pattern, { cwd: root })) {
      const rel = path.replace(/\\/g, '/');
      if (!SKIP.includes(rel)) out.push(rel);
    }
  }
  return out.sort();
}

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

/**
 * The cascade order is declared in two places, and has to be: index.css needs
 * it so its own @import layers land in order, and BaseLayout needs it in the
 * <head> so that nothing added to the document later — a page bundle Astro
 * put in <body>, a stylesheet ViewerLayer adopts — can get there first and
 * fix a different order. CSS honours only the first declaration, so if these
 * two ever disagree the one in the head wins silently and the other is a lie.
 */
async function checkLayerOrder(root) {
  const statement = /@layer\s+([^;{]+);/;
  const read = async (file) => {
    const text = await readFile(join(root, file), 'utf8');
    const found = statement.exec(text);
    if (!found) throw new Error(`check:layers  ${file} declares no @layer order`);
    return found[1]
      .split(',')
      .map((name) => name.trim())
      .join(', ');
  };

  const sheet = await read('src/styles/index.css');
  const head = await read('src/layouts/BaseLayout.astro');
  if (sheet === head) {
    console.log(`check:layers  ok  (${head})`);
    return true;
  }

  console.error('\ncheck:layers  the cascade order is declared twice, differently\n');
  console.error(`  src/styles/index.css        ${sheet}`);
  console.error(`  src/layouts/BaseLayout.astro  ${head}\n`);
  console.error('Make them match. See CLAUDE.md §6.4.\n');
  return false;
}

async function main() {
  const declared = await declaredTokens();
  const problems = [];

  for (const file of await files()) {
    const text = await readFile(join(root, file), 'utf8');

    // Properties this file defines itself are fair game for it to read.
    const defined = new Set(
      [...text.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((m) => m[1].toLowerCase()),
    );

    for (const match of text.matchAll(/var\(\s*(--[a-z0-9-]+)/gi)) {
      const name = match[1].toLowerCase();
      const at = `${file}:${lineOf(text, match.index)}`;

      if (isPrimitive(name)) {
        problems.push({
          at,
          name,
          why: 'is a primitive. Read a semantic role, or add one for this use.',
        });
        continue;
      }
      if (declared.has(name) || defined.has(name) || isLocal(name)) continue;

      problems.push({ at, name, why: 'is not declared by any token file.' });
    }
  }

  const layersOk = await checkLayerOrder(root);

  if (problems.length === 0) {
    console.log(`check:tokens  ok  (${declared.size} tokens declared)`);
    if (!layersOk) process.exitCode = 1;
    return;
  }

  console.error(`\ncheck:tokens  ${problems.length} problem(s)\n`);
  for (const { at, name, why } of problems) {
    console.error(`  ${at}\n    var(${name}) ${why}\n`);
  }
  console.error('See CLAUDE.md §6.1 for the token tiers.\n');
  process.exitCode = 1;
}

await main();
