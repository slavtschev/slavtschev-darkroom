/**
 * The gate a production build has to pass (CLAUDE.md §8).
 *
 * Placeholder content is the whole point of this milestone, so it must not be
 * an error — until the build is the one that goes to the public domain. Then a
 * `live` entry still marked `placeholder: true`, or a stray bracket in one
 * that is not marked, stops the build.
 *
 * Vercel sets VERCEL_ENV to production, preview or development. A preview
 * deployment is for looking at work in progress, so it is left alone.
 */
import { spawnSync } from 'node:child_process';
import { env, exit } from 'node:process';
import { fileURLToPath } from 'node:url';

if (env['VERCEL_ENV'] !== 'production') {
  const where = env['VERCEL_ENV'] ?? 'local';
  console.log(`guard  ${where} build — placeholders allowed`);
  exit(0);
}

console.log('guard  production build — checking content');

const report = fileURLToPath(new URL('./report-placeholders.mjs', import.meta.url));
const { status } = spawnSync(process.execPath, [report, '--strict'], { stdio: 'inherit' });

exit(status ?? 1);
