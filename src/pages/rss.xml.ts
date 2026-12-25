import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../config/site';
import { CATEGORIES } from '../config/categories';
import { getArticles, articlePath } from '../lib/queries';
import { absoluteUrl } from '../lib/url';

export async function GET(context: APIContext) {
  const items = (await getArticles()).filter((a) => a.data.status === 'published').slice(0, 50);
  return rss({
    title: SITE.name,
    description: SITE.description,
    site: absoluteUrl('/', context.site),
    items: items.map((a) => ({
      title: a.data.title,
      description: a.data.summary,
      pubDate: a.data.publishedAt,
      link: absoluteUrl(articlePath(a), context.site),
      categories: [CATEGORIES[a.data.category].label, ...a.data.tags],
    })),
    customData: '<language>en</language>',
  });
}
