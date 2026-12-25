import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../../config/site';
import { CATEGORIES, CATEGORY_KEYS, type CategoryKey } from '../../config/categories';
import { getArticlesByCategory, articlePath } from '../../lib/queries';
import { absoluteUrl } from '../../lib/url';

export function getStaticPaths() {
  return CATEGORY_KEYS.map((category) => ({ params: { category } }));
}

export async function GET(context: APIContext) {
  const category = context.params.category as CategoryKey;
  const cat = CATEGORIES[category];
  const items = (await getArticlesByCategory(category)).filter((a) => a.data.status === 'published').slice(0, 30);
  return rss({
    title: `${SITE.name}: ${cat.label}`,
    description: cat.description,
    site: absoluteUrl('/', context.site),
    items: items.map((a) => ({
      title: a.data.title,
      description: a.data.summary,
      pubDate: a.data.publishedAt,
      link: absoluteUrl(articlePath(a), context.site),
    })),
  });
}
