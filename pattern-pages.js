'use strict';

const { PATTERNS, PATTERN_BY_SLUG } = require('./patterns-data');
const { SITE_ORIGIN, escapeHtml, withArticle, breadcrumbSchema, breadcrumbs, renderPage, analyzerCta, embedBox, pdfBox, pdfDownload } = require('./site-layout');
const { videoBox, videoSchema } = require('./video-embeds');
const { DETAILS, FIGURES } = require('./pattern-details');

const PUBLISHED = '2026-12-06';
const UPDATED_LABEL = 'December 6, 2026';
const metaLine = (updatedLabel) => `AI-assisted educational content · Reviewed for consistency · Not reviewed by an investment adviser · Updated ${updatedLabel}`;
const META_LINE = metaLine(UPDATED_LABEL);

const CATEGORY_LABEL = { single: 'Single-candle pattern', double: 'Two-candle pattern', triple: 'Three-candle pattern' };
const CATEGORY_HEADING = { single: 'Single-candle patterns', double: 'Two-candle patterns', triple: 'Three-candle patterns' };
const CANDLE_COUNT = { single: 1, double: 2, triple: 3 };
const BIAS_LABEL = { bullish: 'Bullish reversal', bearish: 'Bearish reversal', indecision: 'Indecision', continuation: 'Strength / continuation' };
const APPEARS_AFTER = { bullish: 'A decline', bearish: 'An advance', indecision: 'Any move; most useful after a trend', continuation: 'A quiet base or the start of a move' };

const SHORT = {
  doji: 'Open ≈ close with wicks: a period of balance.',
  'dragonfly-doji': 'Open, close and high together; long lower wick.',
  'gravestone-doji': 'Open, close and low together; long upper wick.',
  'spinning-top': 'Small body in the middle, wicks on both sides.',
  marubozu: 'Long body, almost no wicks: one side controlled the period.',
  hammer: 'After a decline: small body on top, lower wick ≥ 2× body.',
  'hanging-man': 'Hammer shape after an advance: a warning, needs confirmation.',
  'inverted-hammer': 'After a decline: small body at the bottom, long upper wick.',
  'shooting-star': 'After an advance: small body at the bottom, upper wick ≥ 2× body.',
  'bullish-engulfing': 'Up body fully covers the previous down body.',
  'bearish-engulfing': 'Down body fully covers the previous up body.',
  'bullish-harami': 'Small body inside a large down body: selling slows.',
  'bearish-harami': 'Small body inside a large up body: buying slows.',
  'piercing-line': 'Up candle closes above the midpoint of the prior down body.',
  'dark-cloud-cover': 'Down candle closes below the midpoint of the prior up body.',
  'morning-star': 'Large down, small star, large up into the first body.',
  'evening-star': 'Large up, small star, large down into the first body.',
  'three-white-soldiers': 'Three strong up candles, each closing near its high.',
  'three-black-crows': 'Three strong down candles, each closing near its low.'
};

// ---------- SVG diagrams ----------
const COLORS = { up: '#70f0c0', down: '#ff718b', bg: '#0d1322', grid: '#1c2538', text: '#98a3b9', band: 'rgba(169,155,255,0.13)', bandLine: '#a99bff' };

function fmt(n) { return Math.round(n * 10) / 10; }

function candleShapes(candles, toX, toY, width, options = {}) {
  return candles.map((candle, index) => {
    const [open, high, low, close] = candle;
    const up = close >= open;
    const color = up ? COLORS.up : COLORS.down;
    const x = toX(index);
    const top = toY(Math.max(open, close));
    const bottom = toY(Math.min(open, close));
    const bodyHeight = Math.max(2, bottom - top);
    const dim = options.dim && options.dim(index) ? ' opacity="0.45"' : '';
    return `<g${dim}><line x1="${fmt(x)}" y1="${fmt(toY(high))}" x2="${fmt(x)}" y2="${fmt(toY(low))}" stroke="${color}" stroke-width="${options.wick || 2}" stroke-linecap="round"/><rect x="${fmt(x - width / 2)}" y="${fmt(top)}" width="${fmt(width)}" height="${fmt(bodyHeight)}" rx="2" fill="${up ? color : color}" fill-opacity="${up ? 0.9 : 0.9}"/></g>`;
  }).join('');
}

function scale(candles, top, bottom) {
  const highs = candles.map((c) => c[1]);
  const lows = candles.map((c) => c[2]);
  const max = Math.max(...highs);
  const min = Math.min(...lows);
  const pad = (max - min) * 0.08 || 1;
  return (price) => top + ((max + pad - price) / ((max + pad) - (min - pad))) * (bottom - top);
}

// Example in context: prior candles, the highlighted pattern and an optional confirmation candle.
function contextSvg(pattern) {
  const candles = pattern.candles;
  const step = 64;
  const width = 90 + candles.length * step;
  const height = 320;
  const toY = scale(candles, 46, 270);
  const toX = (index) => 60 + index * step;
  const first = Math.min(...pattern.pattern);
  const last = Math.max(...pattern.pattern);
  const bandX = toX(first) - step / 2 + 6;
  const bandW = (last - first + 1) * step - 12;
  const grid = [80, 130, 180, 230].map((y) => `<line x1="20" y1="${y}" x2="${width - 20}" y2="${y}" stroke="${COLORS.grid}" stroke-width="1"/>`).join('');
  let confirm = '';
  if (Number.isInteger(pattern.confirm)) {
    const cx = toX(pattern.confirm);
    confirm = `<rect x="${fmt(cx - step / 2 + 6)}" y="34" width="${step - 12}" height="246" rx="10" fill="none" stroke="${COLORS.text}" stroke-dasharray="5 5" stroke-width="1"/><text x="${fmt(cx)}" y="300" fill="${COLORS.text}" font-size="11" text-anchor="middle" font-family="Arial, sans-serif">confirm?</text>`;
  }
  const label = `${pattern.name} candlestick pattern example`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeHtml(label)}"><title>${escapeHtml(label)}</title><rect width="${width}" height="${height}" rx="18" fill="${COLORS.bg}"/>${grid}<rect x="${fmt(bandX)}" y="34" width="${fmt(bandW)}" height="246" rx="10" fill="${COLORS.band}" stroke="${COLORS.bandLine}" stroke-opacity="0.5"/><text x="${fmt(bandX + bandW / 2)}" y="26" fill="${COLORS.bandLine}" font-size="12" font-weight="700" text-anchor="middle" font-family="Arial, sans-serif" letter-spacing="1">${escapeHtml(pattern.name.toUpperCase())}</text>${candleShapes(candles, toX, toY, 22, { dim: (i) => i < first })}${confirm}<text x="20" y="${height - 12}" fill="#4d5a76" font-size="10" font-family="Arial, sans-serif">candletutor.com · illustrative example, not market data</text></svg>`;
}

// The pattern on its own, large, with simple labels.
function shapeSvg(pattern) {
  const candles = pattern.ideal;
  const count = candles.length;
  const step = 90;
  const width = Math.max(280, 120 + count * step + (count === 1 ? 120 : 0));
  const height = 300;
  const toY = scale(candles, 34, 250);
  const startX = count === 1 ? 110 : (width - (count - 1) * step) / 2;
  const toX = (index) => startX + index * step;
  let notes = '';
  if (count === 1) {
    const [open, high, low, close] = candles[0];
    const x = toX(0);
    const topBody = toY(Math.max(open, close));
    const bottomBody = toY(Math.min(open, close));
    const line = (y, text) => `<line x1="${x + 30}" y1="${fmt(y)}" x2="${x + 62}" y2="${fmt(y)}" stroke="${COLORS.text}" stroke-width="1" stroke-dasharray="3 3"/><text x="${x + 68}" y="${fmt(y + 4)}" fill="${COLORS.text}" font-size="13" font-family="Arial, sans-serif">${text}</text>`;
    const notesList = [];
    if (toY(high) < topBody - 14) notesList.push(line((toY(high) + topBody) / 2, 'Upper wick'));
    notesList.push(line((topBody + bottomBody) / 2, Math.abs(close - open) < (high - low) * 0.06 ? 'Open ≈ close' : 'Body'));
    if (toY(low) > bottomBody + 14) notesList.push(line((toY(low) + bottomBody) / 2, 'Lower wick'));
    notes = notesList.join('');
  } else {
    notes = candles.map((_, index) => `<text x="${fmt(toX(index))}" y="282" fill="${COLORS.text}" font-size="13" font-weight="700" text-anchor="middle" font-family="Arial, sans-serif">${index + 1}</text>`).join('');
  }
  const label = `${pattern.name} candlestick pattern diagram`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeHtml(label)}"><title>${escapeHtml(label)}</title><rect width="${width}" height="${height}" rx="18" fill="${COLORS.bg}"/>${candleShapes(candles, toX, toY, 34, { wick: 3 })}${notes}</svg>`;
}

// The context example with labelled horizontal price levels (extra figure from pattern-details.js).
function levelsSvg(figure) {
  const pattern = PATTERN_BY_SLUG.get(figure.source);
  const candles = pattern.candles;
  const step = 58;
  const plot = 46 + candles.length * step;
  const width = plot + 200;
  const height = 320;
  const toY = scale(candles, 30, 280);
  const toX = (index) => 46 + index * step;
  const first = Math.min(...pattern.pattern);
  const last = Math.max(...pattern.pattern);
  const numbers = pattern.pattern.map((index, position) => `<text x="${fmt(toX(index))}" y="${height - 28}" fill="${COLORS.text}" font-size="13" font-weight="700" text-anchor="middle" font-family="Arial, sans-serif">${position + 1}</text>`).join('');
  const lines = figure.levels.map((level) => {
    const y = toY(level.price);
    return `<line x1="${fmt(toX(first) - 20)}" y1="${fmt(y)}" x2="${plot}" y2="${fmt(y)}" stroke="${COLORS[level.color]}" stroke-width="1.5" stroke-dasharray="5 4"/><text x="${plot + 8}" y="${fmt(y + 4)}" fill="${COLORS[level.color]}" font-size="13" font-family="Arial, sans-serif">${escapeHtml(level.label)}</text>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeHtml(figure.name)}"><title>${escapeHtml(figure.name)}</title><rect width="${width}" height="${height}" rx="18" fill="${COLORS.bg}"/>${candleShapes(candles, toX, toY, 22, { dim: (i) => i < first || i > last })}${lines}${numbers}<text x="20" y="${height - 10}" fill="#4d5a76" font-size="10" font-family="Arial, sans-serif">candletutor.com · illustrative example, not market data</text></svg>`;
}

const SVG_CACHE = new Map();
function figureSvg(key) {
  const figure = FIGURES.get(key);
  if (!figure) return null;
  const cacheKey = `figure:${key}`;
  if (!SVG_CACHE.has(cacheKey)) SVG_CACHE.set(cacheKey, figure.type === 'shape' ? shapeSvg(figure) : levelsSvg(figure));
  return SVG_CACHE.get(cacheKey);
}

function figureTag(key, caption) {
  const figure = FIGURES.get(key);
  const svg = figureSvg(key);
  const alt = figure.type === 'shape' ? `${figure.name} candlestick pattern diagram` : figure.name;
  return `<figure class="pattern-figure"><img src="/patterns/img/${key}${figure.type === 'shape' ? '-shape' : ''}.svg" width="${svg.match(/width="(\d+)"/)[1]}" height="${svg.match(/height="(\d+)"/)[1]}" alt="${escapeHtml(alt)}" loading="lazy"><figcaption>${escapeHtml(caption)}</figcaption></figure>`;
}

function patternSvg(slug, variant) {
  const key = `${slug}:${variant}`;
  if (!SVG_CACHE.has(key)) {
    const pattern = PATTERN_BY_SLUG.get(slug);
    if (!pattern) return null;
    SVG_CACHE.set(key, variant === 'shape' ? shapeSvg(pattern) : contextSvg(pattern));
  }
  return SVG_CACHE.get(key);
}

function imgTag(pattern, variant, extra = '') {
  const svg = patternSvg(pattern.slug, variant);
  const width = Number(svg.match(/width="(\d+)"/)[1]);
  const height = Number(svg.match(/height="(\d+)"/)[1]);
  const src = variant === 'shape' ? `/patterns/img/${pattern.slug}-shape.svg` : `/patterns/img/${pattern.slug}.svg`;
  const alt = variant === 'shape' ? `${pattern.name} candlestick pattern diagram` : `${pattern.name} pattern example on a candlestick chart`;
  return `<img src="${src}" width="${width}" height="${height}" alt="${escapeHtml(alt)}" ${extra}>`;
}

// ---------- pages ----------
function biasClass(pattern) { return `bias-${pattern.bias}`; }

function patternCard(pattern) {
  return `<a class="pattern-card" href="/patterns/${pattern.slug}">${imgTag(pattern, 'shape', 'loading="lazy"')}<span class="pattern-bias ${biasClass(pattern)}">${BIAS_LABEL[pattern.bias]}</span><strong>${escapeHtml(pattern.name)}</strong><small>${escapeHtml(SHORT[pattern.slug])}</small></a>`;
}

function patternPage(pattern) {
  const path = `/patterns/${pattern.slug}`;
  const url = SITE_ORIGIN + path;
  const index = PATTERNS.indexOf(pattern);
  const prev = PATTERNS[(index - 1 + PATTERNS.length) % PATTERNS.length];
  const next = PATTERNS[(index + 1) % PATTERNS.length];
  const related = pattern.related.map((slug) => PATTERN_BY_SLUG.get(slug)).filter(Boolean);
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Candlestick patterns', path: '/patterns' }, { name: pattern.name, path }];
  const confirmNote = Number.isInteger(pattern.confirm) ? ' The dashed box marks the candle traders would watch for confirmation.' : '';
  const toc = [['identify', `How to identify ${withArticle(pattern.name)}`], ['meaning', 'What it shows'], ['example', 'Example on a chart'], ['confirmation', 'Confirmation'], ['failure', 'When it fails'], ['mistakes', 'Common mistakes'], ['related', 'Related patterns'], ['faq', 'FAQ']];
  const detail = DETAILS[pattern.slug] || {};
  for (const [id, text, after] of detail.toc || []) toc.splice(toc.findIndex(([existing]) => existing === after) + 1, 0, [id, text]);
  const slot = (name) => (detail[name] ? detail[name]({ figure: figureTag }) : '');
  const updated = detail.updated || PUBLISHED;
  const body = `<div class="page-wrap">
    ${breadcrumbs(crumbs)}
    <header class="page-hero">
      <p class="page-label">${escapeHtml(CATEGORY_LABEL[pattern.category].toUpperCase())} · ${escapeHtml(BIAS_LABEL[pattern.bias].toUpperCase())}</p>
      <h1>${escapeHtml(pattern.name)} candlestick pattern</h1>
      <p class="lede">${escapeHtml(pattern.intro)}</p>
      <p class="article-meta">${detail.updatedLabel ? metaLine(detail.updatedLabel) : META_LINE}</p>
    </header>
    <div class="page-layout">
      <article class="prose">
        <figure class="pattern-figure">${imgTag(pattern, 'shape')}<figcaption>The ${escapeHtml(pattern.name.toLowerCase())} on its own. Green bodies closed above their open; red bodies closed below.</figcaption></figure>
        ${(() => { const svg = patternSvg(pattern.slug, 'shape'); return embedBox(`${SITE_ORIGIN}/patterns/img/${pattern.slug}-shape.svg`, url, `${pattern.name} candlestick pattern diagram`, Number(svg.match(/width="(\d+)"/)[1]), Number(svg.match(/height="(\d+)"/)[1])); })()}
        <div class="table-scroll"><table class="comparison-table pattern-facts"><tbody>
          <tr><th scope="row">Type</th><td>${CATEGORY_LABEL[pattern.category]} (${CANDLE_COUNT[pattern.category]} candle${CANDLE_COUNT[pattern.category] > 1 ? 's' : ''})</td></tr>
          <tr><th scope="row">Usual reading</th><td>${BIAS_LABEL[pattern.bias]}</td></tr>
          <tr><th scope="row">Appears after</th><td>${APPEARS_AFTER[pattern.bias]}</td></tr>
          <tr><th scope="row">Key rule</th><td>${escapeHtml(SHORT[pattern.slug])}</td></tr>
        </tbody></table></div>
        <h2 id="identify">How to identify ${escapeHtml(withArticle(pattern.name))}</h2>
        <ul>${pattern.rules.map((rule) => `<li>${escapeHtml(rule)}</li>`).join('')}</ul>
        ${slot('afterRules')}
        ${videoBox(pattern.slug)}
        <h2 id="meaning">What the ${escapeHtml(pattern.name.toLowerCase())} shows</h2>
        <p>${escapeHtml(pattern.meaning)}</p>
        ${slot('afterMeaning')}
        <h2 id="example">${escapeHtml(pattern.name)} example on a chart</h2>
        <figure class="pattern-figure">${imgTag(pattern, 'context', 'loading="lazy"')}<figcaption>An illustrative ${escapeHtml(pattern.name.toLowerCase())} in context. Earlier candles are dimmed; the highlighted area is the pattern.${confirmNote}</figcaption></figure>
        <p>Read the example from left to right: first the move that came before, then the pattern, then what happened next. The same shape in a different location can mean something different, so always describe the context before naming the pattern. If you are new to candles, start with <a href="/learn/how-to-read-candlestick-charts">how to read candlestick charts</a>.</p>
        ${slot('afterExample')}
        ${analyzerCta(`Think you see ${withArticle(pattern.name)} on your chart?`, `Upload a screenshot and get an educational reading of what is visible: the trend before it, support and resistance, the patterns the AI can see, and what would confirm or contradict the idea.`)}
        <h2 id="confirmation">How traders confirm ${escapeHtml(withArticle(pattern.name))}</h2>
        <p>${escapeHtml(pattern.confirmation)}</p>
        <h2 id="failure">When the ${escapeHtml(pattern.name.toLowerCase())} fails</h2>
        <p>${escapeHtml(pattern.invalidation)}</p>
        <p>Deciding in advance what would prove the idea wrong is what turns a pattern into a plan. Use the <a href="/learn/risk-reward-calculator">risk/reward calculator</a> and the <a href="/learn/position-size-calculator">position size calculator</a> to see what that level means for risk.</p>
        ${slot('afterFailure')}
        <h2 id="mistakes">Common mistakes</h2>
        <ul>${pattern.mistakes.map((mistake) => `<li>${escapeHtml(mistake)}</li>`).join('')}</ul>
        <h2 id="related">Related patterns</h2>
        <div class="pattern-grid pattern-grid-small">${related.map(patternCard).join('')}</div>
        <h2 id="practice">Practice recognizing it</h2>
        <p>Test yourself with the <a href="/patterns/quiz">candlestick pattern quiz</a>, keep the <a href="/patterns/cheat-sheet">printable cheat sheet</a> next to your charts, or upload your own screenshot to the <a href="/#analyzer">chart analyzer</a> for an educational explanation of what is visible.</p>
        <p>To go deeper, read the free lesson <a href="/lessons/candlesticks-timeframes">Candlesticks and timeframes</a> and the lesson on <a href="/lessons/support-resistance-zones">support and resistance as zones</a>. Many traders also check a momentum or volume reading alongside a pattern — see <a href="/learn/rsi-indicator">RSI</a>, <a href="/indicators/obv">On-Balance Volume</a> and <a href="/indicators/atr">ATR</a> for sizing stops.</p>
        <h2 id="faq">Frequently asked questions</h2>
        ${pattern.faq.map((item) => `<h3>${escapeHtml(item.q)}</h3><p>${escapeHtml(item.a)}</p>`).join('')}
        <div class="callout warning"><p>This page is educational and is not investment advice. Candlestick patterns describe past price behavior; they do not guarantee what happens next, and any trade can lose money.</p></div>
        <nav class="pattern-pager" aria-label="More patterns"><a href="/patterns/${prev.slug}">← ${escapeHtml(prev.name)}</a><a href="/patterns">All patterns</a><a href="/patterns/${next.slug}">${escapeHtml(next.name)} →</a></nav>
      </article>
      <aside class="page-aside">
        <h2>On this page</h2>
        <nav aria-label="On this page">${toc.map(([id, text]) => `<a href="#${id}">${escapeHtml(text)}</a>`).join('')}</nav>
        <a class="aside-cta" href="/patterns/quiz">Take the pattern quiz</a>
      </aside>
    </div>
  </div>`;
  return renderPage({
    path,
    title: `${pattern.title} | CandleTutor`,
    description: pattern.metaDescription,
    scripts: ['/patterns-tools.min.js?v=20261217b'],
    schema: [
      { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: pattern.title, description: pattern.metaDescription, inLanguage: 'en', isPartOf: { '@id': `${SITE_ORIGIN}/#website` }, breadcrumb: { '@id': `${url}#breadcrumb` }, primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE_ORIGIN}/patterns/img/${pattern.slug}-shape.svg` } },
      breadcrumbSchema(url, crumbs),
      ...videoSchema(pattern.slug),
      { '@type': 'Article', headline: `${pattern.name} candlestick pattern`, description: pattern.metaDescription, mainEntityOfPage: url, image: [`${SITE_ORIGIN}/og-image.png`], datePublished: PUBLISHED, dateModified: updated, author: { '@id': `${SITE_ORIGIN}/#organization` }, publisher: { '@id': `${SITE_ORIGIN}/#organization` }, inLanguage: 'en', about: { '@type': 'Thing', name: `${pattern.name} candlestick pattern` } }
    ],
    body
  });
}

function hubPage() {
  const path = '/patterns';
  const url = SITE_ORIGIN + path;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Candlestick patterns', path }];
  const sections = ['single', 'double', 'triple'].map((category) => `<h2 id="${category}">${CATEGORY_HEADING[category]}</h2><div class="pattern-grid">${PATTERNS.filter((p) => p.category === category).map(patternCard).join('')}</div>`).join('');
  const body = `<div class="page-wrap">
    ${breadcrumbs(crumbs)}
    <header class="page-hero">
      <p class="page-label">PATTERN LIBRARY</p>
      <h1>Candlestick patterns: a visual guide to ${PATTERNS.length} patterns</h1>
      <p class="lede">Every common candlestick pattern with a clear diagram, an example on a chart, the rules to identify it, what would confirm it and what would prove it wrong.</p>
      <p class="article-meta">${META_LINE}</p>
      <div class="hero-actions pattern-hub-actions"><a class="button primary" href="/patterns/cheat-sheet">Cheat sheet (free PDF)</a><a class="button secondary" href="/patterns/quiz">Take the quiz</a></div>
    </header>
    <div class="prose pattern-hub">
      <p>A candlestick pattern is a named arrangement of one to three candles. Each name is shorthand for a description of price behavior, such as “price fell, then recovered most of the move within the same period”. Treat every pattern as a <em>hypothesis</em>: it says something about how a period ended, and whether it matters depends on where it appears and what happens afterwards.</p>
      ${sections}
      ${analyzerCta('Not sure which pattern you are looking at?', 'Upload a chart screenshot and the analyzer will describe the visible structure and any patterns it can identify, with what would confirm or contradict them.')}
      <h2 id="context">Why context matters more than the name</h2>
      <p>The same shape can mean very different things depending on its surroundings. A hammer and a hanging man are identical candles; only the move before them differs. Before taking a pattern seriously, check:</p>
      <ul>
        <li><strong>Location.</strong> Did it form at a level where price has previously reacted? See <a href="/learn/support-and-resistance">support and resistance zones</a>.</li>
        <li><strong>The move before it.</strong> Reversal patterns assume there was something to reverse.</li>
        <li><strong>Timeframe.</strong> Patterns on daily or weekly charts summarize more trading than those on a 1-minute chart.</li>
        <li><strong>Confirmation.</strong> What did the following candles do? A pattern that is not followed by the expected behavior has failed.</li>
        <li><strong>Volume.</strong> Unusually active periods can say more about participation than quiet ones.</li>
      </ul>
      <h2 id="reliability">How reliable are candlestick patterns?</h2>
      <p>Less reliable than most social-media content suggests. Academic and practitioner studies have produced mixed results: some find small effects in certain markets and periods, others find that the effects disappear after trading costs or fail on new data. Many patterns are also defined loosely, so two people can disagree about whether a candle “counts”.</p>
      <p>It is safer to use patterns to organize observations and build scenarios than to treat them as buy or sell triggers: state what you see, what would support the idea, and what would invalidate it. Plan the risk first with the <a href="/learn/position-size-calculator">position size calculator</a>, and read <a href="/learn/risk-management">risk management basics</a>. For larger shapes that develop over weeks, see <a href="/chart-patterns">chart patterns</a>.</p>
      <h2 id="checklist">A checklist before you trust a pattern</h2>
      <ol>
        <li>Which timeframe is the pattern on, and what does the higher timeframe look like?</li>
        <li>Is there a clear prior move for the pattern to reverse or continue?</li>
        <li>Is it located at a visible area of previous reaction?</li>
        <li>What would confirm it, and what visible change would show it failed?</li>
        <li>What is the potential loss if it fails, and is that acceptable?</li>
      </ol>
      <h2 id="faq">Frequently asked questions</h2>
      <h3>What is the most reliable candlestick pattern?</h3>
      <p>No pattern is reliably predictive on its own. Patterns that form at meaningful areas on higher timeframes and are followed by confirming price action are generally given more weight, but none removes uncertainty.</p>
      <h3>How many candlestick patterns are there?</h3>
      <p>Dozens are named, and many are variations of a few ideas: indecision (doji), rejection (long wicks), reversal of the prior period (engulfing) and slowing momentum (harami). Learning those ideas is more useful than memorizing every name.</p>
      <h3>Do candlestick patterns work in crypto and forex?</h3>
      <p>The shapes appear in any market. Crypto and forex trade almost continuously, so gaps that some traditional definitions require are rare, and many traders relax those rules. Context and risk control matter even more in volatile markets.</p>
      <h3>Is there a candlestick patterns PDF?</h3>
      <p>Yes. The <a href="/patterns/cheat-sheet">candlestick patterns cheat sheet</a> has a free PDF to download, with all ${PATTERNS.length} patterns on one page and a card for each pattern. No email is needed.</p>
      <div class="callout warning"><p>This library is educational and is not investment advice. Charts describe the past; they do not guarantee what happens next, and any trade can lose money.</p></div>
    </div>
  </div>`;
  return renderPage({
    path,
    title: `Candlestick Patterns: Visual Guide with Examples | CandleTutor`,
    description: `A visual library of ${PATTERNS.length} candlestick patterns — doji, hammer, shooting star, engulfing, harami, morning star and more — with diagrams, chart examples, rules and confirmation.`,
    ogType: 'website',
    schema: [
      { '@type': 'CollectionPage', '@id': `${url}#webpage`, url, name: 'Candlestick patterns', inLanguage: 'en', isPartOf: { '@id': `${SITE_ORIGIN}/#website` }, breadcrumb: { '@id': `${url}#breadcrumb` } },
      breadcrumbSchema(url, crumbs),
      { '@type': 'ItemList', name: 'Candlestick patterns', itemListElement: PATTERNS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_ORIGIN}/patterns/${p.slug}`, name: p.name })) }
    ],
    body
  });
}

const PDF_FILE = 'candlestick-patterns-cheat-sheet.pdf';

function cheatSheetPage() {
  const path = '/patterns/cheat-sheet';
  const pdf = pdfDownload(PDF_FILE);
  const url = SITE_ORIGIN + path;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Candlestick patterns', path: '/patterns' }, { name: 'Cheat sheet', path }];
  const groups = ['single', 'double', 'triple'].map((category) => `<section class="cheat-group"><h2>${CATEGORY_HEADING[category]}</h2><div class="cheat-grid">${PATTERNS.filter((p) => p.category === category).map((p) => `<a class="cheat-item" href="/patterns/${p.slug}">${imgTag(p, 'shape', 'loading="lazy"')}<strong>${escapeHtml(p.name)}</strong><span class="pattern-bias ${biasClass(p)}">${BIAS_LABEL[p.bias]}</span><small>${escapeHtml(SHORT[p.slug])}</small></a>`).join('')}</div></section>`).join('');
  const body = `<div class="page-wrap cheat-sheet">
    ${breadcrumbs(crumbs)}
    <header class="page-hero">
      <p class="page-label">FREE PDF · PRINTABLE</p>
      <h1>Candlestick patterns cheat sheet (free PDF)</h1>
      <p class="lede">All ${PATTERNS.length} common candlestick patterns on one page, with a diagram and the key rule for each. Download the free PDF with a full card for every pattern, or print this page.</p>
      <div class="hero-actions no-print"><a class="button primary" href="${pdf.url}" data-track="pdf_download">Download the PDF</a><button class="button secondary" type="button" id="print-sheet">Print this page</button><a class="button secondary" href="/patterns/quiz">Test yourself</a></div>
    </header>
    ${pdfBox(PDF_FILE, 'What is in the candlestick patterns PDF', [
      `All ${PATTERNS.length} patterns on one page, grouped into one-, two- and three-candle patterns.`,
      'A card for every pattern: its shape, how it looks on a chart, how to spot it, what confirms it and when it fails.',
      'How to read a candle, and four checks before you trust any pattern.',
      'Light background for printing. Free to share unchanged, no email or account needed.'
    ])}
    ${groups}
    ${analyzerCta('Spotted a pattern on a real chart?', 'Upload the screenshot for an educational second opinion on what the chart shows.')}
    <div class="prose cheat-notes">
      <h2>How to use this cheat sheet</h2>
      <ol>
        <li><strong>Describe the context first.</strong> Is price rising, falling or moving sideways? Reversal patterns need a move to reverse.</li>
        <li><strong>Check the location.</strong> Patterns at previously tested levels carry more information.</li>
        <li><strong>Wait for the candle to close.</strong> Wicks and bodies can change until the period ends.</li>
        <li><strong>Define confirmation and failure.</strong> Decide what would support the idea and what would prove it wrong before acting.</li>
      </ol>
      <p class="print-only">Full explanations and chart examples: www.candletutor.com/patterns · Educational content, not investment advice.</p>
      <div class="callout warning no-print"><p>This cheat sheet is educational and is not investment advice. Patterns describe past price behavior and can fail.</p></div>
    </div>
  </div>`;
  return renderPage({
    path,
    title: 'Candlestick Patterns Cheat Sheet: Free PDF Download | CandleTutor',
    description: `Free candlestick patterns cheat sheet PDF: ${PATTERNS.length} bullish, bearish and indecision patterns with diagrams, rules and what confirms each one. No email needed.`,
    schema: [
      { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: 'Candlestick patterns cheat sheet (free PDF)', inLanguage: 'en', associatedMedia: { '@type': 'MediaObject', name: 'Candlestick patterns cheat sheet (PDF)', contentUrl: SITE_ORIGIN + pdf.url, encodingFormat: 'application/pdf', isAccessibleForFree: true }, isPartOf: { '@id': `${SITE_ORIGIN}/#website` }, breadcrumb: { '@id': `${url}#breadcrumb` } },
      breadcrumbSchema(url, crumbs)
    ],
    scripts: ['/patterns-tools.min.js?v=20261217b'],
    body
  });
}

function quizPage() {
  const path = '/patterns/quiz';
  const url = SITE_ORIGIN + path;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Candlestick patterns', path: '/patterns' }, { name: 'Quiz', path }];
  const data = PATTERNS.map((p) => ({ slug: p.slug, name: p.name, bias: p.bias, short: SHORT[p.slug] }));
  const body = `<div class="page-wrap">
    ${breadcrumbs(crumbs)}
    <header class="page-hero">
      <p class="page-label">PRACTICE</p>
      <h1>Candlestick pattern quiz</h1>
      <p class="lede">Can you name the pattern? Ten diagrams per round, drawn from ${PATTERNS.length} common candlestick patterns. Each answer links to the full explanation.</p>
    </header>
    <section class="quiz-card pattern-quiz" id="pattern-quiz" data-patterns="${escapeHtml(JSON.stringify(data))}">
      <div class="quiz-top"><span class="quiz-tag">NAME THE PATTERN</span><span id="pq-progress">Loading…</span></div>
      <div class="pq-mode" role="group" aria-label="Difficulty"><button type="button" data-mode="shape" class="active">Shape only</button><button type="button" data-mode="context">In context</button></div>
      <div class="pq-figure" id="pq-figure"><noscript><p>The quiz needs JavaScript. Browse the <a href="/patterns/cheat-sheet">cheat sheet</a> instead.</p></noscript></div>
      <div class="quiz-options" id="pq-options"></div>
      <p id="pq-feedback" aria-live="polite"></p>
      <div class="pq-actions"><button class="button primary" type="button" id="pq-next" hidden>Next question</button><button class="button secondary" type="button" id="pq-restart" hidden>Play again</button></div>
      <p class="pq-best" id="pq-best"></p>
    </section>
    ${analyzerCta('Ready for a real chart?', 'Recognizing a pattern in a diagram is step one. Upload a screenshot of a real chart and see how the analyzer reads its context.')}
    <div class="prose pattern-hub">
      <h2>How the quiz works</h2>
      <p>Each round shows ten patterns in random order. In “Shape only” mode you see the pattern on its own; in “In context” mode you see it after the move that came before it, which is how it appears on a real chart. Remember that some patterns share a shape: a hammer and a hanging man look the same, and only the prior trend tells them apart.</p>
      <p>Want to review first? Use the <a href="/patterns/cheat-sheet">candlestick patterns cheat sheet</a> or browse the <a href="/patterns">pattern library</a>.</p>
    </div>
  </div>`;
  return renderPage({
    path,
    title: 'Candlestick Pattern Quiz: Can You Name These Patterns? | CandleTutor',
    description: `Free candlestick pattern quiz. Identify ${PATTERNS.length} patterns — doji, hammer, shooting star, engulfing, morning star and more — from diagrams, with instant feedback.`,
    schema: [
      { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: 'Candlestick pattern quiz', inLanguage: 'en', isPartOf: { '@id': `${SITE_ORIGIN}/#website` }, breadcrumb: { '@id': `${url}#breadcrumb` } },
      breadcrumbSchema(url, crumbs)
    ],
    scripts: ['/patterns-tools.min.js?v=20261217b'],
    body
  });
}

// ---------- pattern of the day (homepage) ----------
function patternOfTheDay(date = new Date()) {
  const day = Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86400000);
  return PATTERNS[day % PATTERNS.length];
}

function patternOfTheDaySection(date = new Date()) {
  const pattern = patternOfTheDay(date);
  const label = date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  return `<section class="section-wrap potd" aria-labelledby="potd-title">
    <div class="potd-copy">
      <div class="eyebrow">PATTERN OF THE DAY · ${escapeHtml(label.toUpperCase())}</div>
      <h2 id="potd-title">${escapeHtml(pattern.name)}</h2>
      <p class="potd-bias"><span class="pattern-bias ${biasClass(pattern)}">${BIAS_LABEL[pattern.bias]}</span> ${CATEGORY_LABEL[pattern.category]}</p>
      <p>${escapeHtml(pattern.intro)}</p>
      <div class="hero-actions"><a class="button primary" href="/patterns/${pattern.slug}">Learn the ${escapeHtml(pattern.name.toLowerCase())}</a><a class="text-link" href="/patterns/quiz">Take the pattern quiz →</a></div>
    </div>
    <a class="potd-visual" href="/patterns/${pattern.slug}">${imgTag(pattern, 'context', 'loading="lazy"')}</a>
  </section>`;
}

const pageCache = new Map();
function cached(key, build) {
  if (!pageCache.has(key)) pageCache.set(key, build());
  return pageCache.get(key);
}

function registerPatternRoutes(app) {
  app.get('/patterns', (_req, res) => { res.set('Cache-Control', 'public, max-age=300'); res.type('html').send(cached('hub', hubPage)); });
  app.get('/patterns/cheat-sheet', (_req, res) => { res.set('Cache-Control', 'public, max-age=300'); res.type('html').send(cached('cheat', cheatSheetPage)); });
  app.get('/patterns/quiz', (_req, res) => { res.set('Cache-Control', 'public, max-age=300'); res.type('html').send(cached('quiz', quizPage)); });
  app.get('/patterns/img/:file', (req, res, next) => {
    const match = /^([a-z-]+?)(-shape)?\.svg$/.exec(req.params.file);
    if (!match) return next();
    const extra = FIGURES.get(match[1]);
    const svg = extra ? ((extra.type === 'shape') === Boolean(match[2]) ? figureSvg(match[1]) : null) : patternSvg(match[1], match[2] ? 'shape' : 'context');
    if (!svg) return next();
    res.set({ 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=604800' });
    res.send(svg);
  });
  app.get('/patterns/:slug', (req, res, next) => {
    const pattern = PATTERN_BY_SLUG.get(req.params.slug);
    if (!pattern) return next();
    res.set('Cache-Control', 'public, max-age=300');
    res.type('html').send(cached(`p:${pattern.slug}`, () => patternPage(pattern)));
  });
}

function sitemapPaths() {
  return ['/patterns', '/patterns/cheat-sheet', '/patterns/quiz', ...PATTERNS.map((p) => `/patterns/${p.slug}`)];
}

module.exports = { registerPatternRoutes, patternOfTheDaySection, patternOfTheDay, sitemapPaths, patternSvg, PATTERNS, SHORT, BIAS_LABEL, CATEGORY_HEADING };
