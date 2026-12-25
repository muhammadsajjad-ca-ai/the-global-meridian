// Publish guards. Fails (exit 1) if any published article breaks the editorial rules.
// Usage: npm run validate            (preview mode: sample content allowed)
//        REQUIRE_NO_SAMPLES=true npm run validate   (launch mode)
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { parseFrontmatter } from './lib/frontmatter.ts';
import { checkArticle } from './lib/guards.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const requireNoSamples = process.env.REQUIRE_NO_SAMPLES === 'true';

async function walk(dir: string): Promise<string[]> {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

const errors: string[] = [];
let published = 0;
let drafts = 0;

for (const file of await walk(path.join(ROOT, 'src/content/articles'))) {
  const { data, body } = parseFrontmatter(await readFile(file, 'utf8'));
  const rel = path.relative(ROOT, file).replaceAll('\\', '/');
  const snipFile = path.join(ROOT, 'data/source-snippets', `${data.slug}.json`);
  const sourceSnippets = existsSync(snipFile) ? (JSON.parse(await readFile(snipFile, 'utf8')) as string[]) : [];
  if (data.status === 'published') published++;
  else drafts++;
  errors.push(...checkArticle({ file: rel, data, body, sourceSnippets }, { requireNoSamples }));
}

for (const dir of ['people', 'topics']) {
  for (const file of await walk(path.join(ROOT, 'src/content', dir))) {
    const { data } = parseFrontmatter(await readFile(file, 'utf8'));
    const rel = path.relative(ROOT, file).replaceAll('\\', '/');
    if (requireNoSamples && data.sample === true) errors.push(`${rel}: sample content must be removed before launch`);
    if (dir === 'people' && data.status === 'published' && !data.sample && (!data.reviewedBy || !data.reviewedAt))
      errors.push(`${rel}: published profile needs reviewedBy and reviewedAt`);
  }
}

console.log(`Checked ${published} published and ${drafts} unpublished articles.`);
if (errors.length) {
  console.error(`\n✖ ${errors.length} publish-guard problem(s):\n  - ${errors.join('\n  - ')}`);
  process.exit(1);
}
console.log('✔ All publish guards passed.');
