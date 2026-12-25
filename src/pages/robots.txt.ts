import type { APIRoute } from 'astro';
import { SITE_URL } from '../lib/site.mjs';

/**
 * Crawl directives. BraidLedger is a public, static reference site and is
 * explicitly open to search and AI answer-engine crawlers. Indexing of HTML
 * pages is controlled per page with meta robots (404 and legal previews are
 * noindex); there is no private or gated area to hide.
 */
const AI_AGENTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'Amazonbot',
  'meta-externalagent',
  'cohere-ai',
];

export const GET: APIRoute = () => {
  const lines = [
    '# robots.txt for BraidLedger',
    `# ${SITE_URL}/`,
    '',
    'User-agent: *',
    'Allow: /',
    '',
    '# Search and AI answer-engine crawlers are welcome.',
    '# Public content can be quoted or summarised with attribution to BraidLedger.',
    ...AI_AGENTS.flatMap((agent) => [`User-agent: ${agent}`, 'Allow: /', '']),
    `Sitemap: ${SITE_URL}/sitemap-index.xml`,
    '',
  ];
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
