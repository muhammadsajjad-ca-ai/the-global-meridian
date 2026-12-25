# The Global Meridian: notes for AI coding agents

## Non-negotiable rules
- Never set `status: published` on content yourself. Only human editors publish. Feed-robot output is always `status: draft`.
- Never weaken `scripts/lib/guards.ts` (reviewer; 2 independent sources for anything political/breaking; second reviewer for political news and breaking stories; `[VERIFY]` markers; copy guard). The one-reviewer rule for evergreen explainers/profiles was approved by the owner on 2026-12-25.
- Never write news facts, quotes or people facts from memory. Sample content must be `sample: true` and clearly fictional.
- Internal links must use `url()` from `src/lib/url.ts` (the site runs under a base path on GitHub Pages).
- Feature switches live in `src/config/site.ts`; secrets only in GitHub/Cloudflare settings, never in the repo.
- Before finishing a change, run `npm run ci` (check → validate → test → build).

## Key docs
README.md (commands) · EDITORIAL-WORKFLOW.md · GO-LIVE.md · brand/BRAND.md · docs/WEBSITE-PLAN.md

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
