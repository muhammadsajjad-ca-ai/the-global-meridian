// Publish guards: the rules that make "never auto-publish political or breaking claims" enforceable.
// Used by scripts/validate-content.ts (CI fails if any rule is broken) and by unit tests.
import { longestSharedRun } from './text.ts';

export interface GuardInput {
  file: string;
  data: Record<string, any>;
  body: string;
  sourceSnippets?: string[];
}

export interface GuardOptions {
  /** true for the real launch build: sample content is not allowed. */
  requireNoSamples?: boolean;
  /** Max consecutive words allowed to match source text (copy guard). */
  maxSharedRun?: number;
}

export function checkArticle(doc: GuardInput, opts: GuardOptions = {}): string[] {
  const { data, body, file } = doc;
  const errors: string[] = [];
  const err = (m: string) => errors.push(`${file}: ${m}`);
  const maxRun = opts.maxSharedRun ?? 12;

  if (opts.requireNoSamples && data.sample === true) err('sample content must be removed before launch (npm run samples:remove)');

  if (data.status !== 'published') return errors;

  if (!data.reviewedBy) err('published without reviewedBy');
  if (!data.reviewedAt) err('published without reviewedAt');

  const sens: string[] = Array.isArray(data.sensitivity) ? data.sensitivity : [];
  const sensitive = sens.includes('political') || sens.includes('breaking');
  if (sensitive) {
    if (!data.secondReviewBy) err('political/breaking story needs secondReviewBy');
    if (data.secondReviewBy && data.secondReviewBy === data.reviewedBy) err('secondReviewBy must be a different person from reviewedBy');
    const hosts = new Set(
      (data.sources ?? []).map((s: { url: string }) => {
        try {
          return new URL(s.url).hostname.replace(/^www\./, '');
        } catch {
          return s.url;
        }
      }),
    );
    if (hosts.size < 2) err('political/breaking story needs at least 2 independent sources (different websites)');
  }

  const text = `${data.title ?? ''}\n${data.summary ?? ''}\n${body}`;
  if (/\[VERIFY/i.test(text)) err('still contains [VERIFY] markers. Check those facts and remove the markers');
  if (/\[EDITOR/i.test(text)) err('still contains [EDITOR] placeholders');

  if (data.image && (!data.image.alt || !data.image.credit || !data.image.license)) err('image needs alt, credit and license');

  for (const snip of doc.sourceSnippets ?? []) {
    const run = longestSharedRun(`${data.summary ?? ''} ${body}`, snip);
    if (run > maxRun) err(`copy guard: ${run} consecutive words match the source text. Rewrite in your own words`);
  }
  return errors;
}
