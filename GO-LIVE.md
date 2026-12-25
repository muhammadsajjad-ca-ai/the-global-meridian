# Go-live checklist: domain → Cloudflare → AdSense

Do these in order. Each step says what it costs.

## Step 1: Real content first ($0, 4–8 weeks)
- [ ] Add 40–60 reviewed articles and 20–30 people profiles (see EDITORIAL-WORKFLOW.md).
- [ ] Replace the `editorial-desk` author with real named editors in `src/content/authors/`, and update `author:` in articles.
- [ ] Delete the samples: `npm run samples:remove` (check the list), then `npm run samples:remove -- --yes`.
- [ ] Ask a lawyer to review the Privacy, Terms and Cookie pages (they are good templates, not legal advice).

## Step 2: Domain (~$10–15/year)
- [ ] Check that the name is free: search the domain, the social handles, and trademark databases (USPTO, WIPO Global Brand Database, and your country's registry).
- [ ] Buy the domain. Cloudflare Registrar sells at cost, and keeping everything in one account is simplest.
- [ ] Create email addresses (e.g. hello@, corrections@, ads@) using Cloudflare Email Routing (free) to forward to your inbox.
- [ ] Put them in `src/config/site.ts` (`contactEmail`, `correctionsEmail`, `advertisingEmail`) and add the social profile URLs.

## Step 3: Cloudflare Pages ($0)
1. Create a Cloudflare account, then go to **Workers & Pages → Create → Pages → Direct Upload**. Name it `the-global-meridian`.
2. Create an API token: **My Profile → API Tokens → Create Token → "Cloudflare Pages: Edit"**.
3. In GitHub, set the secrets and variables:
   ```bash
   gh secret set CLOUDFLARE_API_TOKEN
   gh secret set CLOUDFLARE_ACCOUNT_ID
   gh variable set CF_PAGES_PROJECT --body the-global-meridian
   gh variable set SITE_URL --body https://www.yourdomain.com
   ```
4. Run it: `gh workflow run "Deploy live (Cloudflare Pages)"`. From then on it deploys on every merge to `main`.
5. Cloudflare → your Pages project → **Custom domains** → add `www.yourdomain.com` and `yourdomain.com` (redirect the bare domain to `www`).
6. Turn off the GitHub Pages preview: GitHub → Actions → "Deploy preview (GitHub Pages)" → **Disable workflow**.

## Step 4: Google tools ($0)
- [ ] **Google Search Console:** add the domain and submit `https://www.yourdomain.com/sitemap-index.xml` and `/news-sitemap.xml`.
- [ ] **Bing Webmaster Tools:** import from Search Console.
- [ ] **Google Analytics 4:** create a property, then `gh variable set PUBLIC_GA_ID --body G-XXXXXXX`.
- [ ] **Newsletter:** create a free account (Buttondown, MailerLite or Beehiiv), copy the form action URL, then `gh variable set PUBLIC_NEWSLETTER_ACTION --body https://...`.
- [ ] **Contact form:** Formspree free plan, then `gh variable set PUBLIC_CONTACT_FORM_ACTION --body https://formspree.io/f/...`.

## Step 5: AdSense (after 4–8 weeks of steady publishing)
1. Apply at adsense.google.com with your domain. Google reviews the site (days to weeks).
2. While waiting, AdSense gives you a publisher ID (`ca-pub-…`):
   ```bash
   gh variable set PUBLIC_ADSENSE_CLIENT --body ca-pub-XXXXXXXXXXXXXXXX
   ```
3. Edit `public/ads.txt`: remove the `#` and put in your ID, so the line reads:
   `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`
4. **Consent for Europe/UK/Switzerland:** AdSense → **Privacy & messaging** → create a European regulations message (Google-certified CMP). *Check Google's current requirement before launch.*
5. **After approval:**
   - Create ad units in AdSense, then copy their slot IDs into `AD_SLOTS` in `src/config/site.ts`.
   - Switch ads on with `gh variable set PUBLIC_ADS_ENABLED --body true`.
   - Merge to `main` to deploy.

## Step 6: Switch on the feed robot
See README → "Switching on the feed robot". Start with `INGEST_LIMIT=10` and raise it as your review capacity allows.

## Never do these (they get sites banned from AdSense and Google)
- Publish unreviewed AI drafts in bulk.
- Copy other publishers' text or images.
- Use clickbait or misleading headlines.
- Click your own ads, or ask others to click them.
