# The Global Meridian

**The world, explained clearly.** A fast, static, ad-ready global news website built with Astro, TypeScript and Tailwind CSS.

- **Preview (now):** GitHub Pages, with no ads, no analytics and hidden from Google.
- **Live (later):** Cloudflare Pages on your own domain, with AdSense. See [GO-LIVE.md](GO-LIVE.md).
- **Editors:** how drafts are reviewed and published is in [EDITORIAL-WORKFLOW.md](EDITORIAL-WORKFLOW.md).
- **Brand:** logo, colours, voice and the social media kit are in [brand/BRAND.md](brand/BRAND.md).

---

## What's inside

| Area | Where |
|---|---|
| Pages: home, 8 categories, article, person, topic, tag, author, search, newsletter, legal | `src/pages/` |
| Content (Markdown files) | `src/content/articles/YYYY/MM/`, `people/`, `topics/`, `authors/` |
| Content schema (all fields + rules) | `src/content.config.ts` |
| Site name, emails, social links, feature switches | `src/config/site.ts` |
| Categories (names, colours, descriptions) | `src/config/categories.ts` |
| Approved RSS feeds | `config/feeds.yaml` |
| Feed robot (fetch → dedupe → classify → draft) | `scripts/ingest/` |
| Publish guards (block unreviewed or unsafe content) | `scripts/lib/guards.ts`, `scripts/validate-content.ts` |
| Automation | `.github/workflows/` |
| Logo and brand asset generator | `scripts/brand/build-brand.mjs` → `brand/`, `public/brand/` |

### Built-in features
- **Pages and layout:** responsive design, accessible markup (WCAG 2.2 AA target), skip link, keyboard-friendly navigation.
- **SEO:** Open Graph and Twitter cards, JSON-LD structured data (NewsMediaOrganization, WebSite + SearchAction, NewsArticle, ProfilePage/Person, BreadcrumbList, CollectionPage), sitemap, Google News sitemap, RSS (site-wide and per category), robots.txt.
- **Reading features:** static search (Pagefind), related stories, newsletter form, share links.
- **Ads and consent:**
  - AdSense-ready ad slots with reserved space, so pages don't jump when ads load.
  - `ads.txt` template.
  - Google Consent Mode v2 cookie banner. Google Analytics 4 loads only after the visitor consents.
- **Editorial safety:**
  - Drafts never publish.
  - Political and breaking stories need 2 sources and 2 reviewers.
  - A copy guard blocks text lifted from sources, and `[VERIFY]` markers must be cleared before anything goes live.

---

## Setup (Windows, macOS or Linux)

Prerequisites: [Node.js 24 LTS](https://nodejs.org) and [Git](https://git-scm.com). Optional: [GitHub CLI](https://cli.github.com).

```bash
git clone https://github.com/muhammadsajjad-ca-ai/the-global-meridian.git
cd the-global-meridian
npm install
npm run dev          # open http://localhost:4321
```

## Everyday commands

| Command | What it does |
|---|---|
| `npm run dev` | Local preview with live reload. Drafts are visible here (with a DRAFT banner) |
| `npm run build` | Production build into `dist/` plus the search index. Only `published` content is included |
| `npm run preview` | Serve the production build locally, with search working |
| `npm run check` | TypeScript and Astro type check |
| `npm run validate` | Publish guards (reviewer, sources, `[VERIFY]` markers, copy guard) |
| `npm test` | Unit tests |
| `npm run ci` | Everything above, in order |
| `npm run ingest -- --no-ai --dry-run` | Try the feed robot without writing anything |
| `npm run ingest -- --no-ai` | Create skeleton drafts from feeds ($0) |
| `npm run ingest` | AI drafts (needs `ANTHROPIC_API_KEY` set in your environment) |
| `npm run new:article -- "Headline here" politics` | Start a new hand-written draft |
| `npm run samples:remove` | List sample/placeholder content (add `-- --yes` to delete it) |
| `npm run brand` | Regenerate all logos, icons, social and OG images |

> **Windows Git Bash tip:** when setting `BASE_PATH=/something` in Git Bash, prefix the command with `MSYS_NO_PATHCONV=1`. Otherwise Git Bash turns the path into `C:/Program Files/Git/something`.

---

## GitHub setup (done once)

```bash
# 1. Create the repo and push (already done for this project)
gh repo create the-global-meridian --public --source=. --push

# 2. Turn on GitHub Pages with GitHub Actions as the source
gh api -X POST repos/{owner}/the-global-meridian/pages -f build_type=workflow

# 3. Let the feed robot open pull requests
gh api -X PUT repos/{owner}/the-global-meridian/actions/permissions/workflow \
  -f default_workflow_permissions=read -F can_approve_pull_request_reviews=true

# 4. (Recommended) protect main: PRs + passing CI required
#    GitHub → Settings → Branches → Add rule for "main" → Require a pull request,
#    Require status checks: "check"
```

## Switching on the feed robot (when you're ready)

```bash
gh variable set INGEST_ENABLED --body true      # runs every 30 minutes
gh secret set ANTHROPIC_API_KEY                 # optional: AI-written drafts (paste key when asked)
gh variable set INGEST_LIMIT --body 15          # optional: max drafts per run
gh workflow run "Feed robot (drafts only)"      # run once now
```
Without `ANTHROPIC_API_KEY` the robot still works. It creates skeleton drafts (headline + sources) for editors to write.
Set a monthly spend limit in the Anthropic Console.

> Pull requests opened by the robot don't trigger CI automatically (a GitHub rule for workflow-created PRs). Before merging, close and reopen the PR, or push an edit to it, so CI runs.

## Feature switches (environment variables)

| Variable | Effect |
|---|---|
| `SITE_URL`, `BASE_PATH` | Where the site lives (set by the deploy workflows) |
| `PUBLIC_NOINDEX=true` | Hide the whole site from search engines (preview) |
| `PUBLIC_SHOW_AD_PLACEHOLDERS=true` | Show grey boxes where ads will go |
| `PUBLIC_ADSENSE_CLIENT=ca-pub-…` + `PUBLIC_ADS_ENABLED=true` | Serve real AdSense ads |
| `PUBLIC_GA_ID=G-…` | Google Analytics 4 (after consent) |
| `PUBLIC_NEWSLETTER_ACTION=https://…` | Newsletter provider form URL |
| `PUBLIC_CONTACT_FORM_ACTION=https://…` | Contact form endpoint (e.g. Formspree) |
| `REQUIRE_NO_SAMPLES=true` | Launch mode: the build fails if sample content remains |

## Limits to keep in mind
- **Cloudflare Pages Free:** 20,000 files per site. Tag pages with fewer than 3 stories are `noindex`; prune old tags if the file count grows.
- **GitHub Pages:** previews only. Its terms don't allow running a commercial site on it, so ads go live on Cloudflare.
