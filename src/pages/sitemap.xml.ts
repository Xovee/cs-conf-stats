import type { APIRoute } from 'astro';
import { getAllConferenceDetails, SITE_URL } from '../lib/conferences';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = () => {
  const urls: Array<{ loc: string; priority: string; changefreq: string }> = [
    { loc: `${SITE_URL}/`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${SITE_URL}/conferences/`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${SITE_URL}/compare/`, priority: '0.8', changefreq: 'weekly' },
    { loc: `${SITE_URL}/fun-facts/`, priority: '0.8', changefreq: 'weekly' },
  ];

  for (const conf of getAllConferenceDetails()) {
    urls.push({
      loc: `${SITE_URL}/conferences/${conf.slug}/`,
      priority: '0.8',
      changefreq: 'monthly',
    });
    for (const ev of conf.allEvents) {
      urls.push({
        loc: `${SITE_URL}/conferences/${conf.slug}/${ev.year}/`,
        priority: '0.6',
        changefreq: 'yearly',
      });
    }
  }

  // Intentionally omits <lastmod> so generated output stays reproducible and honest.
  const entries = urls
    .map(
      (u) =>
        `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
