'use strict';

// Shared page shell for server-rendered pages (pattern library, tools, contact).
const SITE_ORIGIN = 'https://www.candletutor.com';
const CONTACT_EMAIL = 'candletutor@gmail.com';
const OPERATOR_NAME = 'Hubert Kopczynski';
const ASSET_VERSION = '20261206e';

const BRAND_SVG = '<svg viewBox="0 0 40 40" focusable="false"><path d="M20 7v26" stroke="#70f0c0" stroke-width="2" stroke-linecap="round"/><rect x="14" y="14" width="12" height="13" rx="2" fill="#70f0c0"/><path d="M16 18h8" stroke="#101626" stroke-width="1.5" stroke-linecap="round"/><path d="M20 5v2M20 33v2" stroke="#a99bff" stroke-width="2" stroke-linecap="round"/></svg>';

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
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
    <a href="/about">About</a><a href="/how-it-works">How it works</a><a href="/learn">Learning guides</a><a href="/patterns">Candlestick patterns</a><a href="/indicators">Indicators</a><a href="/lessons">Trading lessons</a><a href="/faq">FAQ</a><a href="/pricing">Pricing</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/contact">Contact</a><a href="#" data-cookie-settings>Cookie settings</a>
  </nav>
  <span>Built for learning, not promises of profit. · <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></span>
</footer>`;
}

// page: { path, title, description, ogType, robots, schema (array of graph nodes), body, scripts, extraHead }
function renderPage(page) {
  const url = SITE_ORIGIN + page.path;
  const ogImage = page.ogImage || `${SITE_ORIGIN}/og-image.png`;
  const graph = [
    { '@type': 'Organization', '@id': `${SITE_ORIGIN}/#organization`, name: 'CandleTutor', url: `${SITE_ORIGIN}/`, logo: `${SITE_ORIGIN}/favicon.png`, email: CONTACT_EMAIL, founder: { '@type': 'Person', name: OPERATOR_NAME } },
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
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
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
<script src="/member.min.js?v=20261206e" defer></script>
<script src="/consent.min.js?v=20261206e" defer></script>
${(page.scripts || []).map((src) => `<script src="${src}" defer></script>`).join('\n')}
</body>
</html>`;
}

// Call to action that sends readers from learning pages to the analyzer (one free analysis without an account).
function analyzerCta(heading, text) {
  return `<aside class="analyzer-cta no-print" aria-label="Try the chart analyzer"><div><p class="eyebrow">TRY IT ON YOUR CHART</p><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(text)}</p></div><div class="analyzer-cta-actions"><a class="button primary" href="/#analyzer" data-track="seo_cta_analyzer">Analyze my chart — free</a><small>1 free analysis a day, no account needed</small></div></aside>`;
}

module.exports = { analyzerCta, SITE_ORIGIN, CONTACT_EMAIL, OPERATOR_NAME, ASSET_VERSION, escapeHtml, jsonLd, breadcrumbSchema, breadcrumbs, header, footer, renderPage };
