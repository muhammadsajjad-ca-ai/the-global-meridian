// Feed robot: fetch approved feeds → remove duplicates → classify → create DRAFT articles.
// It NEVER publishes. Every file it writes has status: draft.
//
// Usage:
//   npm run ingest                  (uses Claude if ANTHROPIC_API_KEY is set, otherwise skeleton drafts)
//   npm run ingest -- --no-ai       (skeleton drafts only, $0)
//   npm run ingest -- --dry-run     (print what would happen, write nothing)
//   npm run ingest -- --limit=5     (max drafts this run; default 25)
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { fetchFeed, type FeedConfig, type FeedItem } from './fetch-feeds.ts';
import { removeSeen, clusterItems, removeExisting } from './dedupe.ts';
import { classifySensitivity } from './classify.ts';
import { aiDraft, skeletonDraft, type DraftContent } from './draft.ts';
import { canonicalUrl, sha256, slugify } from '../lib/text.ts';
import { parseFrontmatter, toMarkdown } from '../lib/frontmatter.ts';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const args = process.argv.slice(2);
const DRY = args.includes('--dry-run');
const NO_AI = args.includes('--no-ai') || !process.env.ANTHROPIC_API_KEY;
const LIMIT = Number(args.find((a) => a.startsWith('--limit='))?.split('=')[1] ?? process.env.INGEST_LIMIT ?? 25);
const SEEN_FILE = path.join(ROOT, 'data/seen-items.json');
const ARTICLES = path.join(ROOT, 'src/content/articles');
const SNIPPETS = path.join(ROOT, 'data/source-snippets');
const AUTHOR = process.env.INGEST_AUTHOR || 'editorial-desk';

interface SeenEntry {
  h: string;
  t: number;
}

async function loadSeen(): Promise<SeenEntry[]> {
  if (!existsSync(SEEN_FILE)) return [];
  try {
    return JSON.parse(await readFile(SEEN_FILE, 'utf8')) as SeenEntry[];
  } catch {
    return [];
  }
}

async function recentTitles(days = 7): Promise<string[]> {
  const out: string[] = [];
  const cutoff = Date.now() - days * 86_400_000;
  async function walk(dir: string) {
    if (!existsSync(dir)) return;
    for (const e of await readdir(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) await walk(p);
      else if (e.name.endsWith('.md')) {
        const { data } = parseFrontmatter(await readFile(p, 'utf8'));
        if (new Date(data.publishedAt ?? 0).valueOf() >= cutoff && typeof data.title === 'string') out.push(data.title.replace('[VERIFY] ', ''));
      }
    }
  }
  await walk(ARTICLES);
  return out;
}

async function main() {
  const feeds = (parse(await readFile(path.join(ROOT, 'config/feeds.yaml'), 'utf8')) as FeedConfig[]).filter((f) => f.enabled);
  console.log(`Feeds enabled: ${feeds.length}. Mode: ${NO_AI ? 'skeleton drafts (no AI)' : 'AI drafts'}${DRY ? ' [DRY RUN]' : ''}`);

  const all: FeedItem[] = [];
  for (const f of feeds) {
    try {
      const items = await fetchFeed(f);
      console.log(`  ✓ ${f.name}: ${items.length} items`);
      all.push(...items);
    } catch (e) {
      console.warn(`  ✗ ${f.name}: ${(e as Error).message} (skipped)`);
    }
  }

  const seenEntries = await loadSeen();
  const seen = new Set(seenEntries.map((s) => s.h));
  const fresh = removeSeen(all, seen);
  const clusters = removeExisting(clusterItems(fresh), await recentTitles()).slice(0, LIMIT);
  console.log(`New items: ${fresh.length}. New story clusters: ${clusters.length} (limit ${LIMIT}).`);

  let written = 0;
  for (const c of clusters) {
    const lead = c.items[0];
    let content: DraftContent;
    try {
      content = NO_AI ? skeletonDraft(c) : await aiDraft(c);
    } catch (e) {
      console.warn(`  ! AI draft failed for "${lead.title}": ${(e as Error).message}. Using skeleton.`);
      content = skeletonDraft(c);
    }
    const sensitivity = classifySensitivity(`${lead.title} ${lead.description}`, lead.category);
    const now = new Date();
    const slug = `${slugify(lead.title, 70)}-${c.id.slice(0, 6)}`;
    const data = {
      title: content.title,
      slug,
      summary: content.summary,
      category: lead.category,
      tags: [...new Set(content.tags.map((t) => t.toLowerCase()))].slice(0, 8),
      author: AUTHOR,
      publishedAt: now.toISOString(),
      sources: c.items.map((it) => ({ name: it.feedName, url: it.link, accessedAt: now.toISOString().slice(0, 10) })),
      status: 'draft',
      sensitivity,
      aiAssisted: !NO_AI,
      clusterId: c.id,
      factCheckNotes: `Auto-draft ${now.toISOString()}. ${sensitivity.some((s) => s === 'political' || s === 'breaking') ? 'SENSITIVE: needs 2 sources + second reviewer. ' : ''}Check every [VERIFY] marker against the sources.`,
    };
    const dir = path.join(ARTICLES, String(now.getUTCFullYear()), String(now.getUTCMonth() + 1).padStart(2, '0'));
    if (DRY) {
      console.log(`  [dry] ${slug}  (${sensitivity.join(',')})`);
    } else {
      await mkdir(dir, { recursive: true });
      await mkdir(SNIPPETS, { recursive: true });
      await writeFile(path.join(dir, `${slug}.md`), toMarkdown(data, content.body));
      await writeFile(path.join(SNIPPETS, `${slug}.json`), JSON.stringify(c.items.map((i) => `${i.title}. ${i.description}`), null, 2));
      written++;
    }
    for (const it of c.items) seenEntries.push({ h: sha256(canonicalUrl(it.link)), t: Date.now() });
  }
  // Also mark seen items that were filtered as existing, so they are not reconsidered.
  for (const it of fresh) {
    const h = sha256(canonicalUrl(it.link));
    if (!seenEntries.some((s) => s.h === h)) seenEntries.push({ h, t: Date.now() });
  }

  if (!DRY) {
    const pruned = seenEntries.filter((s) => s.t > Date.now() - 45 * 86_400_000).slice(-8000);
    await mkdir(path.dirname(SEEN_FILE), { recursive: true });
    await writeFile(SEEN_FILE, JSON.stringify(pruned));
  }
  console.log(`Done. Drafts written: ${written}. Nothing was published.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
