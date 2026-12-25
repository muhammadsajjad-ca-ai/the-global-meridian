import type { APIContext } from 'astro';
import { FEATURES } from '../config/site';
import { absoluteUrl } from '../lib/url';

export function GET(context: APIContext) {
  const body = FEATURES.noindex
    ? `# Preview build: not for indexing\nUser-agent: *\nDisallow: /\n`
    : `User-agent: *\nAllow: /\nDisallow: ${new URL(absoluteUrl('/search/', context.site)).pathname}\n\nSitemap: ${absoluteUrl('/sitemap-index.xml', context.site)}\nSitemap: ${absoluteUrl('/news-sitemap.xml', context.site)}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
