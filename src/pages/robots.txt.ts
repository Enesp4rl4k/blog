import type { APIRoute } from 'astro';
import { yol } from '../lib/icerik';

export const GET: APIRoute = ({ site }) => {
  const taban = site ?? new URL('http://localhost:4321');
  const harita = new URL(yol('/sitemap-index.xml'), taban).href;
  const govde = `User-agent: *\nAllow: /\n\nSitemap: ${harita}\n`;

  return new Response(govde, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
