import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// PUBLIC_SITE_URL wins. On Vercel, fall back to the project's production domain
// (custom domain if assigned, otherwise the *.vercel.app URL) so canonical,
// Open Graph, sitemap and robots URLs always match the domain actually serving.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = (
  process.env.PUBLIC_SITE_URL ||
  (vercelHost ? `https://${vercelHost}` : 'https://braidledger.com')
).replace(/\/+$/, '');

// https://astro.build/config
export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  integrations: [
    sitemap({
      filter: (page) => !/\/(404|privacy-policy-preview)\/?$/.test(page),
      serialize(item) {
        const url = item.url;
        if (url.endsWith('/braid-pricing-calculator/') || url.endsWith('/braid-cost-calculator/')) {
          return { ...item, changefreq: 'monthly', priority: 0.9 };
        }
        return item;
      },
    }),
  ],
  devToolbar: { enabled: false },
});
