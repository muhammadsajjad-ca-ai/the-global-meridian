/**
 * Related stories scoring. Pure function so it is unit-testable.
 * score = shared people × 3 + shared topics × 3 + shared tags × 1 + same category × 1 + recency bonus (0–1)
 */
export interface RelatableItem {
  id: string;
  category: string;
  tags: string[];
  people: string[];
  topics: string[];
  publishedAt: Date;
}

export function scoreRelated(current: RelatableItem, candidate: RelatableItem, now = new Date()): number {
  if (current.id === candidate.id) return -Infinity;
  const shared = (a: string[], b: string[]) => a.filter((x) => b.includes(x)).length;
  let score = 0;
  score += shared(current.people, candidate.people) * 3;
  score += shared(current.topics, candidate.topics) * 3;
  score += shared(current.tags, candidate.tags);
  if (current.category === candidate.category) score += 1;
  const ageDays = Math.max(0, (now.valueOf() - candidate.publishedAt.valueOf()) / 86_400_000);
  score += Math.max(0, 1 - ageDays / 30);
  return score;
}

export function pickRelated<T extends RelatableItem>(current: RelatableItem, pool: T[], limit = 4, now = new Date()): T[] {
  return pool
    .map((c) => ({ c, s: scoreRelated(current, c, now) }))
    .filter(({ s }) => s > 1)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map(({ c }) => c);
}
