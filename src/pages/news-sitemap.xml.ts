// Google News sitemap: articles published in the last 48 hours (Google's requirement).
import type { APIContext } from 'astro';
import { SITE } from '../config/site';
import { getArticles, articlePath } from '../lib/queries';
import { absoluteUrl } from '../lib/url';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function GET(context: APIContext) {
  const cutoff = Date.now() - 48 * 3600 * 1000;
  const items = (await getArticles()).filter((a) => a.data.status === 'published' && !a.data.sample && a.data.publishedAt.valueOf() >= cutoff);
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${items
  .map(
    (a) => `  <url>
    <loc>${absoluteUrl(articlePath(a), context.site)}</loc>
    <news:news>
      <news:publication><news:name>${esc(SITE.name)}</news:name><news:language>en</news:language></news:publication>
      <news:publication_date>${a.data.publishedAt.toISOString()}</news:publication_date>
      <news:title>${esc(a.data.title)}</news:title>
    </news:news>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
