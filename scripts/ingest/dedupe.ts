import type { FeedItem } from './fetch-feeds.ts';
import { canonicalUrl, jaccard, sha256, titleTokens } from '../lib/text.ts';

export interface Cluster {
  id: string;
  items: FeedItem[];
}

/** Drop items whose canonical URL hash has been seen before. */
export function removeSeen(items: FeedItem[], seen: Set<string>): FeedItem[] {
  const out: FeedItem[] = [];
  const local = new Set<string>();
  for (const it of items) {
    const h = sha256(canonicalUrl(it.link));
    if (seen.has(h) || local.has(h)) continue;
    local.add(h);
    out.push(it);
  }
  return out;
}

/**
 * Group near-duplicate headlines (same story from several sources) into clusters.
 * threshold: token Jaccard similarity of normalised headlines (0–1).
 */
export function clusterItems(items: FeedItem[], threshold = 0.5): Cluster[] {
  const clusters: { tokens: Set<string>; items: FeedItem[] }[] = [];
  for (const it of items) {
    const t = titleTokens(it.title);
    const match = clusters.find((c) => jaccard(c.tokens, t) >= threshold);
    if (match) match.items.push(it);
    else clusters.push({ tokens: t, items: [it] });
  }
  return clusters.map((c) => ({ id: sha256(canonicalUrl(c.items[0].link)).slice(0, 12), items: c.items }));
}

/** Drop clusters that match a headline we already have (published or draft) in the last N days. */
export function removeExisting(clusters: Cluster[], existingTitles: string[], threshold = 0.5): Cluster[] {
  const existing = existingTitles.map(titleTokens);
  return clusters.filter((c) => !existing.some((e) => jaccard(e, titleTokens(c.items[0].title)) >= threshold));
}
