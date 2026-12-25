import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORY_KEYS } from './config/categories';

const source = z.object({
  name: z.string().min(1),
  url: z.url(),
  accessedAt: z.coerce.date().optional(),
});

const image = z.object({
  src: z.string().min(1),
  alt: z.string().min(1, 'Every image needs alt text'),
  credit: z.string().min(1, 'Every image needs a credit'),
  license: z.string().min(1, 'Every image needs a license'),
  licenseUrl: z.url().optional(),
  sourceUrl: z.url().optional(),
});

const seo = z
  .object({
    metaTitle: z.string().max(70).optional(),
    metaDescription: z.string().max(170).optional(),
    canonical: z.url().optional(),
    ogImage: z.string().optional(),
    noindex: z.boolean().default(false),
  })
  .default({ noindex: false });

const status = z.enum(['draft', 'in_review', 'approved', 'published', 'retracted']);

const articles = defineCollection({
  loader: glob({ base: './src/content/articles', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string().min(10).max(110),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug must be lowercase-hyphenated'),
    summary: z.string().min(80).max(320),
    category: z.enum(CATEGORY_KEYS),
    tags: z.array(z.string().toLowerCase()).max(8).default([]),
    people: z.array(reference('people')).default([]),
    topics: z.array(reference('topics')).default([]),
    region: z.array(z.string()).default([]),
    author: reference('authors'),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    sources: z.array(source).min(1, 'At least one source is required'),
    image: image.optional(),
    seo,
    status,
    sensitivity: z.array(z.enum(['political', 'breaking', 'legal', 'health', 'minors', 'none'])).default(['none']),
    aiAssisted: z.boolean().default(false),
    reviewedBy: z.string().optional(),
    reviewedAt: z.coerce.date().optional(),
    secondReviewBy: z.string().optional(),
    factCheckNotes: z.string().optional(),
    corrections: z.array(z.object({ date: z.coerce.date(), note: z.string() })).default([]),
    featured: z.boolean().default(false),
    kind: z.enum(['news', 'explainer', 'analysis', 'profile-feature']).default('news'),
    clusterId: z.string().optional(),
    /** Layout filler only: must be deleted before launch (npm run samples:remove). */
    sample: z.boolean().default(false),
  }),
});

const people = defineCollection({
  loader: glob({ base: './src/content/people', pattern: '**/*.md' }),
  schema: z.object({
    name: z.string(),
    slug: z.string(),
    knownFor: z.string().max(140),
    field: z.enum(['politics', 'film', 'music', 'television', 'sport', 'business', 'technology', 'science', 'royalty', 'activism', 'media', 'other']),
    nationality: z.string().optional(),
    born: z.string().optional(),
    roles: z
      .array(z.object({ title: z.string(), organisation: z.string().optional(), from: z.string().optional(), to: z.string().optional() }))
      .default([]),
    keyFacts: z.array(z.object({ label: z.string(), value: z.string(), sourceUrl: z.url() })).default([]),
    sameAs: z.array(z.url()).default([]),
    image: image.optional(),
    sources: z.array(source).min(1),
    seo,
    status,
    reviewedBy: z.string().optional(),
    reviewedAt: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(),
    sample: z.boolean().default(false),
  }),
});

const topics = defineCollection({
  loader: glob({ base: './src/content/topics', pattern: '**/*.md' }),
  schema: z.object({
    name: z.string(),
    slug: z.string(),
    description: z.string().max(320),
    category: z.enum(CATEGORY_KEYS),
    timeline: z.array(z.object({ date: z.string(), event: z.string(), sourceUrl: z.url() })).default([]),
    relatedPeople: z.array(reference('people')).default([]),
    seo,
    status,
    updatedAt: z.coerce.date().optional(),
    sample: z.boolean().default(false),
  }),
});

const authors = defineCollection({
  loader: glob({ base: './src/content/authors', pattern: '**/*.md' }),
  schema: z.object({
    name: z.string(),
    slug: z.string(),
    role: z.string(),
    bio: z.string(),
    avatar: z.string().optional(),
    social: z.array(z.url()).default([]),
  }),
});

export const collections = { articles, people, topics, authors };
