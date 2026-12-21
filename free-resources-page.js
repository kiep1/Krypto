'use strict';

const { PATTERNS } = require('./patterns-data');
const { CHART_PATTERNS } = require('./chart-patterns-data');
const { SITE_ORIGIN, CONTACT_EMAIL, escapeHtml, breadcrumbSchema, breadcrumbs, renderPage, embedCode } = require('./site-layout');

const PATH = '/free-resources';
const UPDATED = '2026-12-21';
const UPDATED_LABEL = 'December 21, 2026';
const ZIP = '/downloads/candletutor-chart-diagrams.zip';
const FEATURED = ['hammer', 'doji', 'bullish-engulfing', 'evening-star'];

function freeResourcesPage() {
  const url = SITE_ORIGIN + PATH;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Free resources', path: PATH }];
  const thumbs = FEATURED.map((slug) => PATTERNS.find((p) => p.slug === slug)).map((p) => `<a class="pattern-card" href="/patterns/${p.slug}"><img src="/patterns/img/${p.slug}-shape.svg" alt="${escapeHtml(p.name)} candlestick pattern diagram" loading="lazy"><strong>${escapeHtml(p.name)}</strong></a>`).join('');
  const example = PATTERNS.find((p) => p.slug === 'hammer');
  const code = embedCode(`${SITE_ORIGIN}/patterns/img/${example.slug}-shape.svg`, `${SITE_ORIGIN}/patterns/${example.slug}`, `${example.name} candlestick pattern diagram`, 330, 300);
  const card = (href, tag, title, text) => `<a class="content-card" href="${href}"><span>${tag}</span><strong>${title}</strong><small>${text}</small></a>`;
  const body = `<div class="page-wrap">
    ${breadcrumbs(crumbs)}
    <header class="page-hero">
      <p class="page-label">FREE TO USE</p>
      <h1>Free candlestick and chart pattern diagrams</h1>
      <p class="lede">Diagrams of ${PATTERNS.length} candlestick patterns and ${CHART_PATTERNS.length} chart patterns that you can use on your blog, in a course or in a forum post, plus printable cheat sheets, a quiz, calculators and a trading journal.</p>
      <p class="article-meta">Free · No account needed · Updated ${UPDATED_LABEL}</p>
      <div class="hero-actions pattern-hub-actions"><a class="button primary" href="${ZIP}" data-track="diagrams_zip">Download all diagrams (ZIP)</a><a class="button secondary" href="#use">How to credit them</a></div>
    </header>
    <div class="prose pattern-hub">
      <h2 id="diagrams">Diagrams</h2>
      <p>The ZIP file contains every diagram as a PNG image, ready for slides, documents and websites: each candlestick pattern on its own, each one on a chart after the move that came before it, and each chart pattern with its key lines. The candles are drawn to show the shape clearly. They are illustrations, not real market data.</p>
      <div class="pattern-grid pattern-grid-small">${thumbs}</div>
      <p>To use a single diagram, open its page in the <a href="/patterns">candlestick pattern library</a> or the <a href="/chart-patterns">chart pattern library</a> and choose “Use this diagram on your website or in your notes”.</p>
      <h2 id="use">How to use and credit the diagrams</h2>
      <p>You are welcome to use the diagrams for free, including on your blog, course or forum post, as long as you credit CandleTutor with a link. Here is an example with the hammer:</p>
      <div class="embed-box"><textarea readonly rows="4" aria-label="Example embed code">${escapeHtml(code)}</textarea><button class="button secondary embed-copy" type="button">Copy embed code</button></div>
      <p>You can add <code>rel="nofollow"</code> to the link if your site’s policy calls for it.</p>
      <h2 id="teaching">For lessons, clubs and self-study</h2>
      <div class="card-grid">
        ${card('/patterns/cheat-sheet', 'FREE PDF', 'Candlestick patterns cheat sheet', `All ${PATTERNS.length} patterns on one page, plus a card for each one. Download the PDF or print it.`)}
        ${card('/chart-patterns/cheat-sheet', 'FREE PDF', 'Chart patterns cheat sheet', `${CHART_PATTERNS.length} patterns with the lines to draw and what confirms each one, as a PDF.`)}
        ${card('/patterns/quiz', 'PRACTICE', 'Candlestick pattern quiz', 'Ten diagrams per round, on their own or in context, with instant feedback. No account needed.')}
        ${card('/learn/trading-journal-template', 'SPREADSHEET', 'Trading journal template', 'An Excel and Google Sheets file that calculates R multiples, win rate and expectancy.')}
        ${card('/learn/position-size-calculator', 'CALCULATOR', 'Position size calculator', 'Turns a risk limit and a stop into a position size.')}
        ${card('/learn/risk-reward-calculator', 'CALCULATOR', 'Risk/reward calculator', 'Reward-to-risk ratio and break-even win rate from an entry, a stop and a target.')}
      </div>
      <p>A simple session for a trading or investing club: hand out the cheat sheet, let everyone take one quiz round with “Shape only”, then repeat it with “In context” and discuss which answers changed.</p>
      <h2 id="missing">Is something missing?</h2>
      <p>If you need a diagram that is not here, or you spot a mistake, write to <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>
      <div class="callout warning"><p>These materials are educational and are not investment advice. Patterns describe past price behavior; they do not guarantee what happens next.</p></div>
    </div>
  </div>`;
  return renderPage({
    path: PATH,
    title: 'Free Candlestick Pattern Diagrams (PNG Download) | CandleTutor',
    description: `Free diagrams of ${PATTERNS.length} candlestick patterns and ${CHART_PATTERNS.length} chart patterns for blogs, courses and clubs, plus cheat sheets, a quiz and a trading journal template.`,
    ogType: 'website',
    scripts: ['/patterns-tools.min.js?v=20261217b'],
    schema: [
      { '@type': 'CollectionPage', '@id': `${url}#webpage`, url, name: 'Free candlestick and chart pattern diagrams', inLanguage: 'en', dateModified: UPDATED, isPartOf: { '@id': `${SITE_ORIGIN}/#website` }, breadcrumb: { '@id': `${url}#breadcrumb` } },
      breadcrumbSchema(url, crumbs)
    ],
    body
  });
}

let cached;
function registerFreeResourcesRoute(app) {
  app.get(PATH, (_req, res) => {
    cached = cached || freeResourcesPage();
    res.set('Cache-Control', 'public, max-age=300');
    res.type('html').send(cached);
  });
}

module.exports = { registerFreeResourcesRoute, freeResourcesPath: PATH };
