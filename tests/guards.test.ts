import { describe, it, expect } from 'vitest';
import { checkArticle } from '../scripts/lib/guards.ts';

const base = {
  title: 'A clear and accurate headline',
  summary: 'An original summary.',
  status: 'published',
  reviewedBy: 'Editor A',
  reviewedAt: '2026-12-25',
  sensitivity: ['none'],
  sources: [{ name: 'S1', url: 'https://one.example/a' }],
};

describe('publish guards', () => {
  it('passes a clean, reviewed article', () => {
    expect(checkArticle({ file: 'a.md', data: base, body: 'Body text.' })).toEqual([]);
  });

  it('ignores drafts (they are never published)', () => {
    expect(checkArticle({ file: 'a.md', data: { ...base, status: 'draft', reviewedBy: undefined }, body: '[VERIFY]' })).toEqual([]);
  });

  it('blocks publishing without a reviewer', () => {
    expect(checkArticle({ file: 'a.md', data: { ...base, reviewedBy: undefined }, body: '' }).join()).toMatch(/reviewedBy/);
  });

  it('blocks political stories without a second reviewer and two sources', () => {
    const errs = checkArticle({ file: 'a.md', data: { ...base, sensitivity: ['political'] }, body: '' }).join('\n');
    expect(errs).toMatch(/secondReviewBy/);
    expect(errs).toMatch(/2 independent sources/);
  });

  it('blocks a second reviewer who is the same person', () => {
    const data = {
      ...base,
      sensitivity: ['breaking'],
      secondReviewBy: 'Editor A',
      sources: [
        { name: 'S1', url: 'https://one.example/a' },
        { name: 'S2', url: 'https://two.example/b' },
      ],
    };
    expect(checkArticle({ file: 'a.md', data, body: '' }).join()).toMatch(/different person/);
  });

  it('passes a properly double-checked political story', () => {
    const data = {
      ...base,
      sensitivity: ['political'],
      secondReviewBy: 'Editor B',
      sources: [
        { name: 'S1', url: 'https://one.example/a' },
        { name: 'S2', url: 'https://www.two.example/b' },
      ],
    };
    expect(checkArticle({ file: 'a.md', data, body: 'ok' })).toEqual([]);
  });

  it('blocks leftover [VERIFY] markers', () => {
    expect(checkArticle({ file: 'a.md', data: base, body: 'The vote was 52% [VERIFY].' }).join()).toMatch(/VERIFY/);
  });

  it('blocks copied source text', () => {
    const snippet = 'officials said on tuesday that the new rules would take effect across all member states from the first of january next year';
    const errs = checkArticle({ file: 'a.md', data: base, body: `As reported, ${snippet}.`, sourceSnippets: [snippet] });
    expect(errs.join()).toMatch(/copy guard/);
  });

  it('blocks sample content in launch mode', () => {
    expect(checkArticle({ file: 'a.md', data: { ...base, sample: true }, body: '' }, { requireNoSamples: true }).join()).toMatch(/sample/);
  });

  it('lets a political EXPLAINER publish with one reviewer and 2 independent sources', () => {
    const data = {
      ...base,
      kind: 'explainer',
      sensitivity: ['political'],
      sources: [
        { name: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/NATO' },
        { name: 'NATO', url: 'https://www.nato.int/' },
      ],
    };
    expect(checkArticle({ file: 'a.md', data, body: 'ok' })).toEqual([]);
  });

  it('still needs a second reviewer for political NEWS', () => {
    const data = { ...base, kind: 'news', sensitivity: ['political'], sources: [{ name: 'A', url: 'https://a.example' }, { name: 'B', url: 'https://b.example' }] };
    expect(checkArticle({ file: 'a.md', data, body: 'ok' }).join()).toMatch(/secondReviewBy/);
  });

  it('still needs a second reviewer for BREAKING stories, even explainers', () => {
    const data = { ...base, kind: 'explainer', sensitivity: ['breaking'], sources: [{ name: 'A', url: 'https://a.example' }, { name: 'B', url: 'https://b.example' }] };
    expect(checkArticle({ file: 'a.md', data, body: 'ok' }).join()).toMatch(/secondReviewBy/);
  });

  it('counts Wikipedia + Wikidata as ONE organisation', () => {
    const data = {
      ...base,
      kind: 'explainer',
      sensitivity: ['political'],
      sources: [
        { name: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/X' },
        { name: 'Wikidata', url: 'https://www.wikidata.org/wiki/Q1' },
      ],
    };
    expect(checkArticle({ file: 'a.md', data, body: 'ok' }).join()).toMatch(/2 independent sources/);
  });
});
