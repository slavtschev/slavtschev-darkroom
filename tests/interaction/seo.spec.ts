import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

/**
 * The five things §4 asks the build to generate: sitemap.xml, robots.txt,
 * canonical URLs, Open Graph and Twitter meta.
 *
 * These are here because nothing else looks at them. `robots.txt` was missing
 * for seven phases and no check noticed: the pages all rendered, the build
 * passed, and Lighthouse's SEO audit scored 100 without it, because it does
 * not require the file to exist. A missing or wrong address in this group is
 * invisible from the site itself — you only find it from outside, once it is
 * live and wrong.
 *
 * Nothing here hard-codes the origin. The domain is still open (§2), so each
 * test compares what it finds against the canonical the build emitted, which
 * means they keep their meaning on the day the real domain is named.
 */

/** The origin the build was configured with, read from a page it rendered. */
async function configuredOrigin(page: Page): Promise<string> {
  await page.goto('/');
  const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
  expect(canonical, 'the home page must carry a canonical URL').toBeTruthy();
  return new URL(canonical as string).origin;
}

test.describe('robots.txt', () => {
  test('is served as plain text and lets crawlers in', async ({ request }) => {
    const response = await request.get('/robots.txt');

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('text/plain');

    const body = await response.text();
    expect(body).toContain('User-agent: *');
    expect(body).toContain('Allow: /');
  });

  test('points at the sitemap on the configured origin', async ({ page, request }) => {
    const origin = await configuredOrigin(page);
    const body = await (await request.get('/robots.txt')).text();

    const line = body.split('\n').find((l) => l.startsWith('Sitemap:'));
    expect(line, 'robots.txt must name the sitemap').toBeTruthy();

    const url = new URL((line as string).slice('Sitemap:'.length).trim());
    expect(url.origin).toBe(origin);
    expect(url.pathname).toBe('/sitemap-index.xml');
  });

  test('does not disallow a path that relies on its own noindex', async ({ request }) => {
    const body = await (await request.get('/robots.txt')).text();

    // Disallowing /system would stop a crawler ever reading the noindex that
    // actually keeps it out of the index.
    expect(body).not.toContain('Disallow: /system');
  });
});

test.describe('sitemap', () => {
  test('the index exists and names a sitemap', async ({ request }) => {
    const response = await request.get('/sitemap-index.xml');

    expect(response.status()).toBe(200);
    expect(await response.text()).toContain('<sitemap>');
  });

  test('leaves /system out', async ({ request }) => {
    const body = await (await request.get('/sitemap-0.xml')).text();

    expect(body).not.toContain('/system');
  });
});

test.describe('page meta', () => {
  const PAGES = [
    '/',
    '/pieces',
    '/info',
    '/notes',
    '/work/storytel',
    '/notes/after-effects-plugin',
  ];

  for (const path of PAGES) {
    test(`${path} carries a canonical that matches og:url`, async ({ page }) => {
      await page.goto(path);

      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      const ogUrl = await page.locator('meta[property="og:url"]').getAttribute('content');

      expect(canonical).toBeTruthy();
      expect(ogUrl).toBe(canonical);
      expect(new URL(canonical as string).pathname).toBe(path === '/' ? '/' : path);
    });
  }

  test('every page type has a title, description and Twitter card', async ({ page }) => {
    for (const path of PAGES) {
      await page.goto(path);

      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /\S/);
      await expect(page.locator('meta[name="twitter:card"]')).toHaveCount(1);
      expect(await page.title()).not.toBe('');
    }
  });

  test('/system is noindex, so it never reaches an index', async ({ page }) => {
    await page.goto('/system');

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });
});
