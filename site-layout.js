'use strict';

// Shared page shell for server-rendered pages (pattern library, tools, contact).
const SITE_ORIGIN = 'https://www.candletutor.com';
const CONTACT_EMAIL = 'candletutor@gmail.com';
const OPERATOR_NAME = 'Hubert Kopczynski';
const ASSET_VERSION = '20261221a';

const BRAND_SVG = '<svg viewBox="0 0 40 40" focusable="false"><path d="M20 7v26" stroke="#70f0c0" stroke-width="2" stroke-linecap="round"/><rect x="14" y="14" width="12" height="13" rx="2" fill="#70f0c0"/><path d="M16 18h8" stroke="#101626" stroke-width="1.5" stroke-linecap="round"/><path d="M20 5v2M20 33v2" stroke="#a99bff" stroke-width="2" stroke-linecap="round"/></svg>';

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
}

// "Evening Star" -> "an evening star", "Hammer" -> "a hammer".
function withArticle(name) {
  const lower = name.toLowerCase();
  return `${/^[aeiou]/.test(lower) ? 'an' : 'a'} ${lower}`;
}

function jsonLd(data) {
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}

function breadcrumbSchema(id, items) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${id}#breadcrumb`,
    itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: SITE_ORIGIN + item.path }))
  };
}

function breadcrumbs(items) {
  return `<nav class="breadcrumbs" aria-label="Breadcrumbs">${items.map((item, index) => index === items.length - 1
    ? `<span aria-current="page">${escapeHtml(item.name)}</span>`
    : `<a href="${item.path}">${escapeHtml(item.name)}</a><span aria-hidden="true">/</span>`).join('')}</nav>`;
}

function header() {
  return `<a class="skip-link" href="#main-content">Skip to main content</a>
<header class="topbar">
  <a class="brand" href="/" aria-label="CandleTutor home"><span class="brand-mark" aria-hidden="true">${BRAND_SVG}</span><span>CandleTutor</span></a>
  <nav aria-label="Main navigation">
    <a href="/how-it-works">How it works</a>
    <a href="/learn">Learn</a>
    <a href="/patterns">Patterns</a>
    <a href="/indicators">Indicators</a>
    <a href="/lessons">Lessons</a>
    <a href="/pricing">Pricing</a>
    <a class="nav-cta" href="/#analyzer">Analyze a chart <span>↗</span></a>
  </nav>
</header>`;
}

function footer() {
  return `<footer class="footer site-footer">
  <a class="brand" href="/"><span class="brand-mark" aria-hidden="true">${BRAND_SVG}</span><span>CandleTutor</span></a>
  <nav class="footer-links" aria-label="Footer navigation">
    <a href="/about">About</a><a href="/how-it-works">How it works</a><a href="/learn">Learning guides</a><a href="/patterns">Candlestick patterns</a><a href="/chart-patterns">Chart patterns</a><a href="/indicators">Indicators</a><a href="/free-resources">Free resources</a><a href="/lessons">Trading lessons</a><a href="/faq">FAQ</a><a href="/pricing">Pricing</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/contact">Contact</a><a href="https://www.youtube.com/channel/UC15sDvU_KvpZoTeOSPEpgwg" rel="me noopener" target="_blank">YouTube</a><a href="https://www.tiktok.com/@candletutor.com" rel="me noopener" target="_blank">TikTok</a><a href="#" data-cookie-settings>Cookie settings</a>
  </nav>
  <span>Built for learning, not promises of profit. · <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></span>
</footer>`;
}

// page: { path, title, description, ogType, robots, schema (array of graph nodes), body, scripts, extraHead }
function renderPage(page) {
  const url = SITE_ORIGIN + page.path;
  // Keep titles short enough for search results: drop the brand suffix when the title is long.
  if (page.title.endsWith(' | CandleTutor') && page.title.length > 65) page = { ...page, title: page.title.slice(0, -' | CandleTutor'.length) };
  const ogImage = page.ogImage || `${SITE_ORIGIN}/og-image.png`;
  const graph = [
    { '@type': 'Organization', '@id': `${SITE_ORIGIN}/#organization`, name: 'CandleTutor', url: `${SITE_ORIGIN}/`, logo: `${SITE_ORIGIN}/favicon.png`, email: CONTACT_EMAIL, sameAs: ['https://www.youtube.com/channel/UC15sDvU_KvpZoTeOSPEpgwg', 'https://www.tiktok.com/@candletutor.com'], founder: { '@type': 'Person', name: OPERATOR_NAME } },
    { '@type': 'WebSite', '@id': `${SITE_ORIGIN}/#website`, name: 'CandleTutor', url: `${SITE_ORIGIN}/`, inLanguage: 'en', publisher: { '@id': `${SITE_ORIGIN}/#organization` } },
    ...(page.schema || [])
  ];
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#090d18">
  <meta name="description" content="${escapeHtml(page.description)}">
  <meta name="robots" content="${page.robots || 'index,follow,max-image-preview:large'}">
  <title>${escapeHtml(page.title)}</title>
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="${page.ogType || 'article'}">
  <meta property="og:site_name" content="CandleTutor">
  <meta property="og:title" content="${escapeHtml(page.title)}">
  <meta property="og:description" content="${escapeHtml(page.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${ogImage}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(page.title)}">
  <meta name="twitter:description" content="${escapeHtml(page.description)}">
  <meta name="twitter:image" content="${ogImage}">
  <link rel="icon" href="/favicon.png" sizes="192x192" type="image/png">
  <link rel="preload" href="/fonts/dm-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="/fonts/space-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/styles.min.css?v=${ASSET_VERSION}">
  ${jsonLd({ '@context': 'https://schema.org', '@graph': graph })}
  ${page.extraHead || ''}
</head>
<body${page.bodyClass ? ` class="${page.bodyClass}"` : ''}>
${header()}
<main id="main-content" class="page-main">
${page.body}
</main>
${footer()}
<script src="/member.min.js?v=20261206g" defer></script>
<script src="/consent.min.js?v=20261217a" defer></script>
${(page.scripts || []).map((src) => `<script src="${src}" defer></script>`).join('\n')}
</body>
</html>`;
}

// Call to action that sends readers from learning pages to the analyzer (one free analysis without an account).
function analyzerCta(heading, text) {
  return `<aside class="analyzer-cta no-print" aria-label="Try the chart analyzer"><div><p class="eyebrow">TRY IT ON YOUR CHART</p><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(text)}</p></div><div class="analyzer-cta-actions"><a class="button primary" href="/#analyzer" data-track="seo_cta_analyzer">Analyze my chart — free</a><small>1 free analysis a day, no account needed</small></div></aside>`;
}

// "Use this diagram" box: a copyable snippet that embeds our diagram with a credit link back to the page.
// Free PDF downloads built by scripts/build-pdfs.py.
const PDF_INFO = (() => { try { return JSON.parse(require('node:fs').readFileSync(require('node:path').join(__dirname, 'downloads', 'pdfs.json'), 'utf8')); } catch { return {}; } })();

function pdfDownload(file) {
  const info = PDF_INFO[file] || {};
  return { url: `/downloads/${file}`, pages: info.pages, kb: info.kb, preview: info.preview && `/img/${info.preview}`, width: info.width, height: info.height };
}

// "Free PDF" box with a preview of two pages and what is inside.
function pdfBox(file, title, items) {
  const pdf = pdfDownload(file);
  const size = [pdf.pages && `${pdf.pages} pages`, pdf.kb && (pdf.kb < 1000 ? `${pdf.kb} KB` : `${(pdf.kb / 1024).toFixed(1)} MB`)].filter(Boolean).join(' · ');
  return `<section class="pdf-box no-print" aria-labelledby="pdf-title">
      ${pdf.preview ? `<a href="${pdf.url}" data-track="pdf_download"><img src="${pdf.preview}" width="${pdf.width}" height="${pdf.height}" alt="${escapeHtml(title)}: two sample pages"></a>` : ''}
      <div><p class="eyebrow">FREE PDF · NO EMAIL NEEDED</p><h2 id="pdf-title">${escapeHtml(title)}</h2><ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
      <a class="button primary" href="${pdf.url}" data-track="pdf_download">Download the PDF${size ? ` <small>(${size})</small>` : ''}</a></div>
    </section>`;
}

// The credit uses the brand name only: Google treats keyword-rich links in distributed embeds as link spam.
function embedCode(imageUrl, pageUrl, alt, width, height) {
  const scaledH = Math.round((height / width) * Math.min(width, 600));
  return `<img src="${imageUrl}" alt="${alt}" width="${Math.min(width, 600)}" height="${scaledH}"><br><small>Diagram: <a href="${pageUrl}">CandleTutor</a></small>`;
}

function embedBox(imageUrl, pageUrl, alt, width, height) {
  const code = embedCode(imageUrl, pageUrl, alt, width, height);
  return `<details class="embed-box no-print"><summary>Use this diagram on your website or in your notes</summary><p>You are welcome to use this diagram for free, including on your blog, course or forum post, as long as you credit CandleTutor with a link (you can mark it as nofollow). Copy the code below, or <a href="/free-resources">download all diagrams</a>:</p><textarea readonly rows="4" aria-label="Embed code">${escapeHtml(code)}</textarea><button class="button secondary embed-copy" type="button">Copy embed code</button></details>`;
}

module.exports = { analyzerCta, embedBox, embedCode, pdfBox, pdfDownload, SITE_ORIGIN, CONTACT_EMAIL, OPERATOR_NAME, ASSET_VERSION, escapeHtml, withArticle, jsonLd, breadcrumbSchema, breadcrumbs, header, footer, renderPage };
