'use strict';
// Chart pattern library: /chart-patterns hub, one page per pattern, a printable cheat sheet and SVG diagrams.
const { CHART_PATTERNS, CHART_PATTERN_BY_SLUG } = require('./chart-patterns-data');
const { SITE_ORIGIN, escapeHtml, withArticle, breadcrumbSchema, breadcrumbs, renderPage, analyzerCta, embedBox, pdfBox, pdfDownload } = require('./site-layout');
const { videoBox, videoSchema } = require('./video-embeds');

const PUBLISHED = '2026-12-06';
const UPDATED_LABEL = 'December 6, 2026';
const META_LINE = `AI-assisted educational content · Reviewed for consistency · Not reviewed by an investment adviser · Updated ${UPDATED_LABEL}`;
const TYPE_LABEL = { reversal: 'Reversal pattern', continuation: 'Continuation pattern' };
const BIAS_LABEL = { bullish: 'Bullish', bearish: 'Bearish', neutral: 'Neutral (either way)' };
const BIAS_CLASS = { bullish: 'bias-bullish', bearish: 'bias-bearish', neutral: 'bias-indecision' };
const LINE_COLOR = { bullish: '#70f0c0', bearish: '#ff718b', neutral: '#a99bff' };
const W = 600;
const H = 400;
const PAD = { l: 28, r: 28, t: 34, b: 34 };

const toX = (x) => PAD.l + (x / 100) * (W - PAD.l - PAD.r);
const toY = (y) => H - PAD.b - (y / 100) * (H - PAD.t - PAD.b);
const f = (n) => Math.round(n * 10) / 10;

function shortRule(pattern) {
  return pattern.rules[1] || pattern.rules[0];
}

function diagramSvg(pattern) {
  const color = LINE_COLOR[pattern.bias];
  const grid = [0, 25, 50, 75, 100].map((y) => `<line x1="${PAD.l}" y1="${f(toY(y))}" x2="${W - PAD.r}" y2="${f(toY(y))}" stroke="#1c2538" stroke-width="1"/>`).join('');
  const pts = pattern.points.map(([x, y]) => `${f(toX(x))},${f(toY(y))}`).join(' ');
  const lines = pattern.lines.map(([x1, y1, x2, y2, label, pos = 'above']) => {
    const left = pos.endsWith('Left');
    const [lx, ly] = pos === 'end' ? [toX(x2) + 8, toY(y2) + 4] : [toX(x1) - (left ? 6 : 0), toY(y1) + (pos.startsWith('below') ? 20 : -10)];
    return `<line x1="${f(toX(x1))}" y1="${f(toY(y1))}" x2="${f(toX(x2))}" y2="${f(toY(y2))}" stroke="#a99bff" stroke-width="2" stroke-dasharray="7 5"/><text x="${f(lx)}" y="${f(ly)}" fill="#c9c1ff" font-size="13"${left ? ' text-anchor="end"' : ''}>${escapeHtml(label)}</text>`;
  }).join('');
  const labels = (pattern.labels || []).map(([x, y, text]) => `<text x="${f(toX(x))}" y="${f(toY(y))}" fill="#e8edf7" font-size="14" font-weight="600" text-anchor="middle">${escapeHtml(text)}</text>`).join('');
  const [bx, by] = pattern.breakout;
  const breakout = `<circle cx="${f(toX(bx))}" cy="${f(toY(by))}" r="7" fill="none" stroke="#ffd166" stroke-width="2.5"/>`;
  const legend = `<circle cx="${PAD.l + 7}" cy="16" r="5" fill="none" stroke="#ffd166" stroke-width="2"/><text x="${PAD.l + 18}" y="20" fill="#98a3b9" font-size="12">Confirmation (close beyond the line)</text>`;
  const [ty, tlabel, tpos] = pattern.target;
  const target = `<line x1="${f(toX(70))}" y1="${f(toY(ty))}" x2="${W - PAD.r}" y2="${f(toY(ty))}" stroke="#ffd166" stroke-width="1.5" stroke-dasharray="3 4"/><text x="${W - PAD.r}" y="${f(toY(ty) + (tpos === 'above' ? -8 : ty > 50 ? 18 : -8))}" fill="#ffd166" font-size="12" text-anchor="end">${escapeHtml(tlabel)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t" font-family="DM Sans, Arial, Helvetica, sans-serif"><title id="t">${escapeHtml(pattern.name)} chart pattern diagram</title><rect width="${W}" height="${H}" fill="#0d1322"/>${grid}${legend}${target}${lines}<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>${breakout}${labels}<text x="${W - PAD.r}" y="${H - 10}" fill="#5f6b83" font-size="11" text-anchor="end">candletutor.com</text></svg>`;
}

const SVG_CACHE = new Map();
function chartPatternSvg(slug) {
  if (!SVG_CACHE.has(slug)) {
    const pattern = CHART_PATTERN_BY_SLUG.get(slug);
    if (!pattern) return null;
    SVG_CACHE.set(slug, diagramSvg(pattern));
  }
  return SVG_CACHE.get(slug);
}

function imgTag(pattern, extra = '') {
  return `<img src="/chart-patterns/img/${pattern.slug}.svg" width="${W}" height="${H}" alt="${escapeHtml(`${pattern.name} chart pattern diagram`)}" ${extra}>`;
}

function card(pattern) {
  return `<a class="pattern-card" href="/chart-patterns/${pattern.slug}">${imgTag(pattern, 'loading="lazy"')}<span class="pattern-bias ${BIAS_CLASS[pattern.bias]}">${BIAS_LABEL[pattern.bias]} · ${pattern.type}</span><strong>${escapeHtml(pattern.name)}</strong><small>${escapeHtml(shortRule(pattern))}</small></a>`;
}

function patternPage(pattern) {
  const path = `/chart-patterns/${pattern.slug}`;
  const url = SITE_ORIGIN + path;
  const index = CHART_PATTERNS.indexOf(pattern);
  const prev = CHART_PATTERNS[(index - 1 + CHART_PATTERNS.length) % CHART_PATTERNS.length];
  const next = CHART_PATTERNS[(index + 1) % CHART_PATTERNS.length];
  const related = pattern.related.map((slug) => CHART_PATTERN_BY_SLUG.get(slug)).filter(Boolean);
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Chart patterns', path: '/chart-patterns' }, { name: pattern.name, path }];
  const lower = pattern.name.toLowerCase();
  const toc = [['identify', `How to identify it`], ['meaning', 'What it shows'], ['confirmation', 'Confirmation'], ['target', 'Measured target'], ['failure', 'When it fails'], ['mistakes', 'Common mistakes'], ['related', 'Related patterns'], ['faq', 'FAQ']];
  const body = `<div class="page-wrap">
    ${breadcrumbs(crumbs)}
    <header class="page-hero">
      <p class="page-label">${escapeHtml(TYPE_LABEL[pattern.type].toUpperCase())} · ${escapeHtml(BIAS_LABEL[pattern.bias].toUpperCase())}</p>
      <h1>${escapeHtml(pattern.name)} pattern</h1>
      <p class="lede">${escapeHtml(pattern.intro)}</p>
      <p class="article-meta">${META_LINE}</p>
    </header>
    <div class="page-layout">
      <article class="prose">
        <figure class="pattern-figure">${imgTag(pattern)}<figcaption>An idealized ${escapeHtml(lower)}. Dashed purple lines are the trendlines or neckline traders draw; the yellow circle marks where the pattern is confirmed and the dotted yellow line shows the traditional measured target. Real charts are rarely this clean.</figcaption></figure>
        ${embedBox(`${SITE_ORIGIN}/chart-patterns/img/${pattern.slug}.svg`, url, `${pattern.name} chart pattern diagram`, W, H)}
        <div class="table-scroll"><table class="comparison-table pattern-facts"><tbody>
          <tr><th scope="row">Type</th><td>${TYPE_LABEL[pattern.type]}</td></tr>
          <tr><th scope="row">Usual reading</th><td>${BIAS_LABEL[pattern.bias]}</td></tr>
          <tr><th scope="row">Confirmed by</th><td>${escapeHtml(pattern.confirmation.split('. ')[0].replace(/\.$/, ''))}.</td></tr>
          <tr><th scope="row">Invalidated by</th><td>${escapeHtml(pattern.invalidation.split('. ')[0].replace(/\.$/, ''))}.</td></tr>
        </tbody></table></div>
        <h2 id="identify">How to identify ${escapeHtml(withArticle(lower))}</h2>
        <ul>${pattern.rules.map((rule) => `<li>${escapeHtml(rule)}</li>`).join('')}</ul>
        ${videoBox(pattern.slug)}
        <h2 id="meaning">What the ${escapeHtml(lower)} shows</h2>
        <p>${escapeHtml(pattern.meaning)}</p>
        <p>Like every chart pattern, it is drawn by people after the fact. Where a swing “counts”, where exactly a line goes and when the pattern is “complete” all vary between analysts, so treat the name as a description of what price has done, not as a prediction.</p>
        ${analyzerCta(`Think you see ${withArticle(lower)} on your chart?`, 'Upload a screenshot and get an educational reading of what is visible: the structure, support and resistance, the patterns the AI can see, and what would confirm or contradict the idea.')}
        <h2 id="confirmation">How traders confirm ${escapeHtml(withArticle(lower))}</h2>
        <p>${escapeHtml(pattern.confirmation)}</p>
        <p>Waiting for a candle to <em>close</em> beyond the line matters: intraday pokes through a level often reverse before the period ends. Read <a href="/learn/how-to-read-candlestick-charts">how to read candlestick charts</a> if closes and wicks are new to you, and the lesson on <a href="/lessons/support-resistance-zones">support and resistance as zones</a> for why levels are areas rather than exact prices.</p>
        <h2 id="target">Measured target</h2>
        <p>${escapeHtml(pattern.target)}</p>
        <h2 id="failure">When the ${escapeHtml(lower)} fails</h2>
        <p>${escapeHtml(pattern.invalidation)}</p>
        <p>Failed patterns are common, and a failure is information too: a breakout that quickly reverses often traps traders on the wrong side. Decide the invalidation level before acting and size the position from it with the <a href="/learn/position-size-calculator">position size calculator</a> and the <a href="/learn/risk-reward-calculator">risk/reward calculator</a>. <a href="/indicators/atr">ATR</a> helps judge whether a stop is wide enough for normal volatility.</p>
        <h2 id="mistakes">Common mistakes</h2>
        <ul>${pattern.mistakes.map((m) => `<li>${escapeHtml(m)}</li>`).join('')}</ul>
        <h2 id="related">Related chart patterns</h2>
        <div class="pattern-grid pattern-grid-small">${related.map(card).join('')}</div>
        <p>Smaller, one- to three-candle shapes often appear at the key points of a chart pattern — for example a <a href="/patterns/shooting-star">shooting star</a> at the right shoulder, an <a href="/patterns/evening-star">evening star</a> at the second peak of a double top, or a <a href="/patterns/bullish-engulfing">bullish engulfing</a> candle on a retest. See the <a href="/patterns">candlestick pattern library</a>, or keep the <a href="/chart-patterns/cheat-sheet">chart patterns cheat sheet</a> next to your screen.</p>
        <h2 id="faq">Frequently asked questions</h2>
        ${pattern.faq.map((item) => `<h3>${escapeHtml(item.q)}</h3><p>${escapeHtml(item.a)}</p>`).join('')}
        <div class="callout warning"><p>This page is educational and is not investment advice. Chart patterns describe past price behavior; they do not guarantee what happens next, and any trade can lose money.</p></div>
        <nav class="pattern-pager" aria-label="More chart patterns"><a href="/chart-patterns/${prev.slug}">← ${escapeHtml(prev.name)}</a><a href="/chart-patterns">All chart patterns</a><a href="/chart-patterns/${next.slug}">${escapeHtml(next.name)} →</a></nav>
      </article>
      <aside class="page-aside">
        <h2>On this page</h2>
        <nav aria-label="On this page">${toc.map(([id, text]) => `<a href="#${id}">${escapeHtml(text)}</a>`).join('')}</nav>
        <a class="aside-cta" href="/chart-patterns/cheat-sheet">Chart patterns cheat sheet</a>
      </aside>
    </div>
  </div>`;
  return renderPage({
    path,
    title: `${pattern.title} | CandleTutor`,
    description: pattern.metaDescription,
    scripts: ['/patterns-tools.min.js?v=20261217b'],
    schema: [
      { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: pattern.title, description: pattern.metaDescription, inLanguage: 'en', isPartOf: { '@id': `${SITE_ORIGIN}/#website` }, breadcrumb: { '@id': `${url}#breadcrumb` }, primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE_ORIGIN}/chart-patterns/img/${pattern.slug}.svg` } },
      breadcrumbSchema(url, crumbs),
      ...videoSchema(pattern.slug),
      { '@type': 'Article', headline: `${pattern.name} pattern`, description: pattern.metaDescription, mainEntityOfPage: url, image: [`${SITE_ORIGIN}/og-image.png`], datePublished: PUBLISHED, dateModified: PUBLISHED, author: { '@id': `${SITE_ORIGIN}/#organization` }, publisher: { '@id': `${SITE_ORIGIN}/#organization` }, inLanguage: 'en', about: { '@type': 'Thing', name: `${pattern.name} chart pattern` } },
      { '@type': 'FAQPage', mainEntity: pattern.faq.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })) }
    ],
    body
  });
}

function hubPage() {
  const path = '/chart-patterns';
  const url = SITE_ORIGIN + path;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Chart patterns', path }];
  const reversal = CHART_PATTERNS.filter((p) => p.type === 'reversal');
  const continuation = CHART_PATTERNS.filter((p) => p.type === 'continuation');
  const faq = [
    { q: 'Which chart pattern is the most reliable?', a: 'None is reliable by itself. Patterns on higher timeframes with a clear structure and a confirmed breakout are generally given more weight, but results vary by market and period.' },
    { q: 'What is the difference between a chart pattern and a candlestick pattern?', a: 'Candlestick patterns involve one to three candles. Chart patterns, like triangles or head and shoulders, develop over many candles and describe the overall shape of price.' },
    { q: 'Do chart patterns work on every timeframe?', a: 'They can be drawn on any timeframe, but the shorter the timeframe, the noisier and less meaningful they tend to be.' },
    { q: 'Is there a chart patterns cheat sheet PDF?', a: 'Yes. The chart patterns cheat sheet page has a free PDF to download, with every pattern on one page and a card for each one. No email is needed.' }
  ];
  const body = `<div class="page-wrap">
    ${breadcrumbs(crumbs)}
    <header class="page-hero">
      <p class="page-label">PATTERN LIBRARY</p>
      <h1>Chart patterns: a visual guide to ${CHART_PATTERNS.length} classic patterns</h1>
      <p class="lede">Head and shoulders, double tops and bottoms, triangles, flags, wedges and the cup and handle — each with a clear diagram, the rules to identify it, what confirms it, the measured target and what would prove it wrong.</p>
      <p class="article-meta">${META_LINE}</p>
      <div class="hero-actions pattern-hub-actions"><a class="button primary" href="/chart-patterns/cheat-sheet">Cheat sheet (free PDF)</a><a class="button secondary" href="/patterns">Candlestick patterns</a></div>
    </header>
    <div class="prose pattern-hub">
      <p>A chart pattern is a named shape that price traces over many candles. Names such as triangle, flag or head and shoulders make it easier to talk about what a market has done, but they are descriptions, not promises: two readers may disagree about where the shape begins or whether it is complete. Treat each pattern as a <em>hypothesis</em> with a clear confirmation level and a clear failure level.</p>
      <h2 id="reversal">Reversal patterns</h2>
      <p>Reversal patterns describe a trend losing strength and possibly turning. They need a clear move before them — there is nothing to reverse otherwise.</p>
      <div class="pattern-grid">${reversal.map(card).join('')}</div>
      <h2 id="continuation">Continuation patterns</h2>
      <p>Continuation patterns describe a pause inside a trend. They are often followed by a move in the same direction, but a pause can also end in a reversal, and symmetrical triangles can break either way.</p>
      <div class="pattern-grid">${continuation.map(card).join('')}</div>
      ${analyzerCta('Not sure which pattern you are looking at?', 'Upload a chart screenshot and the analyzer will describe the visible structure and any patterns it can identify, with what would confirm or contradict them.')}
      <h2 id="read">How to read a chart pattern carefully</h2>
      <h3>Check context and scale</h3>
      <p>A cropped image can make an ordinary fluctuation look like a complete formation. Check the timeframe, the surrounding price action and the scale before deciding that a pattern is present. Do not infer volume, indicators or candle values that are not visible — a feature you cannot see cannot support the interpretation.</p>
      <h3>Wait for confirmation</h3>
      <p>Most chart patterns are only complete once price closes beyond a line: the neckline of a head and shoulders, the support between two tops, the edge of a triangle or flag. Until then, the shape is just a range or a pullback.</p>
      <h3>Build a conditional hypothesis</h3>
      <p>Describe the shape and the evidence that led you to notice it, then explain what would support the interpretation and what would challenge it. A move above a range is an observation; whether it becomes a sustained breakout is a separate question that only later prices can answer.</p>
      <h3>Plan for failure, not only success</h3>
      <p>Every pattern has a visible failure condition: the price level at which the idea no longer makes sense. Decide it before you act; the distance between entry and that level is the basis for position size. See the <a href="/learn/position-size-calculator">position size calculator</a> and <a href="/learn/risk-management">risk management basics</a>.</p>
      <h2 id="targets">What is a measured target?</h2>
      <p>Many chart patterns come with a traditional “measured move”: take the height of the pattern (for example from the head to the neckline, or the length of a flagpole) and project it from the breakout point. It is a rough way to compare the size of a pattern with the risk of trading it, not a forecast. Price often stops short of the target or goes much further.</p>
      <h2 id="subjective">Why chart patterns are subjective</h2>
      <p>Chart patterns are drawn by people after the fact. Patterns also appear in random price series, because human eyes are good at finding shapes. That is why the best practice is to demand a clear structure, a defined invalidation level and an alternative explanation. Combine patterns with <a href="/learn/support-and-resistance">support and resistance</a>, the trend on a higher timeframe, and a momentum or volume reading such as <a href="/learn/rsi-indicator">RSI</a> or <a href="/indicators/obv">On-Balance Volume</a>.</p>
      <p>For one- to three-candle shapes such as the doji, hammer or engulfing pattern, see the <a href="/patterns">candlestick pattern library</a>. For a structured path from basics to a full chart-reading routine, work through the <a href="/lessons">lessons</a>.</p>
      <h2 id="faq">Frequently asked questions</h2>
      ${faq.map((item) => `<h3>${escapeHtml(item.q)}</h3><p>${escapeHtml(item.a)}</p>`).join('')}
      <div class="callout warning"><p>This library is educational and is not investment advice. Charts describe the past; they do not guarantee what happens next, and any trade can lose money.</p></div>
    </div>
  </div>`;
  return renderPage({
    path,
    title: 'Chart Patterns: Visual Guide to 12 Classic Patterns | CandleTutor',
    description: 'A visual guide to chart patterns: head and shoulders, double top and bottom, triangles, flags, wedges and cup and handle — rules, confirmation, targets and failure.',
    ogType: 'website',
    scripts: ['/patterns-tools.min.js?v=20261217b'],
    schema: [
      { '@type': 'CollectionPage', '@id': `${url}#webpage`, url, name: 'Chart patterns', inLanguage: 'en', isPartOf: { '@id': `${SITE_ORIGIN}/#website` }, breadcrumb: { '@id': `${url}#breadcrumb` } },
      breadcrumbSchema(url, crumbs),
      { '@type': 'ItemList', name: 'Chart patterns', itemListElement: CHART_PATTERNS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_ORIGIN}/chart-patterns/${p.slug}`, name: p.name })) },
      { '@type': 'FAQPage', mainEntity: faq.map((item) => ({ '@type': 'Question', name: item.q, acceptedAnswer: { '@type': 'Answer', text: item.a } })) }
    ],
    body
  });
}

const PDF_FILE = 'chart-patterns-cheat-sheet.pdf';

function cheatSheetPage() {
  const path = '/chart-patterns/cheat-sheet';
  const pdf = pdfDownload(PDF_FILE);
  const url = SITE_ORIGIN + path;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Chart patterns', path: '/chart-patterns' }, { name: 'Cheat sheet', path }];
  const groups = [['reversal', 'Reversal patterns'], ['continuation', 'Continuation patterns']].map(([type, heading]) => `<section class="cheat-group"><h2>${heading}</h2><div class="cheat-grid">${CHART_PATTERNS.filter((p) => p.type === type).map((p) => `<a class="cheat-item" href="/chart-patterns/${p.slug}">${imgTag(p, 'loading="lazy"')}<strong>${escapeHtml(p.name)}</strong><span class="pattern-bias ${BIAS_CLASS[p.bias]}">${BIAS_LABEL[p.bias]}</span><small>${escapeHtml(p.confirmation.split('. ')[0].replace(/\.$/, ''))}.</small></a>`).join('')}</div></section>`).join('');
  const body = `<div class="page-wrap cheat-sheet">
    ${breadcrumbs(crumbs)}
    <header class="page-hero">
      <p class="page-label">FREE PDF · PRINTABLE</p>
      <h1>Chart patterns cheat sheet (free PDF)</h1>
      <p class="lede">${CHART_PATTERNS.length} classic chart patterns on one page, with a diagram and what confirms each one. Download the free PDF with a full card for every pattern, or print this page.</p>
      <div class="hero-actions no-print"><a class="button primary" href="${pdf.url}" data-track="pdf_download">Download the PDF</a><button class="button secondary" type="button" id="print-sheet">Print this page</button><a class="button secondary" href="/patterns/cheat-sheet">Candlestick cheat sheet</a></div>
    </header>
    ${pdfBox(PDF_FILE, 'What is in the chart patterns PDF', [
      `All ${CHART_PATTERNS.length} patterns on one page: head and shoulders, double tops and bottoms, triangles, flags, wedges and the cup and handle.`,
      'A card for every pattern: the lines to draw, how to spot it, what confirms it and when it fails.',
      'The confirmation point and the measured target marked on every diagram.',
      'Light background for printing. Free to share unchanged, no email or account needed.'
    ])}
    ${groups}
    ${analyzerCta('Spotted a pattern on a real chart?', 'Upload the screenshot for an educational second opinion on what the chart shows.')}
    <div class="prose cheat-notes">
      <h2>How to use this cheat sheet</h2>
      <ol>
        <li><strong>Check the trend first.</strong> Reversal patterns need a move to reverse; continuation patterns need a trend to continue.</li>
        <li><strong>Draw the lines before the breakout.</strong> Moving lines after the fact makes every pattern look perfect.</li>
        <li><strong>Wait for a close beyond the line.</strong> Intraday pokes through a level often reverse.</li>
        <li><strong>Define failure.</strong> Decide what would prove the idea wrong and size the trade from it.</li>
      </ol>
      <p class="print-only">Full explanations: www.candletutor.com/chart-patterns · Educational content, not investment advice.</p>
      <div class="callout warning no-print"><p>This cheat sheet is educational and is not investment advice. Patterns describe past price behavior and can fail.</p></div>
    </div>
  </div>`;
  return renderPage({
    path,
    title: 'Chart Patterns Cheat Sheet: Free PDF Download | CandleTutor',
    description: `Free chart patterns cheat sheet PDF: ${CHART_PATTERNS.length} reversal and continuation patterns with diagrams, the lines to draw, confirmation and targets. No email needed.`,
    schema: [
      { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: 'Chart patterns cheat sheet (free PDF)', inLanguage: 'en', associatedMedia: { '@type': 'MediaObject', name: 'Chart patterns cheat sheet (PDF)', contentUrl: SITE_ORIGIN + pdf.url, encodingFormat: 'application/pdf', isAccessibleForFree: true }, isPartOf: { '@id': `${SITE_ORIGIN}/#website` }, breadcrumb: { '@id': `${url}#breadcrumb` } },
      breadcrumbSchema(url, crumbs)
    ],
    scripts: ['/patterns-tools.min.js?v=20261217b'],
    body
  });
}

const pageCache = new Map();
function cached(key, build) {
  if (!pageCache.has(key)) pageCache.set(key, build());
  return pageCache.get(key);
}

function registerChartPatternRoutes(app) {
  app.get(['/learn/chart-patterns', '/learn/chart-patterns/'], (_req, res) => res.redirect(301, '/chart-patterns'));
  app.get('/chart-patterns', (_req, res) => { res.set('Cache-Control', 'public, max-age=300'); res.type('html').send(cached('hub', hubPage)); });
  app.get('/chart-patterns/cheat-sheet', (_req, res) => { res.set('Cache-Control', 'public, max-age=300'); res.type('html').send(cached('cheat', cheatSheetPage)); });
  app.get('/chart-patterns/img/:file', (req, res, next) => {
    const match = /^([a-z-]+)\.svg$/.exec(req.params.file);
    if (!match || !CHART_PATTERN_BY_SLUG.has(match[1])) return next();
    res.set({ 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=604800' });
    res.send(chartPatternSvg(match[1]));
  });
  app.get('/chart-patterns/:slug', (req, res, next) => {
    const pattern = CHART_PATTERN_BY_SLUG.get(req.params.slug);
    if (!pattern) return next();
    res.set('Cache-Control', 'public, max-age=300');
    res.type('html').send(cached(`p:${pattern.slug}`, () => patternPage(pattern)));
  });
}

function chartPatternPaths() {
  return ['/chart-patterns', '/chart-patterns/cheat-sheet', ...CHART_PATTERNS.map((p) => `/chart-patterns/${p.slug}`)];
}

module.exports = { registerChartPatternRoutes, chartPatternPaths, chartPatternSvg, CHART_PATTERNS, TYPE_LABEL, BIAS_LABEL };
