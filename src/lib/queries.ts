import { getCollection, type CollectionEntry } from 'astro:content';
import type { CategoryKey } from '../config/categories';

export type Article = CollectionEntry<'articles'>;
export type Person = CollectionEntry<'people'>;
export type Topic = CollectionEntry<'topics'>;

/**
 * Only `status: published` content is ever rendered in a production build.
 * In `npm run dev`, drafts are also shown (with a DRAFT banner) so editors can preview them.
 */
const visible = (status: string) => status === 'published' || (import.meta.env.DEV && status !== 'retracted');

const byDateDesc = (a: Article, b: Article) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf();

export async function getArticles(): Promise<Article[]> {
  return (await getCollection('articles', ({ data }) => visible(data.status))).sort(byDateDesc);
}

export async function getArticlesByCategory(category: CategoryKey): Promise<Article[]> {
  return (await getArticles()).filter((a) => a.data.category === category);
}

export async function getPeople(): Promise<Person[]> {
  return (await getCollection('people', ({ data }) => visible(data.status))).sort((a, b) =>
    a.data.name.localeCompare(b.data.name),
  );
}

export async function getTopics(): Promise<Topic[]> {
  return (await getCollection('topics', ({ data }) => visible(data.status))).sort((a, b) =>
    a.data.name.localeCompare(b.data.name),
  );
}

export async function getAllTags(): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  for (const a of await getArticles()) for (const t of a.data.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return new Map([...counts.entries()].sort((a, b) => b[1] - a[1]));
}

export const tagSlug = (tag: string) =>
  tag
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-');

export const articlePath = (a: Article) => `/news/${a.id}/`;
export const personPath = (p: Person | { id: string }) => `/people/${p.id}/`;
export const topicPath = (t: Topic | { id: string }) => `/topics/${t.id}/`;
