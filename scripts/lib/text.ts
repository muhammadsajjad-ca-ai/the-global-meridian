import { createHash } from 'node:crypto';

const TRACKING = /^(utm_[a-z]+|fbclid|gclid|mc_cid|mc_eid|ocid|cmpid|ref|ref_src|smid|at_medium|at_campaign)$/i;

/** Canonical form of a URL so the same story from the same link is detected as a duplicate. */
export function canonicalUrl(raw: string): string {
  try {
    const u = new URL(raw.trim());
    u.hash = '';
    u.hostname = u.hostname.toLowerCase().replace(/^www\./, '');
    for (const k of [...u.searchParams.keys()]) if (TRACKING.test(k)) u.searchParams.delete(k);
    u.searchParams.sort();
    if (u.pathname.length > 1 && u.pathname.endsWith('/')) u.pathname = u.pathname.replace(/\/+$/, '');
    return u.toString().replace(/^http:/, 'https:');
  } catch {
    return raw.trim();
  }
}

export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

const STOP = new Set(
  'a an and are as at be by for from has have in is it its of on or that the this to was were will with after over says say new'.split(' '),
);

export function normalizeTitle(t: string): string {
  return t
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/['’]s\b/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function titleTokens(t: string): Set<string> {
  return new Set(normalizeTitle(t).split(' ').filter((w) => w.length > 1 && !STOP.has(w)));
}

export function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 1;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}

export function slugify(t: string, max = 80): string {
  const s = normalizeTitle(t).replace(/\s+/g, '-').replace(/-+/g, '-');
  return s.slice(0, max).replace(/-+$/, '') || 'story';
}

/** Strip HTML to plain text (feed descriptions are untrusted). */
export function toPlainText(html: string, max = 600): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

/** Longest run of consecutive identical words shared by two texts (copy guard). */
export function longestSharedRun(a: string, b: string): number {
  const wa = normalizeTitle(a).split(' ').filter(Boolean);
  const wb = normalizeTitle(b).split(' ').filter(Boolean);
  if (!wa.length || !wb.length) return 0;
  let best = 0;
  let prev = new Array(wb.length + 1).fill(0);
  for (let i = 1; i <= wa.length; i++) {
    const cur = new Array(wb.length + 1).fill(0);
    for (let j = 1; j <= wb.length; j++) {
      if (wa[i - 1] === wb[j - 1]) {
        cur[j] = prev[j - 1] + 1;
        if (cur[j] > best) best = cur[j];
      }
    }
    prev = cur;
  }
  return best;
}
