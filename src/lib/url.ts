/**
 * Build an internal link that respects the deploy base path
 * (e.g. /the-global-meridian/ on GitHub Pages, / on the live domain).
 * Always use this instead of hard-coding "/something".
 */
export function url(path = '/'): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}` || '/';
}

/** Absolute URL for canonical tags, sitemaps, RSS and structured data. */
export function absoluteUrl(path = '/', site?: URL): string {
  const origin = (site ?? new URL(import.meta.env.SITE ?? 'http://localhost:4321')).origin;
  return new URL(url(path), origin).toString();
}
