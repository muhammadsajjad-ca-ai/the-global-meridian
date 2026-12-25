import { SITE } from '../config/site';
import { absoluteUrl } from './url';

type JsonLd = Record<string, unknown>;

export function organizationLd(site?: URL): JsonLd {
  const sameAs = Object.values(SITE.social).filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsMediaOrganization',
    '@id': absoluteUrl('/#organization', site),
    name: SITE.name,
    url: absoluteUrl('/', site),
    logo: { '@type': 'ImageObject', url: absoluteUrl('/brand/logo-600.png', site), width: 600, height: 114 },
    slogan: SITE.tagline,
    ...(sameAs.length ? { sameAs } : {}),
    publishingPrinciples: absoluteUrl('/editorial-policy/', site),
    correctionsPolicy: absoluteUrl('/corrections/', site),
    ethicsPolicy: absoluteUrl('/editorial-policy/', site),
  };
}

export function websiteLd(site?: URL): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': absoluteUrl('/#website', site),
    name: SITE.name,
    url: absoluteUrl('/', site),
    inLanguage: 'en',
    publisher: { '@id': absoluteUrl('/#organization', site) },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: absoluteUrl('/search/', site) + '?q={search_term_string}' },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function breadcrumbLd(items: { name: string; path: string }[], site?: URL): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path, site),
    })),
  };
}

export function newsArticleLd(
  a: {
    title: string;
    summary: string;
    path: string;
    image: string;
    publishedAt: Date;
    updatedAt?: Date;
    authorName: string;
    authorPath: string;
    section: string;
    tags: string[];
    sources: { name: string; url: string }[];
  },
  site?: URL,
): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: a.title,
    description: a.summary,
    mainEntityOfPage: absoluteUrl(a.path, site),
    image: [absoluteUrl(a.image, site)],
    datePublished: a.publishedAt.toISOString(),
    dateModified: (a.updatedAt ?? a.publishedAt).toISOString(),
    author: [{ '@type': 'Person', name: a.authorName, url: absoluteUrl(a.authorPath, site) }],
    publisher: { '@id': absoluteUrl('/#organization', site) },
    articleSection: a.section,
    keywords: a.tags.join(', '),
    isAccessibleForFree: true,
    citation: a.sources.map((s) => ({ '@type': 'CreativeWork', name: s.name, url: s.url })),
  };
}

export function personLd(
  p: { name: string; description: string; path: string; sameAs: string[]; image?: string; nationality?: string; jobTitle?: string },
  site?: URL,
): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: absoluteUrl(p.path, site),
    mainEntity: {
      '@type': 'Person',
      name: p.name,
      description: p.description,
      ...(p.jobTitle ? { jobTitle: p.jobTitle } : {}),
      ...(p.nationality ? { nationality: p.nationality } : {}),
      ...(p.image ? { image: absoluteUrl(p.image, site) } : {}),
      ...(p.sameAs.length ? { sameAs: p.sameAs } : {}),
    },
  };
}

export function collectionLd(name: string, description: string, path: string, site?: URL): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: absoluteUrl(path, site),
    isPartOf: { '@id': absoluteUrl('/#website', site) },
  };
}
