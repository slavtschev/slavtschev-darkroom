/**
 * Token build.  tokens/**.json  ->  src/styles/tokens.css
 *                               ->  src/lib/tokens.ts
 *
 * Both outputs are generated. Never edit them; edit the JSON and run `npm run tokens`.
 * tokens/README.md explains the tiers and what each file is for.
 *
 * What this adds on top of plain Style Dictionary
 * -----------------------------------------------
 *   $type: "fluid"       a type size as { min, max }. Becomes a clamp() that hits
 *                        min at 390px and max at 1440px, computed here so no
 *                        component ever hand-writes one (CLAUDE.md §6.2).
 *   $type: "fluidSpace"  a space as { min, max, preferred }.
 *   $type: "typography"  expands to -family, -size, -line-height, -weight,
 *                        -tracking (and -transform where set).
 *   $type: "transition"  expands to -duration, -easing.
 *   $type: "raw"         written through verbatim: a value that is CSS, not a scalar.
 *
 * Why one dictionary per block
 * ----------------------------
 * A mode and a direction redefine paths the semantic tier already owns
 * (`color.surface` is declared three times across the tree). Style Dictionary keeps
 * one token per path, so loading the base and the overrides together would let the
 * last file win and the default direction would lose those tokens altogether.
 * Instead each block gets its own dictionary: the base tokens for references to
 * resolve against, plus one override file, and we emit only what that file declared.
 */

import { readdir, mkdir, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import StyleDictionary from 'style-dictionary';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

/** The two widths every fluid scale is measured between (CLAUDE.md §9). */
const VIEWPORT_MIN = 390;
const VIEWPORT_MAX = 1440;

/**
 * The width at which the design stops growing: the frame, plus a side margin
 * on each side of it. Past here `grid.side` takes over from `grid.side-base`
 * and the content column is pinned at `grid.frame`, so nothing but the
 * margins changes however wide the screen gets.
 *
 * Every fluid scale runs on the slope its 390 and 1440 values set, and used
 * to stop at 1440 — which left a 1920 screen showing 1440-sized type in a
 * wider column. It now carries that same slope on to this width before it
 * clamps, so the whole system reaches full size exactly when the frame does.
 * Read from the tokens rather than written down, because §2 says the frame
 * may change and must stay one token.
 */
const VIEWPORT_CAP = readFrameWidth();

function readFrameWidth() {
  const px = (value) => Number(String(value).replace('px', ''));
  const size = JSON.parse(readFileSync(join(here, 'primitives/size.json'), 'utf8')).size;
  const grid = JSON.parse(readFileSync(join(here, 'semantic/grid.json'), 'utf8')).grid;

  const ref = /^\{([^{}]+)\}$/;
  const resolve = (value) => {
    const found = ref.exec(String(value).trim());
    if (!found) return px(value);
    const key = String(found[1]).split('.').slice(1).join('.');
    return px(size[key].$value);
  };

  /*
   * The frame is the whole layout box, side margins included — not the
   * content width. The design grows until the window reaches it, and past
   * it only the margins do. At a 1920 frame a 1920 window has 48px margins
   * and 1824px of content, with type and spacing grown to match.
   */
  return resolve(grid.frame.$value);
}

/** Browser default font size, used only to express px references in rem. */
const ROOT_FONT_SIZE = 16;

/**
 * Lengths at or below this many px stay in device pixels: hairlines, focus rings
 * and the 3px arrow nudge are meant to be crisp, not to grow with the type.
 */
const DEVICE_PX_LIMIT = 4;

const BASE = ['tokens/primitives/*.json', 'tokens/semantic/*.json'];

// ---------------------------------------------------------------------------
// numbers
// ---------------------------------------------------------------------------

const round = (n, places = 4) => Number(n.toFixed(places));

/** Accepts px, rem or a bare number — a transitive transform may already have run. */
function toPx(value) {
  if (typeof value === 'number') return value;
  const text = String(value).trim();
  const px = /^(-?[\d.]+)px$/.exec(text);
  if (px) return Number(px[1]);
  const r = /^(-?[\d.]+)rem$/.exec(text);
  if (r) return Number(r[1]) * ROOT_FONT_SIZE;
  const bare = /^(-?[\d.]+)$/.exec(text);
  if (bare) return Number(bare[1]);
  throw new Error(`Expected a length in px or rem, got "${value}"`);
}

/** px -> rem, so type and spacing still answer to the reader's own font size. */
const rem = (px) => `${round(px / ROOT_FONT_SIZE)}rem`;

/**
 * A clamp() on the line through (VIEWPORT_MIN, min) and (VIEWPORT_MAX, max),
 * held at `min` below and carried on to VIEWPORT_CAP above.
 *
 * The pair in the token is the design: the value at 390 and the value at
 * 1440. The ceiling is not a third number to choose — it is where that same
 * line has got to by the time the frame fills the screen, so a style that
 * barely grows across the fluid range (Text, 17 to 18) barely grows past it
 * either, and one that climbs (Title, 36 to 88) keeps climbing.
 */
function fluidClamp(minPx, maxPx) {
  if (minPx === maxPx) return rem(minPx);
  const slope = ((maxPx - minPx) / (VIEWPORT_MAX - VIEWPORT_MIN)) * 100; // vw
  const intercept = minPx - (slope / 100) * VIEWPORT_MIN;
  const ceiling = intercept + (slope / 100) * VIEWPORT_CAP;
  const preferred =
    round(intercept) === 0 ? `${round(slope)}vw` : `calc(${rem(intercept)} + ${round(slope)}vw)`;
  return `clamp(${rem(minPx)}, ${preferred}, ${rem(round(ceiling, 2))})`;
}

// ---------------------------------------------------------------------------
// preprocessor: expand the composite types
// ---------------------------------------------------------------------------

const TYPOGRAPHY_PARTS = {
  family: ['family', 'fontFamily'],
  size: ['size', 'dimension'],
  lineHeight: ['line-height', 'number'],
  weight: ['weight', 'fontWeight'],
  tracking: ['tracking', 'dimension'],
  transform: ['transform', 'other'],
};

const TRANSITION_PARTS = {
  duration: ['duration', 'duration'],
  easing: ['easing', 'cubicBezier'],
  delay: ['delay', 'duration'],
};

function expandComposite(token, parts) {
  const out = {};
  if (token.$description) out.$description = token.$description;
  for (const [key, [suffix, type]] of Object.entries(parts)) {
    const value = token.$value[key];
    if (value === undefined) continue;
    out[suffix] = { $type: type, $value: value };
  }
  return out;
}

StyleDictionary.registerPreprocessor({
  name: 'expand/composites',
  preprocessor: (slice) => {
    const walk = (node) => {
      if (node === null || typeof node !== 'object' || Array.isArray(node)) return node;
      if ('$value' in node) {
        if (node.$type === 'typography') return expandComposite(node, TYPOGRAPHY_PARTS);
        if (node.$type === 'transition') return expandComposite(node, TRANSITION_PARTS);
        return node;
      }
      const out = {};
      for (const [key, child] of Object.entries(node)) {
        out[key] = key.startsWith('$') ? child : walk(child);
      }
      return out;
    };
    return walk(slice);
  },
});

// ---------------------------------------------------------------------------
// transforms
//
// The fluid transforms must see their own { min, max } object, so they are not
// transitive: `value/px-to-rem` would otherwise rewrite the referenced primitive
// out from under them.
// ---------------------------------------------------------------------------

StyleDictionary.registerTransform({
  name: 'value/fluid',
  type: 'value',
  transitive: true,
  filter: (token) => token.$type === 'fluid',
  transform: (token) => {
    /* Keep the ends: once this returns, $value is the curve and they are gone. */
    token.ends = { min: toPx(token.$value.min), max: toPx(token.$value.max) };
    return fluidClamp(token.ends.min, token.ends.max);
  },
});

StyleDictionary.registerTransform({
  name: 'value/fluid-space',
  type: 'value',
  transitive: true,
  filter: (token) => token.$type === 'fluidSpace',
  transform: (token) => {
    /*
     * Leave `max` out and the ceiling is computed: where the slope has got
     * to by the time the frame fills the window, exactly as the type ramp's
     * is, so changing the frame moves it. Write a `max` to cap it earlier.
     * `grid.side-base` does: it must stop at 48, because the content width
     * inside the frame is the frame less two of them.
     */
    const min = toPx(token.$value.min);
    let max;
    if (token.$value.max === undefined) {
      const vw = Number(String(token.$value.preferred).replace('vw', ''));
      if (!Number.isFinite(vw)) {
        throw new Error(`${token.path.join('.')}: preferred must be a vw value`);
      }
      max = Math.max(min, round((vw / 100) * VIEWPORT_CAP, 2));
    } else {
      max = toPx(token.$value.max);
    }
    token.ends = { min, max };
    return `clamp(${rem(token.ends.min)}, ${token.$value.preferred}, ${rem(token.ends.max)})`;
  },
});

StyleDictionary.registerTransform({
  name: 'value/cubic-bezier',
  type: 'value',
  transitive: true,
  filter: (token) => token.$type === 'cubicBezier' && Array.isArray(token.$value),
  transform: (token) => `cubic-bezier(${token.$value.map((n) => round(n, 3)).join(', ')})`,
});

StyleDictionary.registerTransform({
  name: 'value/px-to-rem',
  type: 'value',
  transitive: true,
  filter: (token) =>
    token.$type === 'dimension' && typeof token.$value === 'string' && token.$value.endsWith('px'),
  transform: (token) => {
    const px = toPx(token.$value);
    return Math.abs(px) <= DEVICE_PX_LIMIT ? token.$value : rem(px);
  },
});

StyleDictionary.registerTransform({
  name: 'value/font-family',
  type: 'value',
  transitive: true,
  filter: (token) => token.$type === 'fontFamily',
  transform: (token) => (Array.isArray(token.$value) ? token.$value.join(', ') : token.$value),
});

const TRANSFORMS = [
  'name/kebab',
  'value/fluid',
  'value/fluid-space',
  'value/cubic-bezier',
  'value/px-to-rem',
  'value/font-family',
];

// ---------------------------------------------------------------------------
// one dictionary, one block
// ---------------------------------------------------------------------------

/** Walk the nested export into a flat, ordered list of tokens. */
function flatten(node, out = []) {
  if (node === null || typeof node !== 'object') return out;
  if ('$value' in node && typeof node.name === 'string') {
    out.push(node);
    return out;
  }
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith('$')) continue;
    flatten(child, out);
  }
  return out;
}

/**
 * @param {string[]} source  globs or paths, base first
 * @param {(token: object) => boolean} keep  which of the resulting tokens to emit
 *
 * Collision warnings are off: a mode or a direction redefining a semantic path
 * *is* the mechanism, so every override would report one. A broken reference,
 * which is always a mistake, still throws.
 */
async function tokensFor(source, keep = () => true) {
  const sd = new StyleDictionary({
    source,
    preprocessors: ['expand/composites'],
    log: {
      verbosity: 'silent',
      warnings: 'disabled',
      errors: { brokenReferences: 'throw' },
    },
    platforms: { css: { transforms: TRANSFORMS, files: [] } },
  });
  await sd.hasInitialized;
  return flatten(await sd.exportPlatform('css')).filter(keep);
}

const declaredIn = (file) => (token) =>
  String(token.filePath ?? '')
    .replace(/\\/g, '/')
    .endsWith(file);

async function directionNames() {
  const dir = join(root, 'tokens/directions');
  if (!existsSync(dir)) return [];
  return (await readdir(dir))
    .filter((f) => f.endsWith('.json'))
    .map((f) => basename(f, '.json'))
    .sort();
}

// ---------------------------------------------------------------------------
// output
// ---------------------------------------------------------------------------

const HEADER = [
  '/*',
  ' * Generated by tokens/build.mjs. Do not edit.',
  ' * Edit the JSON under tokens/ and run `npm run tokens`.',
  ' *',
  ' * :root is the default direction, in light. A mode or a direction block holds',
  ' * only what its own file redefines — never a copy of the system.',
  ' */',
].join('\n');

/*
 * A fluid token is a curve, and sometimes a component needs the curve's ends
 * rather than the curve: the Home hero fits its line to the column, and has to
 * know how small and how large it is allowed to end up. So every fluid token
 * also publishes `-min` and `-max`. Nothing else has to know the arithmetic,
 * and no component has to reach for a primitive to find the bottom of a scale.
 */
function endsOf(token) {
  const ends = token.ends;
  if (!ends) return [];
  return [
    [`${token.name}-min`, ends.min],
    [`${token.name}-max`, ends.max],
  ].map(([name, px]) => [name, px === 0 ? '0' : rem(px)]);
}

/**
 * A token whose whole value is one reference — `"$value": "{color.raised}"` —
 * is emitted as `var(--color-raised)`, not as the colour that reference
 * resolved to at build time.
 *
 * This is what makes a component dial follow the theme. A dark block overrides
 * --color-raised and nothing else; a dial that had been flattened to #F5F5F5
 * would keep the light value under every theme and every direction, which
 * defeats the tier (CLAUDE.md §6.1, §6.3).
 *
 * Only a bare reference is kept. Anything computed — a fluid clamp, an
 * expanded composite part, a value with text around the reference — has no
 * single variable to point at, so it is emitted as it resolved.
 *
 * @param {Set<string>} declared  names emitted in :root; a reference to
 *   anything else would be a var() pointing at nothing.
 */
function valueOf(token, declared) {
  const original = token.original?.$value;
  if (typeof original !== 'string') return token.$value;

  const reference = /^\{([^{}]+)\}$/.exec(original.trim());
  if (!reference) return token.$value;

  const name = reference[1].split('.').join('-');
  return declared.has(name) ? `var(--${name})` : token.$value;
}

/*
 * A token that reads a --local-* property (a case study's colours, which
 * content sets on the element that carries them) cannot be resolved on :root:
 * a var() is resolved where it is declared, and :root has no case study, so
 * it would be empty for every element below it. These are declared on every
 * element instead, each resolving against the colours it inherits.
 *
 * Which theme is in force still has to reach them, and a theme is a nearest-
 * ancestor matter: a light subtree inside a dark page. So the theme blocks set
 * two switches that inherit like any other property, and a late token reads
 * through them. A switch set to `initial` is unset, so its fallback — that
 * theme's value — is used; set to nothing, it substitutes nothing.
 */
const isLate = (t) => String(t.$value).includes('var(--local-');

function switches(mode) {
  return mode === 'dark'
    ? ['    --when-light: ;', '    --when-dark: initial;']
    : ['    --when-light: initial;', '    --when-dark: ;'];
}

function lateBlock(base, dark) {
  const darkByName = new Map(dark.map((t) => [t.name, t]));
  const lines = base.filter(isLate).map((t) => {
    const light = String(t.$value);
    const other = darkByName.has(t.name) ? String(darkByName.get(t.name).$value) : light;
    const value =
      other === light ? light : `var(--when-light, ${light}) var(--when-dark, ${other})`;
    return `    --${t.name}: ${value};`;
  });
  if (lines.length === 0) return [];
  return [
    '',
    "  /* Read a case study's own colours, so resolved on each element that inherits them. */",
    '  * {',
    ...lines,
    '  }',
  ];
}

function cssBlock(selector, note, tokens, declared = new Set(), extra = []) {
  tokens = tokens.filter((t) => !isLate(t));
  if (tokens.length === 0 && extra.length === 0) return [];
  const lines = [...extra];
  for (const t of tokens) {
    lines.push(`    --${t.name}: ${valueOf(t, declared)};`);
    for (const [name, value] of endsOf(t)) lines.push(`    --${name}: ${value};`);
  }
  return ['', `  /* ${note} */`, `  ${selector} {`, ...lines, '  }'];
}

function writeTs(tokens) {
  const byName = new Map(tokens.map((t) => [t.name, t]));
  const read = (name) => {
    const token = byName.get(name);
    if (!token) throw new Error(`tokens.ts wants --${name}, which does not exist`);
    return String(token.$value);
  };
  const ms = (name) => Number(read(name).replace('ms', ''));
  const num = (name) => Number(read(name));
  /* '4 / 3' as a number, for a script that compares shapes. */
  const ratio = (name) => {
    const [w, h] = read(name).split('/').map(Number);
    return Math.round((w / h) * 10000) / 10000;
  };
  const px = (name) => {
    const value = read(name);
    return value.endsWith('rem')
      ? Math.round(parseFloat(value) * ROOT_FONT_SIZE)
      : parseFloat(value);
  };
  const motion = (name) =>
    `{ duration: ${ms(`motion-${name}-duration`)}, easing: '${read(`motion-${name}-easing`)}' }`;

  return `// Generated by tokens/build.mjs. Do not edit.
// Edit the JSON under tokens/ and run \`npm run tokens\`.
//
// Islands read their timings and geometry from here rather than from computed
// CSS, so a token change reaches the script and the stylesheet together
// (CLAUDE.md §7, island rules).

/** Durations in milliseconds, with the curve each one runs on. */
export const motion = {
  quick: ${motion('quick')},
  settle: ${motion('settle')},
  swap: ${motion('swap')},
  page: ${motion('page')},
  rise: ${motion('rise')},
  /** Between the members of a sequence. */
  stagger: ${ms('motion-stagger')},
  /** Before a rise begins. */
  delay: ${ms('motion-delay')},
  /** How far a rising block travels, in px. */
  riseDistance: ${px('motion-rise-distance')},
  /** How far a link's arrow moves on hover or focus, in px. */
  nudge: ${px('motion-nudge')},
} as const;

/** Viewport widths in px. Chrome and page layout only — components use container queries. */
export const breakpoint = {
  sm: ${px('bp-sm')},
  lg: ${px('bp-lg')},
  gridWide: ${px('bp-grid-wide')},
  frame: ${px('bp-frame')},
} as const;

export const grid = { columns: ${num('grid-columns')} } as const;

/** The phone menu's own staging, in milliseconds. */
export const menu = {
  /** The panel arriving, before any row moves. */
  fade: ${ms('menu-fade')},
  /** Between one row arriving and the next. */
  stagger: ${ms('menu-stagger')},
  /** A row's hairline drawing itself from the left. */
  draw: ${ms('menu-draw')},
} as const;

/** The piece viewer's layer, in milliseconds. */
export const viewer = {
  /** The sheet fading and shrinking away as it closes. */
  close: ${ms('viewer-close')},
} as const;

/** The Home hero's intro, in milliseconds. */
export const pad = {
  /** From the pads being seen to the example line starting. */
  wait: ${ms('pad-intro-wait')},
  /** The example line drawing itself, the snapped line following. */
  draw: ${ms('pad-intro-draw')},
  /** From the line finishing to the pen resting at its end. */
  rest: ${ms('pad-intro-rest')},
} as const;

/** The Info hero's words being found, in milliseconds. */
export const found = {
  /** From the passage being seen to its first word. */
  wait: ${ms('found-wait')},
  /** Between one word and the next. */
  step: ${ms('found-step')},
} as const;

/** The closing invitation's timing, in milliseconds. */
export const cta = {
  /** How long a word stays, whole. */
  hold: ${ms('cta-hold')},
  /** The same, the first time round. */
  holdFirst: ${ms('cta-hold-first')},
  /** One change of word, whole: the slot's glide to the new width. */
  swap: ${ms('cta-swap')},
} as const;

/** Sizes an island computes geometry from, in px. */
export const size = {
  /** The mark that means "selected". */
  square: ${px('square-size')},
  /** The pen over the drawing pad. */
  pen: ${px('cursor-pen-size')},
  /** From the point of the pen to its label. */
  penGap: ${px('cursor-tag-offset')},
} as const;

/** A cover's loop, in milliseconds. */
export const media = {
  /** Fading in over the poster, and out again. */
  fade: ${ms('media-fade')},
} as const;

/** How a piece sits in its card's cover. */
export const piece = {
  /** The cover's own shape, width over height. */
  frame: ${ratio('card-ratio-piece')},
  /** At least this wide, it fills the cover's width with no mat. */
  wide: ${num('card-piece-wide')},
} as const;

/** The Yettel case study's stages, in milliseconds. */
export const yettel = {
  /** How long the template stage shows one format. */
  tick: ${ms('yettel-tick')},
  /** The ad box travelling to the next format's size. */
  glide: { duration: ${ms('yettel-glide-duration')}, easing: '${read('yettel-glide-easing')}' },
  /** The next ad fading in, and how long it waits for the box. */
  fadeIn: ${ms('yettel-fade-in')},
  fadeOut: ${ms('yettel-fade-out')},
  fadeWait: ${ms('yettel-fade-wait')},
  fadeWaitShort: ${ms('yettel-fade-wait-short')},
  /** A stage or callout swapping its content, and the lag between its parts. */
  swap: { duration: ${ms('yettel-swap-duration')}, easing: '${read('yettel-swap-easing')}' },
  swapLag: ${ms('yettel-swap-lag')},
  /** The template stage's room around the ad box, in px, as the stylesheet fits it. */
  trade: {
    side: ${px('yettel-trade-side')},
    sideNarrow: ${px('yettel-trade-side-narrow')},
    top: ${px('yettel-trade-top')},
    bottom: ${px('yettel-trade-bottom')},
    /** Below this stage width the side room is the narrow one. */
    tight: ${px('yettel-trade-tight-stage')},
  },
} as const;

/** The Storytel case study's islands, in milliseconds and px. */
export const storytel = {
  /** The work stage zooming out by itself: how much of it must be in view, and for how long. */
  work: { seen: ${num('storytel-work-seen')}, wait: ${ms('storytel-work-wait')} },
  /** The side on screen fading out before the other rises in. */
  swapOut: ${ms('storytel-swap-out-duration')},
  /** After a flip, where the intro's bottom edge comes to rest above the window. */
  switchRest: ${px('storytel-switch-rest')},
} as const;

/** The three squares' stage: shares of a square's side, and sizes in px. */
export const three = {
  side: ${num('three-side-share')},
  sidePhone: ${num('three-side-share-phone')},
  sideMost: ${px('three-side-most')},
  sideMostPhone: ${px('three-side-most-phone')},
  tall: ${num('three-tall')},
  tallPhone: ${num('three-tall-phone')},
  cut: ${num('three-cut')},
  cutPhone: ${num('three-cut-phone')},
  open: ${num('three-open')},
  openPhone: ${num('three-open-phone')},
  nameClear: ${px('three-name-clear')},
  phrase: {
    share: ${num('three-phrase-share')},
    least: ${px('three-phrase-least')},
    most: ${px('three-phrase-most')},
    leading: ${num('three-phrase-leading')},
  },
  inset: {
    share: ${num('three-inset-share')},
    least: ${px('three-inset-least')},
    most: ${px('three-inset-most')},
  },
} as const;

/** A dragged square settles on a grid of 1/snap of its own side. */
export const snap = ${num('overlap-snap')} as const;

/** The reference widths every fluid scale is measured between. */
export const viewport = { min: ${VIEWPORT_MIN}, max: ${VIEWPORT_MAX} } as const;

export type MotionName = 'quick' | 'settle' | 'swap' | 'page' | 'rise';
`;
}

/**
 * What /system renders. Generated with the CSS so the style guide can never
 * drift from the tokens: every token is listed, with the description from its
 * own JSON file and its value in each mode (CLAUDE.md §6.1).
 */
function manifest({ base, dark, directions }) {
  const darkByName = new Map(dark.map((t) => [t.name, t.$value]));

  const tierOf = (token) => {
    const file = String(token.filePath ?? '').replace(/\\/g, '/');
    if (file.includes('/primitives/')) return 'primitive';
    if (file.includes('/components.json')) return 'component';
    return 'semantic';
  };

  return {
    viewport: { min: VIEWPORT_MIN, max: VIEWPORT_MAX },
    directions: directions.map((d) => d.name),
    tokens: base.map((token) => ({
      name: token.name,
      path: token.path,
      group: token.path[0],
      tier: tierOf(token),
      type: token.$type ?? 'other',
      value: String(token.$value),
      dark: darkByName.has(token.name) ? String(darkByName.get(token.name)) : null,
      description: token.$description ?? null,
      file: String(token.filePath ?? '').replace(/\\/g, '/'),
    })),
  };
}

// ---------------------------------------------------------------------------

async function build() {
  const base = await tokensFor(BASE);

  const dark = await tokensFor(
    [...BASE, 'tokens/modes/dark.json'],
    declaredIn('tokens/modes/dark.json'),
  );

  const directions = await directionNames();
  const directionBlocks = [];
  for (const name of directions) {
    const file = `tokens/directions/${name}.json`;
    directionBlocks.push({
      name,
      tokens: await tokensFor([...BASE, file], declaredIn(file)),
    });
  }

  /*
   * Light is the default, so :root already carries it — but only for the whole
   * document. Writing it out again under [data-theme="light"] lets a light
   * subtree sit inside a dark page, which is how /system shows both themes at
   * once and is a fair test that the theme attribute composes in both
   * directions. It is derived from :root, never hand-written, so the two can
   * never disagree.
   */
  const baseByName = new Map(base.map((t) => [t.name, t]));
  const light = dark.map((t) => baseByName.get(t.name)).filter((t) => t !== undefined);

  const missing = dark.filter((t) => !baseByName.has(t.name));
  if (missing.length > 0) {
    throw new Error(
      `tokens/modes/dark.json redefines ${missing
        .map((t) => `--${t.name}`)
        .join(
          ', ',
        )}, which the semantic tier does not declare. A mode overrides; it does not introduce.`,
    );
  }

  /* Every name :root declares — what a reference is allowed to point at. */
  const declared = new Set(base.flatMap((t) => [t.name, ...endsOf(t).map(([n]) => n)]));

  const css = [
    HEADER,
    '',
    '@layer tokens {',
    ...cssBlock(
      ':root',
      'Primitives, semantic roles and component dials — the default direction, in light.',
      base,
      declared,
      switches('light'),
    ),
    ...cssBlock(
      '[data-theme="light"]',
      'Light, stated rather than inherited, so a light subtree can sit inside a dark page. Derived from :root.',
      light,
      declared,
      switches('light'),
    ),
    ...cssBlock('[data-theme="dark"]', 'Semantic colour only.', dark, declared, switches('dark')),
    /*
     * The same dark block again, for a machine asking for dark where no
     * choice has been made — and, crucially, where no script has run. With
     * JavaScript off the inline <head> script never runs either, and without
     * this a visitor on a dark system would be handed a light page (§3.5,
     * §6.3). The attribute, when it is there, still wins: it is the visitor
     * having said so.
     */
    '',
    '  @media (prefers-color-scheme: dark) {',
    ...cssBlock(
      ':root:not([data-theme="light"], [data-theme="dark"])',
      'Dark because the machine asked, and nobody has overruled it.',
      dark,
      new Set(),
      switches('dark'),
    ).map((line) => (line === '' ? line : '  ' + line)),
    '  }',
    ...lateBlock(base, dark),
    ...directionBlocks.flatMap((d) =>
      cssBlock(`[data-direction="${d.name}"]`, `Direction: ${d.name}.`, d.tokens, declared),
    ),
    '}',
    '',
  ].join('\n');

  await mkdir(join(root, 'src/styles'), { recursive: true });
  await mkdir(join(root, 'src/lib'), { recursive: true });
  await writeFile(join(root, 'src/styles/tokens.css'), css, 'utf8');
  await writeFile(join(root, 'src/lib/tokens.ts'), writeTs(base), 'utf8');
  await writeFile(
    join(root, 'src/lib/token-manifest.json'),
    JSON.stringify(manifest({ base, dark, directions: directionBlocks }), null, 2) + '\n',
    'utf8',
  );

  const summary = [
    `:root ${base.length}`,
    `light·dark ${light.length}·${dark.length}`,
    ...directionBlocks.map((d) => `${d.name} ${d.tokens.length}`),
  ].join('  ·  ');
  console.log(`tokens  ${summary}`);
}

await build();
