/**
 * Turn the redirects the build emitted into vercel.json.
 *
 * It runs after `astro build`, reads dist/redirects.json — which the content
 * produced, not a person — and writes the file Vercel reads. Anything else
 * already in vercel.json is kept: this owns the `redirects` key and nothing
 * else.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const built = fileURLToPath(new URL('../dist/redirects.json', import.meta.url));
const config = fileURLToPath(new URL('../vercel.json', import.meta.url));

if (!existsSync(built)) {
  console.log('redirects  nothing built — skipped');
  process.exit(0);
}

const redirects = JSON.parse(await readFile(built, 'utf8'));
const current = existsSync(config) ? JSON.parse(await readFile(config, 'utf8')) : {};

if (redirects.length === 0) delete current.redirects;
else current.redirects = redirects;

await writeFile(config, JSON.stringify(current, null, 2) + '\n');
console.log(`redirects  ${redirects.length} written to vercel.json`);
