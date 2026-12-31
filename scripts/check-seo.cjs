const fs = require('fs');
const path = require('path');
const { SITE_URL, buildSlugMap, readConferences, slugifySeries } = require('./seo-utils.cjs');

const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const conferences = readConferences(rootDir);
const slugBySeries = buildSlugMap(conferences);
const errors = [];
let datasetCount = 0;

function addError(message) {
  errors.push(message);
}

function readDistText(relativePath) {
  const filePath = path.join(distDir, relativePath);
  if (!fs.existsSync(filePath)) {
    addError(`dist/${relativePath} is missing.`);
    return '';
  }
  const text = fs.readFileSync(filePath, 'utf8');
  if (!text) addError(`dist/${relativePath} is empty.`);
  return text;
}

function expectedPagePaths() {
  const pages = [
    { path: 'index.html', canonical: `${SITE_URL}/` },
    { path: 'conferences/index.html', canonical: `${SITE_URL}/conferences/` },
    { path: 'compare/index.html', canonical: `${SITE_URL}/compare/` },
    { path: 'fun-facts/index.html', canonical: `${SITE_URL}/fun-facts/`, dataset: true },
  ];

  for (const conference of conferences) {
    const slug = slugBySeries.get(conference.series);
    pages.push({
      path: path.join('conferences', slug, 'index.html'),
      dataset: true,
      canonical: `${SITE_URL}/conferences/${slug}/`,
    });

    for (const event of conference.yearly_data) {
      pages.push({
        path: path.join('conferences', slug, String(event.year), 'index.html'),
        dataset: true,
        canonical: `${SITE_URL}/conferences/${slug}/${event.year}/`,
      });
    }
  }

  return pages;
}

function expectedRedirects() {
  const redirects = [
    { path: 'fun-fact.html', target: '/fun-facts/' },
    { path: 'catalog.html', target: '/conferences/' },
  ];
  const canonicalSlugs = new Set(slugBySeries.values());

  for (const conference of conferences) {
    const aliases = Array.isArray(conference.metadata.aliases) ? conference.metadata.aliases : [];
    const canonicalSlug = slugBySeries.get(conference.series);
    const legacySlugs = [...new Set(aliases.map(slugifySeries))].filter(slug => slug && slug !== canonicalSlug);

    for (const legacySlug of legacySlugs) {
      if (canonicalSlugs.has(legacySlug)) {
        addError(`${conference.series}: legacy slug "${legacySlug}" conflicts with a canonical conference slug.`);
        continue;
      }
      redirects.push({
        path: path.join('conferences', legacySlug, 'index.html'),
        target: `/conferences/${canonicalSlug}/`,
      });
      for (const event of conference.yearly_data) {
        redirects.push({
          path: path.join('conferences', legacySlug, String(event.year), 'index.html'),
          target: `/conferences/${canonicalSlug}/${event.year}/`,
        });
      }
    }
  }

  return redirects;
}

function checkIndexing(pathname, html) {
  if (/<meta\b(?=[^>]*\bname=["'](?:robots|googlebot)["'])[^>]*\bnoindex\b/i.test(html)) {
    addError(`dist/${pathname}: unexpected noindex on a canonical page or permanent redirect.`);
  }
}

function checkJsonLd(pathname, html, expectDataset) {
  const scripts = html.matchAll(/<script\b[^>]*\stype\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
  let scriptCount = 0;
  let datasets = 0;

  function visit(node) {
    if (!node || typeof node !== 'object') return;
    const type = node['@type'];
    if (type === 'Dataset' || (Array.isArray(type) && type.includes('Dataset'))) {
      datasets++;
      const description = node.description;
      if (typeof description !== 'string') {
        addError(`dist/${pathname}: Dataset.description must be a string.`);
      } else {
        const length = [...description.trim()].length;
        if (length < 50 || length > 5000) {
          addError(`dist/${pathname}: Dataset.description has ${length} characters (expected 50–5000).`);
        }
      }
    }
    Object.values(node).forEach(visit);
  }

  for (const [, json] of scripts) {
    scriptCount++;
    try {
      visit(JSON.parse(json));
    } catch (error) {
      addError(`dist/${pathname}: invalid JSON-LD in script ${scriptCount}: ${error.message}`);
    }
  }
  if (expectDataset && datasets !== 1) {
    addError(`dist/${pathname}: expected one Dataset, found ${datasets}.`);
  }
  datasetCount += datasets;
  return scriptCount;
}

function checkRedirect(redirect) {
  const html = readDistText(redirect.path);
  if (!html) return;
  checkIndexing(redirect.path, html);
  checkJsonLd(redirect.path, html);
  if (!html.includes(`<meta http-equiv="refresh" content="0; url=${redirect.target}"`)) {
    addError(`dist/${redirect.path}: missing redirect to ${redirect.target}.`);
  }
  if (!html.includes(`<link rel="canonical" href="${SITE_URL}${redirect.target}"`)) {
    addError(`dist/${redirect.path}: canonical does not match ${SITE_URL}${redirect.target}.`);
  }
}

function checkPage(page, seenTitles) {
  const html = readDistText(page.path);
  if (!html) return;
  checkIndexing(page.path, html);

  const titleMatch = html.match(/<title>([^<]+)<\/title>/);
  if (!titleMatch || titleMatch[1].trim() === '') {
    addError(`dist/${page.path}: missing title.`);
  } else if (seenTitles.has(titleMatch[1])) {
    addError(`dist/${page.path}: duplicate title "${titleMatch[1]}".`);
  } else {
    seenTitles.add(titleMatch[1]);
  }

  if (!/<meta name="description" content="[^"]{40,}"/.test(html)) {
    addError(`dist/${page.path}: missing or weak meta description.`);
  }

  if (!html.includes(`<link rel="canonical" href="${page.canonical}"`)) {
    addError(`dist/${page.path}: canonical does not match ${page.canonical}.`);
  }

  if (!/<h1\b[^>]*>/.test(html)) {
    addError(`dist/${page.path}: missing h1.`);
  }

  if (!checkJsonLd(page.path, html, page.dataset)) {
    addError(`dist/${page.path}: missing JSON-LD structured data.`);
  }
}

function checkSitemapAndAssets(pages) {
  const sitemap = readDistText('sitemap.xml');
  const robots = readDistText('robots.txt');

  if (!sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) {
    addError('dist/sitemap.xml must be an XML sitemap.');
  }

  if (sitemap.includes('<lastmod>')) {
    addError('dist/sitemap.xml should intentionally omit <lastmod>.');
  }

  const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  const uniqueSitemapUrls = new Set(sitemapUrls);

  if (sitemapUrls.length !== uniqueSitemapUrls.size) {
    addError('dist/sitemap.xml contains duplicate URLs.');
  }

  const canonicalUrls = new Set(pages.map(page => page.canonical));
  for (const url of uniqueSitemapUrls) {
    if (!canonicalUrls.has(url)) {
      addError(`dist/sitemap.xml contains a non-canonical URL: ${url}`);
    }
  }

  for (const page of pages) {
    if (!uniqueSitemapUrls.has(page.canonical)) {
      addError(`dist/sitemap.xml is missing ${page.canonical}.`);
    }
  }

  if (sitemap.includes('?conf=')) {
    addError('dist/sitemap.xml should use static SEO URLs, not ?conf= query URLs.');
  }

  if (!robots.includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) {
    addError('dist/robots.txt must point to sitemap.xml.');
  }

  const distDataPath = path.join(distDir, 'data', 'conf.json');
  if (!fs.existsSync(distDataPath)) {
    addError('dist/data/conf.json is missing.');
  }
}

if (!fs.existsSync(distDir)) {
  console.error('SEO check failed: dist/ directory is missing. Run "npm run build" first.');
  process.exit(1);
}

const pages = expectedPagePaths();
const redirects = expectedRedirects();
const seenTitles = new Set();

for (const page of pages) {
  checkPage(page, seenTitles);
}

for (const redirect of redirects) {
  checkRedirect(redirect);
}

const checkedPaths = new Set([...pages, ...redirects].map(page => path.normalize(page.path)));
for (const file of fs.readdirSync(distDir, { recursive: true })) {
  if (file.endsWith('.html') && !checkedPaths.has(file)) {
    checkJsonLd(file, readDistText(file));
  }
}

checkSitemapAndAssets(pages);

if (errors.length > 0) {
  console.error('SEO check failed:');
  for (const error of errors.slice(0, 30)) {
    console.error(`- ${error}`);
  }
  if (errors.length > 30) {
    console.error(`... and ${errors.length - 30} more errors.`);
  }
  process.exit(1);
}

console.log(
  `SEO check passed: ${pages.length} static pages, ${redirects.length} redirects, ${datasetCount} Dataset descriptions, dist/sitemap.xml, dist/robots.txt, and dist/data/conf.json verified.`
);
