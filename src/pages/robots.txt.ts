/**
 * robots.txt (CLAUDE.md §4).
 *
 * A route rather than a file in `public/`, because the one thing this file has
 * to say is where the sitemap lives — and that address is built from `site`,
 * which §2 keeps in a single constant in `astro.config.mjs`. A static file
 * would be a second place to remember on the day the domain is named.
 *
 * `/system` is left crawlable on purpose. It already carries `noindex`, and a
 * crawler has to fetch a page to read that tag: disallowing the path here
 * would hide the very thing that keeps it out of the index. The same goes for
 * `/404`. Nothing on this site is secret, so nothing is disallowed.
 *
 * Preview deployments need no special case — Vercel sends `x-robots-tag:
 * noindex` on them itself, whatever this file says.
 */
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const body =
    ['User-agent: *', 'Allow: /', '', `Sitemap: ${new URL('/sitemap-index.xml', site).href}`].join(
      '\n',
    ) + '\n';

  return new Response(body, {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
};
