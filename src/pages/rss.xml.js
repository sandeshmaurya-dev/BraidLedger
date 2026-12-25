import rss from '@astrojs/rss';
import { guides } from '../lib/data.mjs';
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from '../lib/site.mjs';

/**
 * Guides feed. RSS items point at the trailing-slash guide URLs.
 * Styles and state pages change with the data release, not on a publishing
 * schedule, so the feed focuses on the editorial guides.
 */
export async function GET(context) {
  const items = [...guides]
    .sort((a, b) => String(b.updated).localeCompare(String(a.updated)))
    .map((guide) => ({
      title: guide.title,
      description: guide.description,
      pubDate: new Date(`${guide.updated || '2026-12-23'}T12:00:00Z`),
      link: `/guides/${guide.slug}/`,
      categories: [guide.category, 'Braiding business', 'Braid pricing'],
      author: SITE_NAME,
    }));

  return rss({
    title: `${SITE_NAME} — Braid pricing & cost guides`,
    description: SITE_DESCRIPTION,
    site: context.site || SITE_URL,
    trailingSlash: true,
    items,
    customData: `<language>en-us</language><copyright>© 2026 ${SITE_NAME}</copyright>`,
  });
}
