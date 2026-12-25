// ─────────────────────────────────────────────────────────────
// ONE place for brand + feature switches.
// Values marked "env" come from environment variables at build time
// (set them in the GitHub/Cloudflare workflow, never commit secrets).
// ─────────────────────────────────────────────────────────────

const env = import.meta.env;
const flag = (v: unknown) => String(v ?? '').toLowerCase() === 'true';

export const SITE = {
  name: 'The Global Meridian',
  shortName: 'Global Meridian',
  tagline: 'The world, explained clearly.',
  description:
    'The Global Meridian explains world news, politics, business, technology, science, sport and the people shaping them, in clear, sourced, human-reviewed summaries.',
  locale: 'en',
  ogLocale: 'en_US',
  themeColor: '#0B1F3A',

  // Contact addresses: fill these in once you own the domain (leave '' to hide).
  contactEmail: '',
  correctionsEmail: '',
  advertisingEmail: '',

  // Social profiles: add full URLs once created (used in footer + structured data).
  social: {
    x: '',
    facebook: '',
    instagram: '',
    youtube: '',
    linkedin: '',
  } as Record<string, string>,

  // Default author used by automated drafts (must be a real editor before launch).
  defaultAuthor: 'editorial-desk',
} as const;

export const FEATURES = {
  /** env PUBLIC_NOINDEX=true → whole site is hidden from search engines (use on previews). */
  noindex: flag(env.PUBLIC_NOINDEX),
  /** env PUBLIC_GA_ID=G-XXXXXXX → Google Analytics 4 (only loads after consent). */
  gaId: (env.PUBLIC_GA_ID as string | undefined) ?? '',
  /** env PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX → AdSense publisher ID. */
  adsenseClient: (env.PUBLIC_ADSENSE_CLIENT as string | undefined) ?? '',
  /** env PUBLIC_ADS_ENABLED=true → serve real ads (only after AdSense approval). */
  adsEnabled: flag(env.PUBLIC_ADS_ENABLED),
  /** env PUBLIC_SHOW_AD_PLACEHOLDERS=true → show grey boxes where ads will go. */
  showAdPlaceholders: flag(env.PUBLIC_SHOW_AD_PLACEHOLDERS),
  /** env PUBLIC_NEWSLETTER_ACTION=https://… → form action URL from your newsletter provider. */
  newsletterAction: (env.PUBLIC_NEWSLETTER_ACTION as string | undefined) ?? '',
  /** env PUBLIC_CONTACT_FORM_ACTION=https://formspree.io/f/… → contact form endpoint. */
  contactFormAction: (env.PUBLIC_CONTACT_FORM_ACTION as string | undefined) ?? '',
};

/** Ad slot IDs: replace with real slot IDs from AdSense after approval. */
export const AD_SLOTS = {
  headerLeaderboard: '0000000001',
  inArticleTop: '0000000002',
  inArticleMid: '0000000003',
  articleEnd: '0000000004',
  sidebar: '0000000005',
  homeFeed: '0000000006',
} as const;
