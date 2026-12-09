/**
 * Every content schema the site has. CLAUDE.md §8 is the specification.
 *
 * Phase 2 defines `settings` alone, because the chrome cannot render without
 * it: the name, the navigation, the address and the profile links all live
 * here. The rest of §8 — caseStudies, notes, pieces, roles, tools,
 * photographs, pieceTypes and the page singletons — arrives in phase 4.
 */
import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** On every entry in every collection, so a half-finished page cannot ship. */
const state = {
  status: z.enum(['draft', 'live']),
  placeholder: z.boolean(),
};

const settings = defineCollection({
  /*
   * One JSON object, not a list. The parser gives it the id `settings`, so it
   * is read with getEntry('settings', 'settings'). Keeping it in a collection
   * rather than importing the JSON means the schema below runs at build time
   * and a typo fails the build instead of the page.
   */
  loader: file('src/content/settings.json', {
    parser: (text) => ({ settings: JSON.parse(text) as Record<string, unknown> }),
  }),
  schema: z.object({
    ...state,
    name: z.object({
      latin: z.string(),
      cyrillic: z.string(),
      /** Read out to screen readers in place of the drawn name. */
      spoken: z.string(),
    }),
    role: z.string(),
    nav: z
      .array(
        z.object({
          label: z.string(),
          route: z.string().startsWith('/'),
          order: z.number().int().nonnegative(),
          /** Which section a deeper page belongs to, e.g. /work/x → work. */
          key: z.string(),
        }),
      )
      .min(1),
    email: z.email(),
    profiles: z
      .array(
        z.object({
          label: z.string(),
          url: z.url(),
          kind: z.enum(['external', 'file']),
        }),
      )
      .default([]),
    cv: z.object({ label: z.string(), href: z.string() }).optional(),
    place: z.string(),
    timeZone: z.string(),
    defaultTheme: z.enum(['light', 'dark', 'system']),
    defaultDirection: z.string(),
    seo: z.object({
      /** %s is the page title; the home page uses `siteTitle` instead. */
      titlePattern: z.string().includes('%s'),
      siteTitle: z.string(),
      description: z.string(),
      shareImage: z.string().optional(),
    }),
  }),
});

export const collections = { settings };
