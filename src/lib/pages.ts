/**
 * The page singletons: Home, Info, the 404.
 *
 * All three live in one collection, because they are one kind of thing — a
 * page with words of its own. That means one schema covering three shapes, so
 * every field is optional to Zod even though each page needs its own.
 *
 * These readers put the types back. Each asks for the part its page cannot do
 * without and says plainly what is missing if it is not there, rather than
 * letting a page render half-built. A missing singleton is a broken site, and
 * a build that stops is better than a page that goes out empty.
 */
import { getEntry } from 'astro:content';

type PageId = 'home' | 'info' | 'notFound';

async function read(id: PageId) {
  const entry = await getEntry('pages', id);
  if (!entry) {
    throw new Error(
      `src/content/pages/${id}.json is missing or failed its schema. The page cannot render without it.`,
    );
  }
  return entry.data;
}

function require<T>(value: T | undefined, id: PageId, field: string): T {
  if (value === undefined) {
    throw new Error(`src/content/pages/${id}.json has no "${field}". The page is built around it.`);
  }
  return value;
}

export async function getHome() {
  const data = await read('home');
  return {
    ...data,
    hero: require(data.hero, 'home', 'hero'),
    heads: data.heads ?? {},
  };
}

export async function getInfo() {
  const data = await read('info');
  return {
    ...data,
    found: require(data.found, 'info', 'found'),
    threeSquares: require(data.threeSquares, 'info', 'threeSquares'),
    heads: data.heads ?? {},
  };
}

export async function getNotFound() {
  const data = await read('notFound');
  return {
    ...data,
    title: require(data.title, 'notFound', 'title'),
    message: require(data.message, 'notFound', 'message'),
  };
}
