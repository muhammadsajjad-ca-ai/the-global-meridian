import { XMLParser } from 'fast-xml-parser';
import { toPlainText } from '../lib/text.ts';

export interface FeedConfig {
  id: string;
  name: string;
  url: string;
  category: string;
  licenseNote?: string;
  enabled: boolean;
  maxItemsPerRun?: number;
}

export interface FeedItem {
  feedId: string;
  feedName: string;
  category: string;
  title: string;
  link: string;
  description: string;
  publishedAt: Date;
}

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_', textNodeName: '#text' });
const UA = 'TheGlobalMeridianBot/1.0 (+https://github.com/; headline and link collection for original summaries)';

const asArray = <T>(x: T | T[] | undefined): T[] => (x === undefined ? [] : Array.isArray(x) ? x : [x]);
const text = (x: unknown): string => {
  if (x == null) return '';
  if (typeof x === 'string' || typeof x === 'number') return String(x);
  if (typeof x === 'object' && '#text' in (x as Record<string, unknown>)) return String((x as Record<string, unknown>)['#text']);
  return '';
};

export function parseFeed(xml: string, feed: FeedConfig): FeedItem[] {
  const doc = parser.parse(xml);
  const out: FeedItem[] = [];
  // RSS 2.0
  for (const it of asArray(doc?.rss?.channel?.item)) {
    out.push({
      feedId: feed.id,
      feedName: feed.name,
      category: feed.category,
      title: toPlainText(text(it.title), 300),
      link: text(it.link) || text(it.guid),
      description: toPlainText(text(it.description) || text(it['content:encoded']), 600),
      publishedAt: new Date(text(it.pubDate) || text(it['dc:date']) || Date.now()),
    });
  }
  // Atom
  for (const it of asArray(doc?.feed?.entry)) {
    const links = asArray(it.link) as Record<string, string>[];
    const link = links.find((l) => !l['@_rel'] || l['@_rel'] === 'alternate')?.['@_href'] ?? links[0]?.['@_href'] ?? '';
    out.push({
      feedId: feed.id,
      feedName: feed.name,
      category: feed.category,
      title: toPlainText(text(it.title), 300),
      link,
      description: toPlainText(text(it.summary) || text(it.content), 600),
      publishedAt: new Date(text(it.updated) || text(it.published) || Date.now()),
    });
  }
  // RSS 1.0 / RDF
  for (const it of asArray(doc?.['rdf:RDF']?.item)) {
    out.push({
      feedId: feed.id,
      feedName: feed.name,
      category: feed.category,
      title: toPlainText(text(it.title), 300),
      link: text(it.link),
      description: toPlainText(text(it.description), 600),
      publishedAt: new Date(text(it['dc:date']) || Date.now()),
    });
  }
  return out
    .filter((i) => i.title && /^https?:\/\//.test(i.link))
    .map((i) => (Number.isNaN(i.publishedAt.valueOf()) ? { ...i, publishedAt: new Date() } : i))
    .sort((a, b) => b.publishedAt.valueOf() - a.publishedAt.valueOf())
    .slice(0, feed.maxItemsPerRun ?? 10);
}

export async function fetchFeed(feed: FeedConfig): Promise<FeedItem[]> {
  const res = await fetch(feed.url, {
    headers: { 'User-Agent': UA, Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5' },
    signal: AbortSignal.timeout(15_000),
    redirect: 'follow',
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const xml = await res.text();
  if (xml.length > 5_000_000) throw new Error('feed too large');
  return parseFeed(xml, feed);
}
