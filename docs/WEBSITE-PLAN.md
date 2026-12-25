# Build Brief: Global News & People Website (ad-supported)

> **How to use this file:** Open a new Claude Code session in an empty project folder (suggested: `d:\My First Agent\New Apps\<site-name>`) and say:
> *"Read `WEBSITE-PLAN.md` and build this site phase by phase. Before each phase, show me the plan for that phase and wait for my approval. After each phase, give me a bullet summary and the exact commands I need to run."*
> Copy this file into that folder first.

---

## 0. Decisions already made

- **Framework:** Astro (static output) + TypeScript (strict) + Tailwind CSS.
- **Hosting:** Cloudflare Pages (free, allows commercial use, global CDN). The site is built in GitHub Actions and deployed with Wrangler direct upload.
  - Not GitHub Pages: its docs say it is not allowed to be used as a free host to "run your online business". An ad-revenue site is a grey area.
- **Repository:** GitHub. A public repo gets unlimited free Actions minutes. If you keep the repo private, watch the monthly free-minutes quota.
- **Drafting:** a GitHub Action collects approved RSS feeds and the Claude API writes **original draft summaries**. A human edits and approves every piece. **Nothing publishes automatically. Ever.**
- **Editorial capacity:** 3+ hours a day of human review, which supports roughly:
  - 12–20 reviewed news briefs a day
  - 1–2 longer explainers a day
  - 3–5 new person profiles a week
- **Language / audience:** English, global.
- **Revenue:** Google AdSense first (ad slots built to fit AdSense; can switch to Ezoic, Mediavine or Raptive later as traffic grows).

### Name ideas (check domain availability and trademarks before choosing)
- GlobeBrief
- Meridian Wire
- Atlas Daily
- The Daily Compass
- Orbit Report
- WorldPulse Brief
- FactLine World
- PeopleAtlas (works well if profiles become the main traffic driver)

Placeholder used below: **`SITE_NAME`** / **`example.com`**. Replace it once chosen.

---

## 1. Reality check (read before building)

- **AdSense approval needs original, useful content.** Before applying, launch with:
  - 40–60 reviewed articles
  - 20–30 person profiles
  - About, Contact, Privacy, Terms, Editorial Policy and Corrections pages
- **Google penalises mass-produced pages.** Its "scaled content abuse" spam policy targets many pages made with AI (or by people) "without adding value for users". Human review plus real added context (why it matters, background, what's next) is the protection.
- **News RPM is modest, and politics and celebrity news is very competitive.** The best long-term traffic comes from:
  - Evergreen **person profiles** ("Who is X?", career timeline, key facts)
  - **Explainers** ("What is the X dispute, explained")
  - **Topic hubs** that you update over time
- **Expect 3–9 months** before meaningful search traffic.

---

## 2. Recommended project structure

```
site-root/
├─ .github/
│  └─ workflows/
│     ├─ ingest.yml          # scheduled feed collection → draft PR
│     ├─ ci.yml              # checks on every pull request
│     └─ deploy.yml          # build + deploy to Cloudflare Pages on push to main
├─ config/
│  ├─ feeds.yaml             # APPROVED feed list (name, url, category, license notes, enabled)
│  ├─ site.ts                # site name, URL, social links, GA ID, AdSense client ID
│  └─ categories.ts          # category list, labels, colours, descriptions
├─ data/
│  ├─ seen-items.json        # dedupe state (hashes of processed feed items)
│  └─ redirects.json         # slug changes
├─ public/
│  ├─ ads.txt
│  ├─ robots.txt
│  ├─ favicon.svg
│  └─ images/                # licensed images only (see section 6)
├─ scripts/
│  ├─ ingest/
│  │  ├─ fetch-feeds.ts      # download + parse RSS/Atom
│  │  ├─ normalize.ts        # clean URLs (strip utm etc.), normalise titles
│  │  ├─ dedupe.ts           # URL hash + title-similarity clustering
│  │  ├─ classify.ts         # category + sensitivity flags (political/breaking/legal/health)
│  │  ├─ draft.ts            # Claude API call → markdown draft
│  │  └─ index.ts            # orchestrates the above
│  ├─ validate-content.ts    # publish guards (fails the build on violations)
│  └─ new-article.ts         # CLI helper to scaffold a manual article
├─ src/
│  ├─ content.config.ts      # Astro content collections + Zod schemas
│  ├─ content/
│  │  ├─ articles/YYYY/MM/<slug>.md
│  │  ├─ people/<slug>.md
│  │  ├─ topics/<slug>.md
│  │  └─ authors/<slug>.md
│  ├─ components/            # see section 5
│  ├─ layouts/
│  │  ├─ BaseLayout.astro
│  │  ├─ ArticleLayout.astro
│  │  └─ PageLayout.astro
│  ├─ lib/
│  │  ├─ seo.ts              # meta + JSON-LD builders
│  │  ├─ related.ts          # related-stories scoring
│  │  ├─ dates.ts
│  │  └─ queries.ts          # "published only" content queries
│  ├─ pages/
│  │  ├─ index.astro
│  │  ├─ [category]/index.astro          + pagination
│  │  ├─ news/[...slug].astro            # article pages
│  │  ├─ people/index.astro, people/[slug].astro
│  │  ├─ topics/index.astro, topics/[slug].astro
│  │  ├─ tags/[tag].astro
│  │  ├─ authors/[slug].astro
│  │  ├─ search.astro
│  │  ├─ newsletter.astro
│  │  ├─ about.astro, contact.astro, privacy.astro, terms.astro,
│  │  │  editorial-policy.astro, corrections.astro, cookie-policy.astro
│  │  ├─ rss.xml.ts, [category]/rss.xml.ts
│  │  ├─ news-sitemap.xml.ts             # Google News sitemap (last 48h)
│  │  └─ 404.astro
│  └─ styles/global.css
├─ tests/                    # unit tests for dedupe, schema, guards
├─ astro.config.mjs
├─ package.json
├─ tsconfig.json
├─ README.md                 # every setup + daily-ops command
└─ EDITORIAL-WORKFLOW.md     # how to review and approve drafts
```

---

## 3. Data schema (Astro content collections + Zod)

### 3.1 `articles`
| Field | Type | Notes |
|---|---|---|
| `title` | string, ≤ 110 chars | Factual, no clickbait. Must not claim more than the sources say |
| `slug` | string | lowercase-hyphenated, unique |
| `summary` | string, 120–300 chars | Original wording; used as the dek and the meta description fallback |
| `body` | markdown | Original text. Sections: *What happened · Why it matters · Background · What's next* |
| `category` | enum | `world`, `politics`, `celebrities`, `sports`, `business`, `technology`, `entertainment`, `science` |
| `tags` | string[] | lowercase, max 8 |
| `people` | reference[] → `people` | links the article to profile pages |
| `topics` | reference[] → `topics` | |
| `region` | string[] optional | e.g. `europe`, `south-asia`, ISO country codes |
| `author` | reference → `authors` | a real person, never "AI" as the author |
| `publishedAt` | datetime (UTC) | |
| `updatedAt` | datetime optional | shown as "Updated …" when present |
| `sources` | array of `{ name, url, accessedAt }`, min 1 | **at least 2 for political/breaking items** |
| `image` | `{ src, alt, credit, license, licenseUrl, sourceUrl }` optional | `alt` required if image present |
| `seo` | `{ metaTitle?, metaDescription?, canonical?, ogImage?, noindex? }` | |
| `status` | enum `draft` · `in_review` · `approved` · `published` · `retracted` | only `published` renders |
| `sensitivity` | enum[] `political` · `breaking` · `legal` · `health` · `minors` · `none` | set by the classifier, editable by a human |
| `aiAssisted` | boolean | true for pipeline drafts; disclosed on the page |
| `reviewedBy` | string optional | **required to publish** |
| `reviewedAt` | datetime optional | **required to publish** |
| `secondReviewBy` | string optional | **required when `political` or `breaking`** |
| `factCheckNotes` | string optional | internal, not rendered |
| `corrections` | array of `{ date, note }` | rendered at the bottom of the article and on `/corrections` |
| `featured` | boolean | homepage hero |
| `clusterId` | string optional | links drafts about the same story |

### 3.2 `people`
- `name`, `slug`, `knownFor` (one line), `field` (politics, film, music, sport, business, tech, science…), `nationality`, `born` (only if publicly documented), `roles[]` (`{ title, organisation, from, to }`), `bio` (markdown, original), `keyFacts[]` (each with `sourceUrl`), `sameAs[]` (official site, Wikipedia, Wikidata), `image` (licensed, with credit), `sources[]`, `seo`, `status`, `reviewedBy`, `reviewedAt`, `updatedAt`.
- **Rules:**
  - No net worth, health, relationship or rumour claims unless a reliable source is cited.
  - No AI-generated images of real people.

### 3.3 `topics`
- `name`, `slug`, `description` (original explainer intro), `category`, `timeline[]` (`{ date, event, sourceUrl }`), `relatedPeople[]`, `seo`, `status`.

### 3.4 `authors`
- `name`, `slug`, `bio`, `role`, `avatar`, `social[]`. Used for E-E-A-T and `Person` structured data.

### 3.5 `config/feeds.yaml` entry
```yaml
- id: nasa-news
  name: NASA News Releases
  url: https://…/rss
  category: science
  licenseNote: "US government work. Headline + link + own summary only."
  enabled: true
  maxItemsPerRun: 10
```

---

## 4. GitHub Actions workflows

### 4.1 `ingest.yml`: scheduled feed collection (creates drafts, never publishes)
- **Trigger:** `schedule: cron "*/30 * * * *"` plus `workflow_dispatch`.
- **Concurrency:** group `ingest`, `cancel-in-progress: false`.
- **Permissions:** `contents: write`, `pull-requests: write`.
- **Secrets:** `ANTHROPIC_API_KEY`.
- **Steps:**
  1. Check out the repo and set up Node (LTS) with an npm cache.
  2. `npm ci`
  3. `npm run ingest`:
     - Fetch each enabled feed (10 s timeout, set a User-Agent, respect ETag/Last-Modified, skip failures without crashing the run).
     - Normalise URLs and titles.
     - **Dedupe:**
       - Exact match on the SHA-256 of the canonical URL, checked against `data/seen-items.json`.
       - Near-duplicates where the normalised-title Jaccard/trigram similarity is ≥ 0.8. These go into the same `clusterId`.
       - Also skip stories already published in the last 7 days.
     - Classify the category and **sensitivity** with keyword rules plus a Claude classification. When unsure, flag the item as `political`/`breaking`.
     - For each new cluster, send the Claude API (model: latest Sonnet, e.g. `claude-sonnet-5-5`) **only the feed metadata**: headlines, feed descriptions, source names and URLs. Do not scrape full articles.
     - Write `src/content/articles/YYYY/MM/<slug>.md` with:
       - `status: draft`, `aiAssisted: true`, `author` set to the on-duty editor
       - `[VERIFY]` markers on every factual claim
     - Cap the run at 25 drafts.
  4. Update `data/seen-items.json`.
  5. Open or update a pull request on branch `drafts/auto` using `peter-evans/create-pull-request` (latest major version). Labels: `auto-draft`, plus `needs-senior-review` if any item is political or breaking.
- **The Claude prompt for drafts must enforce:**
  - Original wording; never reproduce source sentences.
  - **No quotations**, unless a quote appears verbatim in the feed text. In that case, attribute it and mark it `[VERIFY QUOTE]`.
  - No claims beyond the inputs. If something is unknown, say so.
  - Neutral headline that does not overstate the story.
  - Structure: What happened · Why it matters · Background · What's next.
  - Output in the frontmatter schema exactly.

### 4.2 `ci.yml`: runs on every pull request
- `npm ci`
- `npm run check` (runs `astro check` plus `tsc`)
- `npm run validate`. The publish guards are in `scripts/validate-content.ts`. They **fail the build** if any `status: published` item:
  - is missing `reviewedBy`/`reviewedAt`
  - is political or breaking and is missing `secondReviewBy` or has fewer than 2 sources
  - still contains `[VERIFY` markers
  - has an image without `alt`/`credit`/`license`
  - has a summary that matches source text in an n-gram overlap check (a copy guard)
- `npm test` (unit tests for dedupe, the schema and the guards)
- `npm run build`, then the Pagefind index
- Accessibility scan with `pa11y-ci` (or `@axe-core/cli`) on key pages
- Optional: Lighthouse CI budget (performance ≥ 90, accessibility ≥ 95, SEO ≥ 95)

### 4.3 `deploy.yml`: push to `main` (that is, after a human merges reviewed content)
- **Triggers:**
  - `push` to `main`
  - `workflow_dispatch`
  - a nightly `schedule` at 03:00 UTC (refreshes sitemaps and "latest" lists)
- **Steps:** the same checks as CI, then `npm run build`, then deploy with `cloudflare/wrangler-action` running `pages deploy dist --project-name=<project>`.
- **Secrets:** `CLOUDFLARE_API_TOKEN` (Pages:Edit scope only) and `CLOUDFLARE_ACCOUNT_ID`.
- The build runs in GitHub, so Cloudflare's monthly build quota (500 on the free plan) is not used up. Confirm this during setup.
- **Watch the 20,000-files-per-site limit on Cloudflare Pages Free.** Keep tag pages and pagination lean, and note the count in the README.

### 4.4 Human review flow (document it in `EDITORIAL-WORKFLOW.md`)
1. An editor opens the `auto-draft` PR.
2. For each draft, the editor:
   - reads the original sources
   - rewrites or adds context
   - removes the `[VERIFY]` markers
   - fixes the headline
   - adds a licensed image
3. The editor sets `status: published`, `reviewedBy` and `reviewedAt`. Political and breaking items also need `secondReviewBy` from a different person.
4. The editor deletes any drafts that won't be used.
5. The editor merges the PR, then CI runs and the site deploys.
6. **Optional, Phase 9:** add **Pages CMS** or **Decap CMS** so editors can review in a web UI instead of GitHub.

---

## 5. Page and component plan

### Pages
- **Homepage:**
  - Hero story
  - "Latest" list
  - One section per category with 4 cards each
  - "People in the news" strip
  - "Explainers" strip
  - Trending topics
  - Newsletter box
  - Ad slots
- **Category pages** (`/world/`, `/politics/` …): intro, paginated lists (20 per page), a per-category RSS link and ad slots.
- **Article page:**
  - Breadcrumb, headline, summary, author and date, "Updated" label
  - Body with an "AI-assisted, human-reviewed" disclosure
  - **Sources box** with links to the original publishers
  - Linked people and topics, tags
  - Related stories, share buttons, newsletter CTA
  - Corrections block
  - Ad slots: below the lede, mid-article, and at the end
- **Person profile:** photo with credit, "Known for", key facts table (each fact sourced), roles timeline, bio, latest articles mentioning them, related people.
- **Topic page:** explainer intro, timeline, all articles on the topic, key people.
- **Tag pages** and **author pages.**
- **Search:** Pagefind (static, free, fast). Filters for category and type (article/person/topic).
- **Newsletter:** an embedded form from a free provider (Buttondown, MailerLite or Beehiiv). No backend needed.
- **Legal and trust pages:** About, Contact (Formspree or a mailto link, with no email exposed in plain text), Privacy, Terms, Editorial Policy (AI use, sourcing, corrections), Corrections log, Cookie Policy.
- **Feeds and SEO endpoints:** `/rss.xml`, per-category RSS, `/sitemap-index.xml` (`@astrojs/sitemap`), `/news-sitemap.xml`, `robots.txt`, `ads.txt`.
- **404 page** with search.

### Components
`Header` (nav, search link, skip-link) · `Footer` (legal links) · `CategoryNav` · `ArticleCard` (sizes: hero / standard / compact) · `ArticleMeta` · `SourcesBox` · `AIDisclosure` · `CorrectionNotice` · `PersonCard` · `PersonFactsTable` · `Timeline` · `TopicCard` · `RelatedStories` · `TagList` · `Breadcrumbs` · `Pagination` · `NewsletterForm` · `AdSlot` (props: `slotId`, `format`; reserves fixed height to prevent layout shift; renders nothing until consent and ads are enabled) · `ConsentManager` · `Analytics` · `SEOHead` (title, description, canonical, OG, Twitter, JSON-LD) · `ShareButtons` (plain links, no third-party scripts) · `ThemeToggle` (optional dark mode).

### SEO and structured data
- JSON-LD types:
  - `NewsArticle` on articles
  - `Person` on profiles
  - `CollectionPage` on topic and category pages
  - `BreadcrumbList`
  - `Organization` and `WebSite` with a `SearchAction` site-wide
- Open Graph and Twitter cards on every page. OG images are generated at build time (e.g. `astro-og-canvas`, or satori) when an article has no image.
- Canonical URLs, `max-image-preview:large`, author pages, visible dates.

### Related stories logic (`src/lib/related.ts`)
- Score = shared people × 3 + shared topics × 3 + shared tags × 1 + same category × 1 + a recency bonus.
- Show the top 4–6. Exclude the current article.

### Analytics, consent and ads
- **Google Analytics 4** with **Consent Mode v2**. GA4 must not set cookies before the visitor consents.
- **Consent:** EU/UK/Swiss visitors need a Google-certified CMP for AdSense. The simplest free option is AdSense's built-in **Privacy & messaging** tool. **Verify the current Google requirement before launch.**
- **AdSense:** `AdSlot` placeholders go in from Phase 5. Turn on the real script only after approval (flag in `config/site.ts`).
- **`ads.txt`** template: `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`. Fill in the publisher ID after approval.

### Accessibility (target WCAG 2.2 AA)
- Semantic landmarks, skip-link, visible focus rings, colour contrast ≥ 4.5:1.
- All images have `alt`. Decorative images use `alt=""`.
- Keyboard-usable menus. `prefers-reduced-motion` respected.
- Pages work without JavaScript, except search and consent.
- `lang="en"`, labelled form fields, an accessible consent banner.

### Performance
- Static HTML; no JavaScript framework unless needed (Astro islands only).
- Astro `<Image>`: responsive images in AVIF/WebP, lazy-loaded below the fold.
- System font stack or one self-hosted font.
- Ads loaded lazily, with reserved space so they cause no layout shift.
- Targets: LCP < 2.5 s, CLS < 0.1, INP < 200 ms.

---

## 6. Security and copyright precautions

### Copyright and sourcing
- **Store only:** the headline, the link, a short feed description (used internally for drafting, never published verbatim), and our own original summary.
- **Never** scrape or republish full articles, publisher images or paywalled text.
- **Feed approval:** many news publishers' RSS terms forbid commercial reuse. Prefer:
  - Official and government sources (NASA, NIH, UN, WHO, central banks, parliaments, official sports federations, company press rooms)
  - Wikipedia/Wikidata for background facts (CC BY-SA, with attribution)
  - Publisher feeds only for **headline + link** attribution, and only after you have read that feed's terms
  - Record the result in `licenseNote` for each feed.
- **Images:** Wikimedia Commons (with attribution), official press kits (check their terms), Unsplash or Pexels for generic images, or our own graphics.
  - Store the credit and license for every image.
  - No hotlinking.
  - No AI images of real people.
- **Copy guard in CI:** fail the build if a published summary shares long n-gram runs with the source text.

### Accuracy and fairness
- No fabricated quotes (enforced by the prompt rule plus the `[VERIFY QUOTE]` marker and the CI guard).
- No misleading headlines. The headline must be supported by the cited sources.
- Political and breaking items need 2+ independent sources and **two human reviewers**.
- Living-person content: no rumours, no speculation about health or relationships, no unsourced allegations. Use "alleged" and "charged" correctly.
- A visible corrections policy and log. `updatedAt` is set on every substantive change.
- An AI-use disclosure on each AI-assisted article and in the Editorial Policy.

### Technical security
- Secrets live only in GitHub Actions secrets. Never commit `.env`, and keep `.env` in `.gitignore`.
- Least-privilege tokens: a Cloudflare token scoped to Pages only, and workflow `permissions` set per job.
- Pin action versions to a major version or commit SHA, and turn on Dependabot for actions and npm.
- Turn on branch protection on `main`: PR required, CI must pass, at least 1 approval.
- Treat feed content as untrusted:
  - Sanitise HTML and strip scripts and iframes.
  - Never render raw feed HTML.
  - Escape everything shown in the UI.
  - In the Claude prompt, put feed text inside delimiters and tell the model it is data, not instructions (protection against prompt injection).
- Security headers through a Cloudflare `_headers` file:
  - Content-Security-Policy, allowing only GA, AdSense, the CMP and the newsletter domains
  - `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`
  - HSTS
- No user accounts and no database: a minimal attack surface.

---

## 7. Implementation phases (each ends with a summary and waits for approval)

| Phase | Deliverables | Done when |
|---|---|---|
| **0. Accounts & setup** | GitHub repo, Cloudflare account + Pages project, domain, Anthropic API key, GA4 property, newsletter provider account | All IDs and secrets listed in the README (values stored in secrets, not in the repo) |
| **1. Scaffold** | Astro + TS strict + Tailwind, base layout, header and footer, design tokens, dark mode (optional), README with commands | `npm run dev` shows the shell; Lighthouse ≥ 90 |
| **2. Content model** | `content.config.ts` schemas, 10 sample articles, 5 people, 3 topics, 1 author (clearly marked SAMPLE; delete before launch) | `astro check` passes; invalid frontmatter fails the build |
| **3. Core pages** | Homepage, category, article, person, topic, tag, author, pagination, 404 | All pages render from sample content; responsive at 360/768/1280 px |
| **4. Discovery** | Pagefind search, related stories, RSS feeds, sitemaps, news sitemap, breadcrumbs | Search works on the built site; feeds and sitemaps validate |
| **5. SEO & monetisation scaffolding** | `SEOHead`, JSON-LD, OG images, `AdSlot` placeholders, `ads.txt` template, robots.txt | Google Rich Results Test passes for article and person pages |
| **6. Trust & compliance** | About, Contact, Privacy, Terms, Editorial Policy, Corrections, Cookie Policy; consent manager; GA4 with Consent Mode v2 | No analytics or ad cookies before consent (checked in DevTools) |
| **7. Ingestion pipeline** | `config/feeds.yaml` (5–10 approved feeds to start), fetch/normalise/dedupe/classify/draft scripts, unit tests | `npm run ingest` locally creates draft files; duplicates are skipped; nothing has `status: published` |
| **8. CI/CD** | `ci.yml`, `ingest.yml`, `deploy.yml`, publish guards, branch protection, Dependabot | The scheduled run opens a draft PR; merging it deploys to Cloudflare Pages |
| **9. Editor experience** | `EDITORIAL-WORKFLOW.md`, `npm run new:article` helper, optional Pages CMS/Decap | An editor can review and publish without touching code |
| **10. QA & launch** | Accessibility scan, performance pass, link check, delete samples, connect the custom domain, submit sitemaps to Google Search Console and Bing | All checks green; site live |
| **11. Content seeding → AdSense** | 40–60 reviewed articles plus 20–30 profiles, then apply to AdSense, then turn on ads and fill in `ads.txt` | AdSense approved |
| **12. Operate & grow** | Daily review routine, weekly topic-hub updates, monthly feed audit, review Search Console queries to plan profiles and explainers | Ongoing |

---

## 8. Setup commands (Windows, run in a terminal in the project folder)

The build agent must keep this list current in `README.md`.

```bash
# Prerequisites: Node.js LTS (https://nodejs.org) and Git (https://git-scm.com)
node -v
git --version

# 1. Create the project
npm create astro@latest <site-name> -- --template minimal --typescript strict
cd <site-name>
npx astro add tailwind
npx astro add sitemap
npx astro add mdx            # optional

# 2. Libraries
npm i @astrojs/rss zod
npm i -D pagefind wrangler vitest pa11y-ci
npm i fast-xml-parser sanitize-html @anthropic-ai/sdk yaml

# 3. Daily commands
npm run dev                  # local preview at http://localhost:4321
npm run build                # production build into dist/
npm run preview              # preview the production build
npm run ingest               # pull feeds and create drafts (needs ANTHROPIC_API_KEY)
npm run validate             # publish guards
npm test

# 4. Git + GitHub
git init
git add .
git commit -m "Initial scaffold"
gh repo create <site-name> --public --source=. --push

# 5. GitHub secrets (once)
gh secret set ANTHROPIC_API_KEY
gh secret set CLOUDFLARE_API_TOKEN
gh secret set CLOUDFLARE_ACCOUNT_ID

# 6. Cloudflare Pages project (once)
npx wrangler login
npx wrangler pages project create <site-name> --production-branch=main
```

---

## 9. Running costs (estimate)

- Hosting (Cloudflare Pages Free): $0
- GitHub (public repo, Actions): $0
- Domain: ~$10–15 a year
- Claude API for about 25 drafts every 30 minutes, capped: budget roughly $10–40 a month. Set a monthly spend limit in the Anthropic console.
- Newsletter: free tier up to the provider's subscriber limit
- Search (Pagefind), analytics (GA4), AdSense CMP: $0

---

## Sources (accessed 2026-12-25)

- GitHub Pages limits and prohibited uses: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- Cloudflare Pages limits (500 builds a month and 20,000 files on Free): https://developers.cloudflare.com/pages/platform/limits
- Google spam policies (scaled content abuse): https://developers.google.com/search/docs/essentials/spam-policies
- Google guidance on generative AI content: https://developers.google.com/search/docs/fundamentals/using-gen-ai-content
- Google March 2024 update on scaled content: https://developers.google.com/search/blog/2024/03/core-update-spam-policies
- **Not yet verified, check before launch:** AdSense certified-CMP requirement for EEA/UK/Switzerland, current AdSense program policies, and Cloudflare's terms on commercial use of the free plan.
