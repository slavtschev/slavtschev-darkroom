/**
 * The redirects a renamed slug leaves behind (CLAUDE.md §4).
 *
 * An old address keeps working because the entry still carries the slug it
 * used to have. This endpoint emits them, and `scripts/redirects.mjs` turns
 * the result into Vercel's `vercel.json` after the build — so the one list
 * lives in the content, where the rename happens, and nothing is kept in step
 * by hand.
 */
import type { APIRoute } from 'astro';
import { getCaseStudies, getNotes, getPieces } from '~/lib/content';
import { href } from '~/lib/adapters';

export const GET: APIRoute = async () => {
  const [cases, notes, pieces] = await Promise.all([getCaseStudies(), getNotes(), getPieces()]);

  const from = <T extends { data: { slug: string; redirectsFrom: string[] } }>(
    entries: readonly T[],
    to: (slug: string) => string,
  ) =>
    entries.flatMap((entry) =>
      entry.data.redirectsFrom.map((old) => ({
        source: to(old),
        destination: to(entry.data.slug),
        permanent: true,
      })),
    );

  const redirects = [
    ...from(cases, href.caseStudy),
    ...from(notes, href.note),
    ...from(pieces, href.piece),
  ];

  return new Response(JSON.stringify(redirects, null, 2), {
    headers: { 'content-type': 'application/json' },
  });
};
