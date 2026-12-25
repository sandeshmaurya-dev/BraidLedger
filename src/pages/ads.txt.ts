import type { APIRoute } from 'astro';
import { ADSENSE_CLIENT, ADS_ENABLED, SITE_URL } from '../lib/site.mjs';

/**
 * Authorized Digital Sellers (ads.txt), generated at build time.
 * Google's line uses the publisher ID without the "ca-" prefix, e.g.
 *   google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0
 * When AdSense is not configured we publish a comment-only file so hosts and
 * crawlers get a valid 200 response instead of a 404.
 */
export const GET: APIRoute = () => {
  let body: string;
  if (ADS_ENABLED) {
    const pub = ADSENSE_CLIENT.replace(/^ca-/, '');
    body = [
      '# ads.txt for BraidLedger — generated at build time',
      `# ${SITE_URL}/`,
      'google.com, ' + pub + ', DIRECT, f08c47fec0942fa0',
      '',
    ].join('\n');
  } else {
    body = [
      '# ads.txt for BraidLedger',
      '# No advertising partners are configured for this build.',
      '# Set PUBLIC_ADSENSE_CLIENT=ca-pub-... and rebuild to publish a Google line.',
      '',
    ].join('\n');
  }
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
