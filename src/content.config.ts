/**
 * Every content schema the site has. CLAUDE.md §8 is the specification.
 *
 * The schemas are the editing interface. Dimitar writes these files by hand or
 * through Claude, so a field that is easy to get wrong should fail the build
 * with a sentence that says what to do — not render a broken page.
 */
import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

/* ── the pieces every collection shares ──────────────────────────────── */

/** On every entry in every collection, so a half-finished page cannot ship. */
const state = {
  status: z.enum(['draft', 'live']),
  placeholder: z.boolean(),
};

/**
 * The address this entry lives at. Written down, never derived from the title
 * (§4): a title can be improved, and a URL that changes is a broken link.
 */
const slug = z
  .string()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'A slug is lowercase words joined by single hyphens: "case-study-one".',
  );

/**
 * One line about the entry, thirteen words at most.
 *
 * The same line appears on the card, the row, the 404 and Next, so it has to
 * read in all four. The canvas's content rule 06 said twelve; Dimitar's own
 * lines for Yettel and both notes run to thirteen, so the limit follows the
 * copy (December 2026).
 */
const line = z
  .string()
  .refine(
    (text) => text.trim().split(/\s+/).length <= 13,
    'A line is thirteen words at the outside — it has to fit on a card and in a row.',
  );

/** Where a renamed entry used to live, so the old address still works (§4). */
const redirectsFrom = z.array(slug).default([]);

const seo = z
  .object({
    title: z.string().optional(),
    description: z.string().optional(),
    shareImage: z.string().optional(),
  })
  .default({});

/** An entry's place in its list. Numbers and Next are read off this, never typed. */
const order = z.number().int().nonnegative();

/* ── singletons ──────────────────────────────────────────────────────── */

/**
 * One JSON object, not a list. The parser gives it a fixed id, so it is read
 * with getEntry('settings', 'settings'). Keeping it in a collection rather
 * than importing the JSON means the schema runs at build time and a typo
 * fails the build instead of the page.
 */
const singleton = (path: string, id: string) =>
  file(path, { parser: (text) => ({ [id]: JSON.parse(text) as Record<string, unknown> }) });

const settings = defineCollection({
  loader: singleton('src/content/settings.json', 'settings'),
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
          order,
          /** Which section a deeper page belongs to, e.g. /work/x → work. */
          key: z.string(),
        }),
      )
      .min(1),
    email: z.email(),
    profiles: z
      .array(z.object({ label: z.string(), url: z.url(), kind: z.enum(['external', 'file']) }))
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

/** A section's label and the muted note beside it. Both are SectionHead's props. */
const head = z.object({ label: z.string(), note: z.string().optional() });

const pages = defineCollection({
  /*
   * The id is the file's name as written. The loader would otherwise slugify
   * it, turning notFound.json into "not-found" — and CLAUDE.md §5 names these
   * files, so the file name is the contract, not something derived from it.
   */
  loader: glob({
    pattern: '*.json',
    base: 'src/content/pages',
    generateId: ({ entry }) => entry.replace(/\.json$/, ''),
  }),
  schema: z.object({
    ...state,
    seo,
    /* Home ------------------------------------------------------------- */
    hero: z
      .object({
        /*
         * The hero line in two tones: the parts marked `quiet` are muted, the
         * rest is ink. Which words those are is content; what the two tones
         * look like is not (§3.1).
         */
        parts: z.array(z.object({ text: z.string(), quiet: z.boolean().default(false) })).min(1),
        note: z.string().optional(),
      })
      .optional(),
    /*
     * The closing line, as a sentence in pieces. A piece is either fixed
     * words or a slot: a list of words that take the same place in turn. The
     * first word of each slot is the line as written, which is what the page
     * says before any script runs and what it keeps under reduced motion.
     *
     * Every word is content. How a slot swaps — and that it swaps at all —
     * is not (§3.1).
     */
    cta: z
      .object({
        parts: z
          .array(
            z.union([
              z.object({ text: z.string() }),
              z.object({ words: z.array(z.string()).min(1) }),
            ]),
          )
          .min(1),
        note: z.string().optional(),
      })
      .optional(),
    heads: z.record(z.string(), head).default({}),
    /* Info -------------------------------------------------------------- */
    /* The line under the photographs, and where the rest of them are. */
    outside: z
      .object({
        statement: z.string(),
        link: z.object({ label: z.string(), href: z.string() }).optional(),
      })
      .optional(),
    found: z
      .object({
        /* Each `found` word turns from muted to ink in sequence, in view. */
        parts: z.array(z.object({ text: z.string(), found: z.boolean().default(false) })).min(1),
        name: z.string(),
        role: z.string(),
      })
      .optional(),
    threeSquares: z
      .object({
        /* One phrase per overlap: three pairs, then all three at once. */
        phrases: z.object({
          designSystems: z.string(),
          systemsTechnology: z.string(),
          designTechnology: z.string(),
          all: z.string(),
        }),
        statement: z.string(),
        /*
         * What the line under the statement reads, for each of the four
         * arrangements the squares can be in. These are the island's real
         * states, read off the overlaps — not moods, so there is no line for
         * "being dragged": while a square moves, the line says what the
         * arrangement is at that moment.
         */
        states: z.object({
          all: z.string(),
          twoPairs: z.string(),
          onePair: z.string(),
          none: z.string(),
        }),
      })
      .optional(),
    /* 404 ---------------------------------------------------------------- */
    title: z.string().optional(),
    message: z.string().optional(),
  }),
});

/* ── collections ─────────────────────────────────────────────────────── */

const pieceTypes = defineCollection({
  loader: file('src/content/pieceTypes.json'),
  schema: z.object({ name: z.string(), order }),
});

const caseStudies = defineCollection({
  /* A folder each, because a case study brings its own components and media. */
  loader: glob({ pattern: '*/index.mdx', base: 'src/content/caseStudies' }),
  schema: ({ image }) =>
    z.object({
      ...state,
      slug,
      title: z.string(),
      order,
      redirectsFrom,
      seo,
      years: z.string(),
      /** What kind of work it was: "Campaign", "Identity", "Product". */
      kind: z.string(),
      role: z.string(),
      line,
      /** The closing line of the page: what the work taught. */
      lesson: z.string(),
      cover: z.object({
        poster: image(),
        /** A short muted loop the poster turns into when pointed at. */
        clip: z.string().optional(),
        alt: z.string(),
        /** Behind a cover that does not fill its box. */
        backdrop: z.string().optional(),
      }),
      /*
       * A case study's own brand colours. These are content, not tokens (§6.2)
       * — they belong to the client, not to the site — and reach the page only
       * as --case-fill and --case-edge.
       */
      colours: z.object({
        fill: z.string(),
        edgeOnLight: z.string(),
        edgeOnDark: z.string(),
        /* Text on the fill, when the light edge cannot be it. */
        onFill: z.string().optional(),
        /* The brand as text and thin lines, per theme; the edges stand in when absent. */
        inkOnLight: z.string().optional(),
        inkOnDark: z.string().optional(),
      }),
      /*
       * How the body is set. `prose` is running text, and the page wraps it in
       * Prose so markdown lands on the type scale. `sections` is a body that
       * composes its own labelled sections, each placing its own type, so
       * nothing around it may restyle its paragraphs.
       */
      body: z.enum(['prose', 'sections']).default('prose'),
      /*
       * Whether CaseEnd opens with every case study's lesson. A body that
       * closes on its own lesson hides the list, so the page does not end twice.
       */
      learned: z.enum(['show', 'hide']).default('show'),
      pieces: z.array(reference('pieces')).default([]),
      notes: z.array(reference('notes')).default([]),
    }),
});

const notes = defineCollection({
  loader: glob({ pattern: '*.mdx', base: 'src/content/notes' }),
  schema: z.object({
    ...state,
    slug,
    title: z.string(),
    redirectsFrom,
    seo,
    date: z.coerce.date(),
    line,
    tags: z.array(z.string()).default([]),
    /* One related thing at the end, a case study or another note. */
    relatedCase: reference('caseStudies').optional(),
    relatedNote: reference('notes').optional(),
  }),
});

const pieces = defineCollection({
  loader: glob({ pattern: '*.json', base: 'src/content/pieces' }),
  schema: ({ image }) =>
    z.object({
      ...state,
      slug,
      title: z.string(),
      order,
      redirectsFrom,
      seo,
      client: z.string(),
      type: reference('pieceTypes'),
      year: z.string(),
      line: line.optional(),
      /** What it was made as: "Film", "Still", "Social". */
      formats: z.array(z.string()).default([]),
      tools: z.array(reference('tools')).default([]),
      slides: z
        .array(
          z.object({
            media: image(),
            /** A muted loop in place of the still, for a slide that moves. */
            clip: z.string().optional(),
            alt: z.string(),
            ratio: z.string().optional(),
          }),
        )
        .min(1, 'A piece is its slides. One at the very least.'),
      caseStudy: reference('caseStudies').optional(),
    }),
});

const roles = defineCollection({
  loader: glob({ pattern: '*.json', base: 'src/content/roles' }),
  schema: z.object({
    ...state,
    title: z.string(),
    place: z.string(),
    /*
     * A role may be undated. One of Dimitar's is: the canvas gives the move
     * from design support to video and automation at Storytel as a change of
     * role, not a change of year, and writing a year to satisfy the schema
     * would be inventing one.
     */
    years: z.string().optional(),
    text: z.string(),
    links: z
      .array(
        z.object({
          label: z.string(),
          href: z.string(),
          kind: z.enum(['internal', 'external', 'file']),
        }),
      )
      .default([]),
    order,
    caseStudies: z.array(reference('caseStudies')).default([]),
  }),
});

const tools = defineCollection({
  loader: glob({ pattern: '*.json', base: 'src/content/tools' }),
  schema: z.object({
    ...state,
    name: z.string(),
    /** Which list it belongs to: "Design", "Motion", "Code". */
    group: z.string(),
    /** Inline SVG, drawn in currentColor so it takes the theme. */
    mark: z.string().optional(),
    order,
  }),
});

const photographs = defineCollection({
  loader: glob({ pattern: '*.json', base: 'src/content/photographs' }),
  schema: ({ image }) =>
    z.object({
      ...state,
      image: image(),
      alt: z.string(),
      /** Which set it belongs to, so the strip can be grouped. */
      series: z.string(),
      link: z.url().optional(),
      order,
    }),
});

export const collections = {
  settings,
  pages,
  pieceTypes,
  caseStudies,
  notes,
  pieces,
  roles,
  tools,
  photographs,
};
