import { describe, it, expect } from 'vitest';
import { canonicalUrl, jaccard, titleTokens, slugify, toPlainText, longestSharedRun } from '../scripts/lib/text.ts';

describe('canonicalUrl', () => {
  it('strips tracking params, hash, www and trailing slash', () => {
    expect(canonicalUrl('http://www.Example.com/a/b/?utm_source=x&id=2&fbclid=y#top')).toBe('https://example.com/a/b?id=2');
  });
  it('treats the same link with different tracking as identical', () => {
    expect(canonicalUrl('https://example.com/x?utm_medium=rss')).toBe(canonicalUrl('https://www.example.com/x/'));
  });
});

describe('title similarity', () => {
  it('scores near-duplicate headlines highly', () => {
    const a = titleTokens('Central bank raises interest rates to fight inflation');
    const b = titleTokens("Central Bank raises interest rates as it fights inflation");
    expect(jaccard(a, b)).toBeGreaterThanOrEqual(0.5);
  });
  it('scores unrelated headlines low', () => {
    expect(jaccard(titleTokens('Rover finds water ice on Mars'), titleTokens('Football club signs new captain'))).toBeLessThan(0.2);
  });
});

describe('slugify / toPlainText', () => {
  it('makes clean slugs', () => {
    expect(slugify("What's next for the world's oceans?")).toBe('what-next-for-the-world-oceans');
  });
  it('strips html and scripts from feed text', () => {
    expect(toPlainText('<p>Hello <b>world</b><script>alert(1)</script> &amp; more</p>')).toBe('Hello world & more');
  });
});

describe('longestSharedRun (copy guard)', () => {
  it('detects copied runs', () => {
    expect(longestSharedRun('the quick brown fox jumps over the lazy dog today', 'yesterday the quick brown fox jumps over the lazy dog')).toBe(9);
  });
  it('is small for original wording', () => {
    expect(longestSharedRun('a fast auburn fox leapt across a sleepy hound', 'the quick brown fox jumps over the lazy dog')).toBeLessThanOrEqual(1);
  });
});
