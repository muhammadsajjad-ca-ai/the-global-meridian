import { describe, it, expect } from 'vitest';
import { parseFeed, type FeedConfig, type FeedItem } from '../scripts/ingest/fetch-feeds.ts';
import { clusterItems, removeSeen, removeExisting } from '../scripts/ingest/dedupe.ts';
import { classifySensitivity } from '../scripts/ingest/classify.ts';
import { canonicalUrl, sha256 } from '../scripts/lib/text.ts';
import { pickRelated } from '../src/lib/related.ts';

const feed: FeedConfig = { id: 't', name: 'Test Feed', url: 'https://x', category: 'world', enabled: true };

const item = (title: string, link: string): FeedItem => ({
  feedId: 't',
  feedName: 'Test',
  category: 'world',
  title,
  link,
  description: '',
  publishedAt: new Date('2026-12-20'),
});

describe('parseFeed', () => {
  it('parses RSS 2.0 and strips HTML', () => {
    const xml = `<?xml version="1.0"?><rss><channel>
      <item><title>Space agency launches probe</title><link>https://a.example/1</link><description>&lt;p&gt;A &lt;b&gt;probe&lt;/b&gt; launched&lt;/p&gt;</description><pubDate>Mon, 21 Dec 2026 10:00:00 GMT</pubDate></item>
      <item><title>No link item</title></item>
    </channel></rss>`;
    const items = parseFeed(xml, feed);
    expect(items).toHaveLength(1);
    expect(items[0].description).toBe('A probe launched');
  });
  it('parses Atom', () => {
    const xml = `<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Atom story</title><link href="https://b.example/2"/><updated>2026-12-21T10:00:00Z</updated><summary>Short</summary></entry></feed>`;
    expect(parseFeed(xml, feed)[0].link).toBe('https://b.example/2');
  });
});

describe('dedupe', () => {
  it('removes already-seen links, including tracking-param variants', () => {
    const seen = new Set([sha256(canonicalUrl('https://a.example/1'))]);
    const out = removeSeen([item('A story', 'https://a.example/1?utm_source=rss'), item('B story', 'https://a.example/2')], seen);
    expect(out.map((i) => i.link)).toEqual(['https://a.example/2']);
  });
  it('clusters the same story from different sources', () => {
    const clusters = clusterItems([
      item('UN Security Council meets on ceasefire proposal', 'https://a.example/1'),
      item('Security Council meets over ceasefire proposal', 'https://b.example/9'),
      item('New telescope images released', 'https://c.example/3'),
    ]);
    expect(clusters).toHaveLength(2);
    expect(clusters[0].items).toHaveLength(2);
  });
  it('skips stories we already have', () => {
    const clusters = clusterItems([item('Telescope images of distant galaxy released', 'https://c.example/3')]);
    expect(removeExisting(clusters, ['Telescope images of a distant galaxy released'])).toHaveLength(0);
  });
});

describe('classifySensitivity', () => {
  it('flags political and breaking content', () => {
    expect(classifySensitivity('President calls snap election after explosion', 'world')).toEqual(expect.arrayContaining(['political', 'breaking']));
  });
  it('always flags the politics category as political', () => {
    expect(classifySensitivity('Quiet day', 'politics')).toContain('political');
  });
  it('returns none for neutral science news', () => {
    expect(classifySensitivity('Astronomers map a distant galaxy', 'science')).toEqual(['none']);
  });
});

describe('related stories', () => {
  it('prefers shared people and topics', () => {
    const now = new Date('2026-12-25');
    const base = { category: 'world', tags: [], people: [], topics: [], publishedAt: now };
    const current = { ...base, id: 'c', people: ['p1'] };
    const pool = [
      { ...base, id: 'c', people: ['p1'] },
      { ...base, id: 'x', category: 'sports' },
      { ...base, id: 'y', people: ['p1'] },
    ];
    // x shares nothing but recency, so it is not "related"
    expect(pickRelated(current, pool, 4, now).map((r) => r.id)).toEqual(['y']);
  });
});
