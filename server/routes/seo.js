const express = require('express');
const pool = require('../db/pool');

const router = express.Router();

const STATIC_PUBLIC_ROUTES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/about', changefreq: 'monthly', priority: '0.8' },
  { path: '/academics', changefreq: 'weekly', priority: '0.9' },
  { path: '/nep-labs', changefreq: 'monthly', priority: '0.8' },
  { path: '/digital-magazine', changefreq: 'weekly', priority: '0.8' },
  { path: '/scholarships', changefreq: 'weekly', priority: '0.9' },
  { path: '/notices', changefreq: 'daily', priority: '0.9' },
  { path: '/gallery', changefreq: 'weekly', priority: '0.7' },
  { path: '/admissions', changefreq: 'weekly', priority: '0.9' },
  { path: '/contact', changefreq: 'monthly', priority: '0.8' },
];

function getSiteUrl(req) {
  if (process.env.SITE_URL) {
    return process.env.SITE_URL.replace(/\/+$/, '');
  }
  const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.get('host');
  return host ? `${protocol}://${host}` : 'https://pmshrigirlsdabra.com';
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatDate(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().split('T')[0];
}

// GET /robots.txt
router.get('/robots.txt', (req, res) => {
  const siteUrl = getSiteUrl(req);
  const content = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /staff',
    'Disallow: /dashboard',
    'Disallow: /login',
    'Disallow: /api',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n');

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  return res.status(200).send(content);
});

// GET /sitemap.xml
router.get('/sitemap.xml', async (req, res) => {
  const siteUrl = getSiteUrl(req);
  const today = new Date().toISOString().split('T')[0];

  const urls = STATIC_PUBLIC_ROUTES.map((route) => ({
    loc: `${siteUrl}${route.path}`,
    lastmod: today,
    changefreq: route.changefreq,
    priority: route.priority,
  }));

  try {
    const [noticesRes, epatrikaRes] = await Promise.all([
      pool.query('SELECT id, created_at FROM notices ORDER BY created_at DESC LIMIT 200'),
      pool.query(
        "SELECT id, created_at FROM epatrika_entries WHERE status = 'APPROVED' ORDER BY created_at DESC LIMIT 200"
      ),
    ]);

    for (const notice of noticesRes.rows) {
      urls.push({
        loc: `${siteUrl}/notices?id=${notice.id}`,
        lastmod: formatDate(notice.created_at) || today,
        changefreq: 'weekly',
        priority: '0.7',
      });
    }

    for (const entry of epatrikaRes.rows) {
      urls.push({
        loc: `${siteUrl}/digital-magazine?id=${entry.id}`,
        lastmod: formatDate(entry.created_at) || today,
        changefreq: 'monthly',
        priority: '0.6',
      });
    }
  } catch (err) {
    console.error('Sitemap dynamic query warning:', err.message);
  }

  const xmlItems = urls
    .map((u) => {
      const parts = [
        '  <url>',
        `    <loc>${escapeXml(u.loc)}</loc>`,
        u.lastmod ? `    <lastmod>${u.lastmod}</lastmod>` : null,
        `    <changefreq>${u.changefreq}</changefreq>`,
        `    <priority>${u.priority}</priority>`,
        '  </url>',
      ].filter(Boolean);
      return parts.join('\n');
    })
    .join('\n');

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    xmlItems,
    '</urlset>',
  ].join('\n');

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  return res.status(200).send(xml);
});

module.exports = router;
