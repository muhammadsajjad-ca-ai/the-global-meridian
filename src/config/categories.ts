export const CATEGORY_KEYS = [
  'world',
  'politics',
  'celebrities',
  'sports',
  'business',
  'technology',
  'entertainment',
  'science',
] as const;

export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export const CATEGORIES: Record<CategoryKey, { label: string; description: string; color: string }> = {
  world: {
    label: 'World',
    description: 'Major international events, conflicts, diplomacy and global affairs, explained with context.',
    color: '#1D4ED8',
  },
  politics: {
    label: 'Politics',
    description: 'Elections, governments, leaders and policy: what happened, why it matters and what comes next.',
    color: '#B42318',
  },
  celebrities: {
    label: 'Celebrities',
    description: 'The careers, projects and public lives of well-known people, sourced and respectful.',
    color: '#A21CAF',
  },
  sports: {
    label: 'Sports',
    description: 'Results, records, transfers and the athletes behind the world’s biggest competitions.',
    color: '#047857',
  },
  business: {
    label: 'Business',
    description: 'Companies, markets, global brands and the economy, in plain language.',
    color: '#8A6414',
  },
  technology: {
    label: 'Technology',
    description: 'AI, gadgets, platforms and the tech companies changing daily life.',
    color: '#0E7490',
  },
  entertainment: {
    label: 'Entertainment',
    description: 'Film, music, television, streaming and culture from around the world.',
    color: '#C2410C',
  },
  science: {
    label: 'Science',
    description: 'Space, health research, climate and discoveries, explained without jargon.',
    color: '#4338CA',
  },
};
