// Deletes every content file marked `sample: true`. Run once before launch.
// Usage: npm run samples:remove            (lists what will be deleted, deletes nothing)
//        npm run samples:remove -- --yes   (actually deletes)
import { readFile, readdir, unlink } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { parseFrontmatter } from './lib/frontmatter.ts';

const ROOT = path.resolve(import.meta.dirname, '..');
const YES = process.argv.includes('--yes');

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

const targets: string[] = [];
for (const c of ['articles', 'people', 'topics']) {
  for (const f of await walk(path.join(ROOT, 'src/content', c))) {
    if (parseFrontmatter(await readFile(f, 'utf8')).data.sample === true) targets.push(f);
  }
}

if (!targets.length) {
  console.log('No sample content found.');
  process.exit(0);
}
for (const t of targets) console.log(`${YES ? 'Deleting' : 'Would delete'}: ${path.relative(ROOT, t)}`);
if (YES) {
  for (const t of targets) await unlink(t);
  console.log(`\nDeleted ${targets.length} sample files. Remember: the site needs real, reviewed content before launch.`);
} else {
  console.log(`\n${targets.length} files. Run again with --yes to delete them:  npm run samples:remove -- --yes`);
}
