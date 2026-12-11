/**
 * What is still placeholder, and what is wrong with it (CLAUDE.md §8).
 *
 *   npm run report:placeholders
 *
 * Two different things are reported, and the difference matters:
 *
 *   · `placeholder: true` — the entry says it is not finished. Expected while
 *     the site is being built; a list to work through.
 *   · a bracket in a `live` entry that does not say it is a placeholder —
 *     a bug. The canvas's content rule 05: "a bracket on the live site is a
 *     bug". This is how one gets caught before it ships.
 *
 * With --strict it exits non-zero if anything in the second group exists, or
 * if any `live` entry is still marked placeholder. That is what a production
 * build runs.
 */
import { readFile, readdir } from 'node:fs/promises';
import { argv, exit } from 'node:process';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

/* fileURLToPath, not .pathname: a path with a space stays percent-encoded. */
const CONTENT = fileURLToPath(new URL('../src/content/', import.meta.url));
const STRICT = argv.includes('--strict');

/** Anything in square brackets that is not a markdown link or an empty array. */
const BRACKET = /\[[^\]\n]+\](?!\()/;

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (/\.(json|mdx?)$/.test(entry.name)) yield path;
  }
}

/** Frontmatter or JSON, read loosely: this is a report, not a validator. */
function readState(source) {
  const placeholder = /(^|\n)\s*["']?placeholder["']?\s*:\s*true/.test(source);
  const live = /(^|\n)\s*["']?status["']?\s*:\s*["']?live["']?/.test(source);
  return { placeholder, live };
}

/**
 * Where the bracket is, or null.
 *
 * A bracket only counts inside a piece of copy. JSON is parsed and its string
 * values are read, because the source text of a perfectly good entry is full
 * of brackets that are JSON's own: `"words": ["design", "draw"]` is an array,
 * not an unwritten line. The line scan that came first called that a bug the
 * moment Home's copy went in.
 *
 * MDX has no such structure to lean on, so it is still read by the line — but
 * a frontmatter array (`tags: ['one', 'two']`) is skipped for the same reason.
 */
function findBracket(path, source) {
  const at = (text) => {
    const lines = source.split('\n');
    const i = lines.findIndex((line) => line.includes(text));
    return { line: i + 1, text: (i >= 0 ? lines[i] : text).trim() };
  };

  if (path.endsWith('.json')) {
    let data;
    try {
      data = JSON.parse(source);
    } catch {
      return BRACKET.test(source) ? at(BRACKET.exec(source)[0]) : null;
    }
    for (const value of strings(data)) {
      if (BRACKET.test(value)) return at(value);
    }
    return null;
  }

  /*
   * A frontmatter array (`tags: ['one', 'two']`) and a fenced code block are
   * both full of brackets that are not copy: `strings[lang][layer.name]` is
   * indexing, and the first real note had it on the page.
   */
  const arrayLine = /^\s*[\w-]+\s*:\s*\[.*\]\s*$/;
  const lines = source.split('\n');
  let fenced = false;
  for (const [index, line] of lines.entries()) {
    if (/^\s*(```|~~~)/.test(line)) {
      fenced = !fenced;
      continue;
    }
    if (fenced || arrayLine.test(line)) continue;
    /* Inline code is not copy either. */
    if (BRACKET.test(line.replace(/`[^`]*`/g, ''))) {
      return { line: index + 1, text: line.trim() };
    }
  }
  return null;
}

/** Every string in a parsed JSON value, keys excluded. */
function* strings(value) {
  if (typeof value === 'string') yield value;
  else if (Array.isArray(value)) for (const item of value) yield* strings(item);
  else if (value && typeof value === 'object')
    for (const item of Object.values(value)) yield* strings(item);
}

const marked = [];
const brackets = [];

for await (const path of walk(CONTENT)) {
  const source = await readFile(path, 'utf8');
  const { placeholder, live } = readState(source);
  const where = relative(CONTENT, path);

  if (placeholder) {
    marked.push({ where, live });
    continue;
  }

  /* Not marked, but still full of brackets: the dangerous case. */
  if (live) {
    const found = findBracket(path, source);
    if (found) brackets.push({ where, ...found });
  }
}

const liveAndUnfinished = marked.filter((item) => item.live);

if (marked.length === 0 && brackets.length === 0) {
  console.log('placeholders  none. Every entry is real.');
  exit(0);
}

if (marked.length > 0) {
  console.log(`\nplaceholder: true  —  ${marked.length} entries\n`);
  for (const { where, live } of marked.sort((a, b) => a.where.localeCompare(b.where))) {
    console.log(`  ${live ? 'live ' : 'draft'}  ${where}`);
  }
}

if (brackets.length > 0) {
  console.log(`\nbrackets in a live entry that is NOT marked placeholder  —  ${brackets.length}\n`);
  for (const { where, line, text } of brackets) {
    console.log(`  ${where}:${line}`);
    console.log(`    ${text.slice(0, 96)}`);
  }
}

console.log(
  `\n  ${marked.length} placeholder, ${liveAndUnfinished.length} of them live` +
    `  ·  ${brackets.length} stray bracket${brackets.length === 1 ? '' : 's'}\n`,
);

if (STRICT && (liveAndUnfinished.length > 0 || brackets.length > 0)) {
  console.error(
    'A production build cannot ship unfinished content.\n' +
      'Either finish these entries and set `placeholder: false`, or set\n' +
      '`status: draft` so they are left out of the build.\n',
  );
  exit(1);
}
