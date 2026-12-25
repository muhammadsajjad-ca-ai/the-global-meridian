// Creates a new draft article from the house template.
// Usage: npm run new:article -- "Your headline here" politics
import { writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { slugify } from './lib/text.ts';
import { toMarkdown } from './lib/frontmatter.ts';

const CATS = ['world', 'politics', 'celebrities', 'sports', 'business', 'technology', 'entertainment', 'science'];
const [title, category = 'world', kind = 'news'] = process.argv.slice(2);

if (!title || title.length < 10 || !CATS.includes(category)) {
  console.error(`Usage: npm run new:article -- "Headline (10+ characters)" <${CATS.join('|')}> [news|explainer|analysis]`);
  process.exit(1);
}

const now = new Date();
const slug = slugify(title);
const dir = path.resolve(import.meta.dirname, '..', 'src/content/articles', String(now.getUTCFullYear()), String(now.getUTCMonth() + 1).padStart(2, '0'));
const file = path.join(dir, `${slug}.md`);
if (existsSync(file)) {
  console.error(`Already exists: ${file}`);
  process.exit(1);
}

const data = {
  title,
  slug,
  summary: '[EDITOR] One or two sentences, in your own words, that tell the reader what happened and why it matters.',
  category,
  tags: [] as string[],
  people: [] as string[],
  topics: [] as string[],
  author: 'editorial-desk',
  publishedAt: now.toISOString(),
  sources: [{ name: '[EDITOR] Source name', url: 'https://example.com', accessedAt: now.toISOString().slice(0, 10) }],
  status: 'draft',
  sensitivity: category === 'politics' ? ['political'] : ['none'],
  aiAssisted: false,
  kind,
};
const body = `## What happened\n\n[EDITOR]\n\n## Why it matters\n\n[EDITOR]\n\n## Background\n\n[EDITOR]\n\n## What's next\n\n[EDITOR]`;

await mkdir(dir, { recursive: true });
await writeFile(file, toMarkdown(data, body));
console.log(`Created draft: ${path.relative(process.cwd(), file)}\nPreview it with: npm run dev`);
