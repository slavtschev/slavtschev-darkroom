/**
 * The Lighthouse pass (CLAUDE.md §11, phase 7).
 *
 * Targets: accessibility and SEO 100 everywhere, performance at least 95 on
 * Home, a case study and a note. Lighthouse runs against the production build
 * on a local preview — the same thing the Playwright suite measures — so a
 * number here is about the pages, not the network.
 *
 *   npm run audit:lighthouse            every page
 *   npm run audit:lighthouse -- /info   one of them
 */
import { chromium } from '@playwright/test';
import lighthouse from 'lighthouse';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';

const PORT = Number(process.env['PORT'] ?? 4493);
const ORIGIN = `http://localhost:${PORT}`;

/** The pages whose performance the brief holds to a number, and the rest. */
const PAGES = [
  { path: '/', name: 'home', performance: 95 },
  { path: '/work/storytel', name: 'case study', performance: 95 },
  { path: '/notes/after-effects-plugin', name: 'note', performance: 95 },
  { path: '/pieces', name: 'pieces' },
  { path: '/pieces/piece-one', name: 'piece' },
  { path: '/info', name: 'info' },
  { path: '/notes', name: 'notes' },
  /*
   * The 404 is noindex (§4), so Lighthouse's is-crawlable audit fails it by
   * design and its SEO score cannot reach 100. Scoring it on SEO would be
   * scoring a thing we deliberately turned off, so it is held to the other
   * three. The same reasoning keeps /system out of this list entirely.
   */
  { path: '/404', name: 'not found', skip: ['seo'] },
];

/* /system is noindex and not in the sitemap (§4), so an SEO score for it would
   be measuring something we deliberately turned off. axe covers it instead. */

const FLOOR = { accessibility: 100, seo: 100, 'best-practices': 100 };

function waitFor(url, tries = 60) {
  return new Promise((resolve, reject) => {
    const tick = async (left) => {
      try {
        const res = await fetch(url);
        if (res.ok) return resolve(undefined);
      } catch {
        /* not up yet */
      }
      if (left <= 0) return reject(new Error(`${url} never came up`));
      setTimeout(() => void tick(left - 1), 500);
    };
    void tick(tries);
  });
}

const only = process.argv.slice(2).filter((arg) => arg.startsWith('/'));
const wanted = only.length ? PAGES.filter((page) => only.includes(page.path)) : PAGES;

const preview = spawn('npx', ['astro', 'preview', '--port', String(PORT), '--ignore-lock'], {
  stdio: 'ignore',
});
const browser = await chromium.launch({ args: ['--remote-debugging-port=9222'] });

const failures = [];
const table = [];

try {
  await waitFor(ORIGIN);
  await mkdir('.lighthouse', { recursive: true });

  for (const page of wanted) {
    const run = await lighthouse(
      ORIGIN + page.path,
      { port: 9222, output: 'html', logLevel: 'error' },
      undefined,
    );
    if (!run) throw new Error(`Lighthouse returned nothing for ${page.path}`);

    const scores = Object.fromEntries(
      Object.entries(run.lhr.categories).map(([key, value]) => [
        key,
        Math.round((value.score ?? 0) * 100),
      ]),
    );
    table.push({ page: page.name, ...scores });
    await writeFile(`.lighthouse/${page.name.replace(/ /g, '-')}.html`, run.report);

    for (const [category, floor] of Object.entries(FLOOR)) {
      if (page.skip?.includes(category)) continue;
      if (scores[category] < floor) {
        failures.push(`${page.name}: ${category} ${scores[category]} (needs ${floor})`);
      }
    }
    if (page.performance && scores['performance'] < page.performance) {
      failures.push(
        `${page.name}: performance ${scores['performance']} (needs ${page.performance})`,
      );
    }
  }
} finally {
  await browser.close();
  preview.kill();
}

console.table(table);

if (failures.length) {
  console.error('\nBelow the bar:\n' + failures.map((one) => '  ' + one).join('\n'));
  console.error('\nReports in .lighthouse/ say why.');
  process.exit(1);
}
console.log('\nEvery page at or above the bar.');
