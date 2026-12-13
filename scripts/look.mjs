/**
 * Look at a page the way the definition of done asks for it: at 390, 1440 and
 * 1920, in light and dark (CLAUDE.md §9, §12).
 *
 * A full page is far taller than a viewport, and a screenshot squeezed into
 * one image is too small to judge, so each run slices the page into bands of
 * roughly a screen and a half and writes them in order. This is for looking,
 * not for asserting: the tests in tests/ are what hold the site still.
 *
 *   npm run look -- /work/storytel            every width, both themes
 *   npm run look -- /notes/after-effects-plugin 1440 dark one of them
 *
 * The images go to .look/, which git ignores.
 */
import { mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'astro';

const WIDTHS = [390, 1440, 1920];
const THEMES = ['light', 'dark'];

const [path = '/', width, theme] = process.argv.slice(2);
const widths = width ? [Number(width)] : WIDTHS;
const themes = theme ? [theme] : THEMES;

const out = new URL('../.look/', import.meta.url);
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

const name = path === '/' ? 'home' : path.replace(/^\/|\/$/g, '').replace(/\//g, '-');
const server = await preview({ server: { port: 4399 } });
const browser = await chromium.launch();

for (const w of widths) {
  for (const t of themes) {
    const page = await browser.newPage({
      viewport: { width: w, height: 1000 },
      colorScheme: t,
      /* Nothing should be caught mid-rise, so the page is shot at its end state. */
      reducedMotion: 'reduce',
    });

    await page.goto(`http://localhost:4399${path}`, { waitUntil: 'networkidle' });

    /* Lazy images below the fold would otherwise be blank in every band but the first. */
    await page.evaluate(async () => {
      for (const image of document.images) {
        image.loading = 'eager';
        image.decoding = 'sync';
      }
      await Promise.all([...document.images].map((image) => image.decode().catch(() => {})));
    });

    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    const band = Math.min(960, Math.round(w * 1.45));
    const bands = Math.ceil(total / band);

    for (let i = 0; i < bands; i++) {
      const top = i * band;
      const height = Math.min(band, total - top);
      await page.evaluate((y) => window.scrollTo(0, y), top);
      await page.waitForTimeout(60);

      /* clip is read against the viewport, so it has to follow the scroll. */
      const at = await page.evaluate(() => window.scrollY);
      await page.screenshot({
        path: fileURLToPath(new URL(`${name}-${w}-${t}-${i}.png`, out)),
        clip: { x: 0, y: top - at, width: w, height },
      });
    }

    console.log(`${path}  ${w} ${t}  ${total}px in ${bands}`);
    await page.close();
  }
}

await browser.close();
await server.stop();
