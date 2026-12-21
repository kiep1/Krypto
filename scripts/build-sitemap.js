'use strict';
// Regenerates sitemap.xml: keeps the hand-maintained static pages and adds every generated page
// (pattern library, indicator library, tools) with image entries for their diagrams.
// Usage: node scripts/build-sitemap.js [lastmod-for-generated-pages]
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const { sitemapPaths: patternPaths, PATTERNS } = require(path.join(root, 'pattern-pages'));
const { DETAILS } = require(path.join(root, 'pattern-details'));
const { indicatorPaths, INDICATORS } = require(path.join(root, 'indicator-pages'));
const { toolPaths } = require(path.join(root, 'tool-pages'));
const { freeResourcesPath } = require(path.join(root, 'free-resources-page'));
const { chartPatternPaths, CHART_PATTERNS } = require(path.join(root, 'chart-pattern-pages'));

const ORIGIN = 'https://www.candletutor.com';
const today = process.argv[2] || new Date().toISOString().slice(0, 10);
const file = path.join(root, 'sitemap.xml');
const current = fs.readFileSync(file, 'utf8');
const pdfPaths = ['/downloads/candlestick-patterns-cheat-sheet.pdf', '/downloads/chart-patterns-cheat-sheet.pdf'];
const generated = new Set([...patternPaths(), ...indicatorPaths(), ...toolPaths, freeResourcesPath, ...chartPatternPaths(), ...pdfPaths].map((p) => ORIGIN + p));
const previous = new Map([...current.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].map((m) => [m[1], m[2]]));
const statics = [...previous.entries()].filter(([loc]) => !generated.has(loc) && !loc.endsWith('/learn/candlestick-patterns') && !loc.endsWith('/learn/chart-patterns'));

function images(loc) {
  const p = loc.replace(ORIGIN, '');
  const pattern = PATTERNS.find((x) => p === `/patterns/${x.slug}`);
  if (pattern) {
    const extra = Object.entries(DETAILS[pattern.slug]?.figures || {}).map(([key, figure]) => `/patterns/img/${key}${figure.type === 'shape' ? '-shape' : ''}.svg`);
    return [`/patterns/img/${pattern.slug}-shape.svg`, `/patterns/img/${pattern.slug}.svg`, ...extra];
  }
  const indicator = INDICATORS.find((x) => p === `/indicators/${x.slug}`);
  if (indicator) return [`/indicators/img/${indicator.slug}.svg`];
  if (p === '/patterns/cheat-sheet') return ['/img/candlestick-patterns-pdf-preview.jpg'];
  if (p === '/chart-patterns/cheat-sheet') return ['/img/chart-patterns-pdf-preview.jpg'];
  const chart = CHART_PATTERNS.find((x) => p === `/chart-patterns/${x.slug}`);
  if (chart) return [`/chart-patterns/img/${chart.slug}.svg`];
  return [];
}

const entries = [...statics, ...[...generated].map((loc) => [loc, previous.get(loc) || today])];
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${entries.map(([loc, lastmod]) => `<url><loc>${loc}</loc><lastmod>${lastmod}</lastmod>${images(loc).map((src) => `<image:image><image:loc>${ORIGIN}${src}</image:loc></image:image>`).join('')}</url>`).join('\n')}\n</urlset>\n`;
fs.writeFileSync(file, xml);
console.log(`sitemap.xml: ${entries.length} URLs`);
