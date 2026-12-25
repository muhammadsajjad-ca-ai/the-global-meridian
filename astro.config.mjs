// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// SITE_URL and BASE_PATH are set by the deploy workflow.
//  - GitHub Pages preview: SITE_URL=https://<user>.github.io  BASE_PATH=/the-global-meridian
//  - Cloudflare (live domain): SITE_URL=https://www.yourdomain.com  BASE_PATH=/
const site = process.env.SITE_URL || 'http://localhost:4321';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/search/') && !page.includes('/404'),
    }),
  ],
});
