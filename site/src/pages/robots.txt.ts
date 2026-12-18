import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const publicado = import.meta.env.PUBLIC_PUBLICAR === 'true';
  const corpo = publicado
    ? `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /obrigado\n\nSitemap: ${new URL('sitemap-index.xml', site).href}\n`
    : `User-agent: *\nDisallow: /\n`;
  return new Response(corpo, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
