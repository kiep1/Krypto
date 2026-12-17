'use strict';

const calc = require('./indicators-calc');
const { INDICATORS, INDICATOR_BY_SLUG, EXTERNAL } = require('./indicators-data');
const { SITE_ORIGIN, escapeHtml, breadcrumbSchema, breadcrumbs, renderPage, analyzerCta, embedBox } = require('./site-layout');

const { EXTRAS } = require('./indicator-extras');

const PUBLISHED = '2026-12-06';
const META_LINE = 'AI-assisted educational content · Charts calculated from sample data with the formulas shown · Not reviewed by an investment adviser · Updated December 6, 2026';
const TYPE_LABEL = { momentum: 'Momentum', volatility: 'Volatility', trend: 'Trend strength', volume: 'Volume', levels: 'Price levels', tool: 'Tool' };
const C = { bg: '#0d1322', grid: '#1c2538', text: '#98a3b9', up: '#70f0c0', down: '#ff718b', a: '#70f0c0', b: '#a99bff', c: '#ffd58a', d: '#ff718b', band: 'rgba(169,155,255,0.10)' };

const DIRECTION = {
  macd: 'Yes — above or below zero, and versus its signal line',
  'bollinger-bands': 'No — it measures volatility around an average',
  'stochastic-oscillator': 'Partly — where the close sits in its recent range',
  atr: 'No — only the size of moves',
  vwap: 'Partly — price above or below the session average',
  'fibonacci-retracement': 'No — it marks levels within a chosen swing',
  adx: 'No — strength only; +DI and −DI show direction',
  obv: 'Partly — whether volume is heavier on up- or down-closes'
};

const DAILY = calc.sampleSeries();
const INTRADAY = calc.intradaySeries();

const f1 = (n) => Math.round(n * 10) / 10;

function linePath(values, toX, toY, offset) {
  let d = '';
  let pen = false;
  values.forEach((v, i) => {
    if (i < offset || v == null || !Number.isFinite(v)) { pen = false; return; }
    d += `${pen ? 'L' : 'M'}${f1(toX(i - offset))},${f1(toY(v))}`;
    pen = true;
  });
  return d;
}

function makeScale(values, top, bottom, fixed) {
  const clean = values.filter((v) => v != null && Number.isFinite(v));
  let min = fixed ? fixed[0] : Math.min(...clean);
  let max = fixed ? fixed[1] : Math.max(...clean);
  if (!fixed) { const pad = (max - min) * 0.08 || 1; min -= pad; max += pad; }
  return { min, max, y: (v) => top + ((max - v) / (max - min)) * (bottom - top) };
}

// spec: { bars, from, overlays:[{values,color,dash,label}], fill:[upper,lower], fib, panel:{title, lines:[], hist, levels:[], fixed:[min,max]} }
function chartSvg(spec, label) {
  const bars = spec.bars.slice(spec.from);
  const width = 760;
  const height = spec.panel ? 446 : 330;
  const left = 16;
  const right = 60;
  const step = (width - left - right) / bars.length;
  const toX = (i) => left + step * (i + 0.5);
  const priceVals = [...bars.flatMap((b) => [b.high, b.low]), ...(spec.overlays || []).flatMap((o) => o.values.slice(spec.from))];
  const price = makeScale(priceVals, 34, 270);
  let out = `<rect width="${width}" height="${height}" rx="18" fill="${C.bg}"/>`;
  // price grid + labels
  for (let k = 0; k <= 3; k += 1) {
    const v = price.min + ((price.max - price.min) * (k + 0.5)) / 4;
    out += `<line x1="${left}" y1="${f1(price.y(v))}" x2="${width - right}" y2="${f1(price.y(v))}" stroke="${C.grid}"/><text x="${width - right + 6}" y="${f1(price.y(v) + 4)}" fill="${C.text}" font-size="10" font-family="Arial, sans-serif">${v.toFixed(1)}</text>`;
  }
  if (spec.fill) {
    const [upper, lower] = spec.fill.map((s) => s.slice(spec.from));
    const pts = [];
    upper.forEach((v, i) => { if (v != null) pts.push(`${f1(toX(i))},${f1(price.y(v))}`); });
    for (let i = lower.length - 1; i >= 0; i -= 1) if (lower[i] != null) pts.push(`${f1(toX(i))},${f1(price.y(lower[i]))}`);
    out += `<polygon points="${pts.join(' ')}" fill="${C.band}"/>`;
  }
  if (spec.fib) {
    spec.fib.levels.forEach((level) => {
      const y = f1(price.y(level.price));
      out += `<line x1="${left}" y1="${y}" x2="${width - right}" y2="${y}" stroke="${C.c}" stroke-opacity="0.55" stroke-dasharray="4 4"/><text x="${left + 4}" y="${y - 4}" fill="${C.c}" font-size="10" font-family="Arial, sans-serif">${(level.ratio * 100).toFixed(1)}%</text>`;
    });
  }
  const bodyW = Math.max(2, step * 0.6);
  bars.forEach((bar, i) => {
    const color = bar.close >= bar.open ? C.up : C.down;
    const x = toX(i);
    const top = price.y(Math.max(bar.open, bar.close));
    const h = Math.max(1, price.y(Math.min(bar.open, bar.close)) - top);
    out += `<line x1="${f1(x)}" y1="${f1(price.y(bar.high))}" x2="${f1(x)}" y2="${f1(price.y(bar.low))}" stroke="${color}" stroke-opacity="0.7"/><rect x="${f1(x - bodyW / 2)}" y="${f1(top)}" width="${f1(bodyW)}" height="${f1(h)}" fill="${color}" fill-opacity="0.75"/>`;
  });
  (spec.overlays || []).forEach((o) => {
    out += `<path d="${linePath(o.values, toX, price.y, spec.from)}" fill="none" stroke="${o.color}" stroke-width="1.8"${o.dash ? ' stroke-dasharray="5 4"' : ''}/>`;
  });
  // legend
  const legend = [...(spec.overlays || []), ...(spec.panel ? spec.panel.lines : [])].filter((o) => o.label);
  let lx = left + 6;
  legend.forEach((o) => {
    out += `<rect x="${lx}" y="12" width="12" height="3" fill="${o.color}"/><text x="${lx + 16}" y="17" fill="${C.text}" font-size="11" font-family="Arial, sans-serif">${escapeHtml(o.label)}</text>`;
    lx += 26 + o.label.length * 6.2;
  });
  if (spec.panel) {
    const p = spec.panel;
    const allVals = [...p.lines.flatMap((l) => l.values.slice(spec.from)), ...(p.hist ? [0, ...p.hist.slice(spec.from)] : []), ...(p.levels || [])];
    let fixed = p.fixed;
    if (fixed) { const peak = Math.max(...allVals.filter((v) => v != null)); if (peak > fixed[1]) fixed = [fixed[0], Math.ceil(peak / 10) * 10]; }
    const sc = makeScale(allVals, 316, 408, fixed);
    out += `<line x1="${left}" y1="288" x2="${width - right}" y2="288" stroke="${C.grid}"/><text x="${left + 4}" y="304" fill="${C.text}" font-size="11" font-weight="700" font-family="Arial, sans-serif">${escapeHtml(p.title)}</text>`;
    (p.levels || []).forEach((v) => {
      out += `<line x1="${left}" y1="${f1(sc.y(v))}" x2="${width - right}" y2="${f1(sc.y(v))}" stroke="${C.text}" stroke-opacity="0.35" stroke-dasharray="3 4"/><text x="${width - right + 6}" y="${f1(sc.y(v) + 4)}" fill="${C.text}" font-size="10" font-family="Arial, sans-serif">${v}</text>`;
    });
    if (p.hist) {
      const zero = sc.y(0);
      p.hist.slice(spec.from).forEach((v, i) => {
        if (v == null) return;
        const y = sc.y(v);
        out += `<rect x="${f1(toX(i) - bodyW / 2)}" y="${f1(Math.min(y, zero))}" width="${f1(bodyW)}" height="${f1(Math.max(1, Math.abs(zero - y)))}" fill="${v >= 0 ? C.up : C.down}" fill-opacity="0.45"/>`;
      });
    }
    p.lines.forEach((l) => { out += `<path d="${linePath(l.values, toX, sc.y, spec.from)}" fill="none" stroke="${l.color}" stroke-width="1.6"/>`; });
  }
  out += `<text x="${left + 4}" y="${height - 10}" fill="#4d5a76" font-size="10" font-family="Arial, sans-serif">candletutor.com · sample data, calculated with the formula on this page</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeHtml(label)}"><title>${escapeHtml(label)}</title>${out}</svg>`;
}

// Chart and worked example per indicator.
function build(slug) {
  const d = DAILY;
  const from = 35;
  const n = (v, digits = 2) => (v == null ? '—' : v.toFixed(digits));
  const lastRows = (count, bars, cols) => {
    const rows = [];
    for (let i = bars.length - count; i < bars.length; i += 1) rows.push(cols.map((c) => c(i)));
    return rows;
  };
  switch (slug) {
    case 'macd': {
      const m = calc.macd(d);
      const e12 = calc.ema(d.map((b) => b.close), 12);
      const e26 = calc.ema(d.map((b) => b.close), 26);
      return {
        svg: chartSvg({ bars: d, from, overlays: [{ values: e12, color: C.a, label: 'EMA 12' }, { values: e26, color: C.b, label: 'EMA 26' }], panel: { title: 'MACD (12, 26, 9)', lines: [{ values: m.line, color: C.c, label: 'MACD' }, { values: m.signal, color: C.d, label: 'Signal' }], hist: m.histogram, levels: [0] } }, 'MACD indicator chart with EMA 12, EMA 26, MACD line, signal line and histogram'),
        head: ['Bar', 'Close', 'EMA 12', 'EMA 26', 'MACD', 'Signal', 'Histogram'],
        rows: lastRows(5, d, [(i) => i + 1, (i) => n(d[i].close), (i) => n(e12[i]), (i) => n(e26[i]), (i) => n(m.line[i], 3), (i) => n(m.signal[i], 3), (i) => n(m.histogram[i], 3)])
      };
    }
    case 'bollinger-bands': {
      const bb = calc.bollinger(d);
      return {
        svg: chartSvg({ bars: d, from, fill: [bb.upper, bb.lower], overlays: [{ values: bb.upper, color: C.b, label: 'Upper band' }, { values: bb.middle, color: C.c, dash: true, label: 'SMA 20' }, { values: bb.lower, color: C.b, label: 'Lower band' }] }, 'Bollinger Bands chart with 20-period SMA and bands at 2 standard deviations'),
        head: ['Bar', 'Close', 'SMA 20', 'Upper', 'Lower', 'Band width'],
        rows: lastRows(5, d, [(i) => i + 1, (i) => n(d[i].close), (i) => n(bb.middle[i]), (i) => n(bb.upper[i]), (i) => n(bb.lower[i]), (i) => `${n(((bb.upper[i] - bb.lower[i]) / bb.middle[i]) * 100, 1)}%`])
      };
    }
    case 'stochastic-oscillator': {
      const s = calc.stochastic(d);
      return {
        svg: chartSvg({ bars: d, from, panel: { title: 'Stochastic (14, 3)', lines: [{ values: s.k, color: C.a, label: '%K' }, { values: s.d, color: C.d, label: '%D' }], levels: [20, 80], fixed: [0, 100] } }, 'Stochastic oscillator chart with %K, %D and the 80 and 20 levels'),
        head: ['Bar', 'Close', '14-bar high', '14-bar low', '%K', '%D'],
        rows: lastRows(5, d, [(i) => i + 1, (i) => n(d[i].close), (i) => n(Math.max(...d.slice(i - 13, i + 1).map((b) => b.high))), (i) => n(Math.min(...d.slice(i - 13, i + 1).map((b) => b.low))), (i) => n(s.k[i], 1), (i) => n(s.d[i], 1)])
      };
    }
    case 'atr': {
      const tr = calc.trueRange(d);
      const a = calc.atr(d);
      return {
        svg: chartSvg({ bars: d, from, panel: { title: 'ATR (14)', lines: [{ values: a, color: C.c, label: 'ATR 14' }] } }, 'Average True Range chart showing ATR 14 below price'),
        head: ['Bar', 'High', 'Low', 'Prev. close', 'True range', 'ATR 14'],
        rows: lastRows(5, d, [(i) => i + 1, (i) => n(d[i].high), (i) => n(d[i].low), (i) => n(d[i - 1].close), (i) => n(tr[i]), (i) => n(a[i])])
      };
    }
    case 'vwap': {
      const i = INTRADAY;
      const v = calc.vwap(i);
      return {
        svg: chartSvg({ bars: i, from: 0, overlays: [{ values: v, color: C.c, label: 'Session VWAP' }], panel: { title: 'Volume', lines: [], hist: i.map((b) => b.volume), levels: [] } }, 'VWAP chart for one intraday session with volume'),
        head: ['Bar', 'High', 'Low', 'Close', 'Volume', 'VWAP'],
        rows: lastRows(5, i, [(k) => k + 1, (k) => n(i[k].high), (k) => n(i[k].low), (k) => n(i[k].close), (k) => i[k].volume, (k) => n(v[k], 3)])
      };
    }
    case 'fibonacci-retracement': {
      const fib = calc.fibonacci(d, 25, 75);
      const rows = fib.levels.map((l) => [`${(l.ratio * 100).toFixed(1)}%`, n(fib.high), n(fib.low), n(l.price)]);
      return {
        svg: chartSvg({ bars: d, from: 20, fib }, 'Fibonacci retracement levels drawn on a swing from low to high'),
        head: ['Level', 'Swing high', 'Swing low', 'Price at level'],
        rows,
        note: `The swing runs from the low at bar ${fib.lowIndex + 1} to the high at bar ${fib.highIndex + 1}.`
      };
    }
    case 'adx': {
      const x = calc.adx(d);
      return {
        svg: chartSvg({ bars: d, from, panel: { title: 'ADX (14)', lines: [{ values: x.adx, color: C.c, label: 'ADX' }, { values: x.plusDI, color: C.a, label: '+DI' }, { values: x.minusDI, color: C.d, label: '−DI' }], levels: [20], fixed: [0, 60] } }, 'ADX chart with +DI and −DI lines'),
        head: ['Bar', 'Close', '+DI', '−DI', 'ADX'],
        rows: lastRows(5, d, [(i) => i + 1, (i) => n(d[i].close), (i) => n(x.plusDI[i], 1), (i) => n(x.minusDI[i], 1), (i) => n(x.adx[i], 1)])
      };
    }
    case 'obv': {
      const o = calc.obv(d);
      return {
        svg: chartSvg({ bars: d, from, panel: { title: 'On-Balance Volume', lines: [{ values: o, color: C.b, label: 'OBV' }] } }, 'On-Balance Volume chart below price'),
        head: ['Bar', 'Close', 'Change', 'Volume', 'OBV'],
        rows: lastRows(5, d, [(i) => i + 1, (i) => n(d[i].close), (i) => (d[i].close > d[i - 1].close ? 'Up' : d[i].close < d[i - 1].close ? 'Down' : 'Flat'), (i) => d[i].volume, (i) => o[i]])
      };
    }
    default: return null;
  }
}

const BUILD_CACHE = new Map();
const built = (slug) => { if (!BUILD_CACHE.has(slug)) BUILD_CACHE.set(slug, build(slug)); return BUILD_CACHE.get(slug); };

function relatedCard(key) {
  const inner = INDICATOR_BY_SLUG.get(key);
  if (inner) return `<a class="content-card" href="/indicators/${inner.slug}"><span>${TYPE_LABEL[inner.type].toUpperCase()}</span><strong>${escapeHtml(inner.name)}</strong><small>${escapeHtml(inner.fullName)}</small></a>`;
  const ext = EXTERNAL[key];
  return ext ? `<a class="content-card" href="${ext.path}"><span>${TYPE_LABEL[ext.type].toUpperCase()}</span><strong>${escapeHtml(ext.name)}</strong><small>${escapeHtml(ext.blurb)}</small></a>` : '';
}

function imgTag(ind, lazy) {
  const svg = built(ind.slug).svg;
  const w = svg.match(/width="(\d+)"/)[1];
  const h = svg.match(/height="(\d+)"/)[1];
  return `<img src="/indicators/img/${ind.slug}.svg" width="${w}" height="${h}" alt="${escapeHtml(`${ind.name} indicator on a sample price chart`)}"${lazy ? ' loading="lazy"' : ''}>`;
}

function indicatorPage(ind) {
  const path = `/indicators/${ind.slug}`;
  const url = SITE_ORIGIN + path;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Indicators', path: '/indicators' }, { name: ind.name, path }];
  const ex = built(ind.slug);
  const idx = INDICATORS.indexOf(ind);
  const prev = INDICATORS[(idx - 1 + INDICATORS.length) % INDICATORS.length];
  const next = INDICATORS[(idx + 1) % INDICATORS.length];
  const nameLower = ind.name === ind.name.toUpperCase() ? ind.name : ind.name.toLowerCase().replace('fibonacci', 'Fibonacci').replace('bollinger', 'Bollinger');
  const extra = EXTRAS[ind.slug];
  const toc = [['formula', 'Formula'], ['chart', 'Chart example'], ['worked', 'Worked example'], ...(extra ? extra.toc : []), ['read', 'How to read it'], ['watch', 'What traders watch'], ['limits', 'Limitations'], ['settings', 'Settings'], ['mistakes', 'Common mistakes'], ['faq', 'FAQ']];
  const body = `<div class="page-wrap">
    ${breadcrumbs(crumbs)}
    <header class="page-hero">
      <p class="page-label">${TYPE_LABEL[ind.type].toUpperCase()} INDICATOR · ${escapeHtml(ind.fullName.toUpperCase())}</p>
      <h1>${escapeHtml(ind.name)}${ind.name === ind.fullName ? '' : ` (${escapeHtml(ind.fullName)})`} explained</h1>
      <p class="lede">${escapeHtml(ind.intro)}</p>
      <p class="article-meta">${extra ? META_LINE.replace('December 6', 'December 17') : META_LINE}</p>
    </header>
    <div class="page-layout">
      <article class="prose">
        <div class="table-scroll"><table class="comparison-table pattern-facts"><tbody>
          <tr><th scope="row">Type</th><td>${TYPE_LABEL[ind.type]}</td></tr>
          <tr><th scope="row">Default settings</th><td>${escapeHtml(ind.settings)}</td></tr>
          <tr><th scope="row">Shows direction?</th><td>${DIRECTION[ind.slug]}</td></tr>
        </tbody></table></div>
        <h2 id="formula">How ${escapeHtml(nameLower)} is calculated</h2>
        <ol>${ind.formula.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
        <h2 id="chart">${escapeHtml(ind.name)} on a chart</h2>
        <figure class="pattern-figure indicator-figure">${imgTag(ind, false)}<figcaption>${escapeHtml(ind.name)} calculated with the formula above on a sample price series (not real market data), so you can see how it behaves in a range, an advance and a decline.</figcaption></figure>
        ${(() => { const svg = built(ind.slug).svg; return embedBox(`${SITE_ORIGIN}/indicators/img/${ind.slug}.svg`, url, `${ind.name} indicator on a sample price chart`, Number(svg.match(/width="(\d+)"/)[1]), Number(svg.match(/height="(\d+)"/)[1])); })()}
        <h2 id="worked">Worked example</h2>
        <p>The last values from the sample chart above${ex.note ? '. ' + escapeHtml(ex.note) : ''}:</p>
        <div class="table-scroll"><table class="comparison-table"><thead><tr>${ex.head.map((h) => `<th scope="col">${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${ex.rows.map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
        ${extra ? extra.html : ''}<h2 id="read">How to read ${escapeHtml(nameLower)}</h2>
        <ul>${ind.read.map((s) => `<li>${s}</li>`).join('')}</ul>
        <h2 id="watch">What traders watch</h2>
        <ul>${ind.watch.map((s) => `<li>${s}</li>`).join('')}</ul>
        ${analyzerCta(`Have ${ind.name} on your chart?`, `Upload a screenshot with ${ind.name} visible and get an educational explanation of what the chart and the indicator show — and what they cannot tell you.`)}
        <h2 id="limits">Limitations</h2>
        <p>${escapeHtml(ind.limits)}</p>
        <h2 id="settings">Settings</h2>
        <p>${escapeHtml(ind.settingsNote)}</p>
        <h2 id="mistakes">Common mistakes</h2>
        <ul>${ind.mistakes.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
        <h2 id="related">Related indicators and guides</h2>
        <div class="card-grid">${ind.related.map(relatedCard).join('')}</div>
        <p>Indicators work best combined with price structure. Read the <a href="/patterns">candlestick pattern library</a>, the lesson on <a href="/lessons/indicators-in-context">indicators in context</a>, or upload a screenshot to the <a href="/#analyzer">chart analyzer</a> for an educational explanation of what is visible.</p>
        <h2 id="faq">Frequently asked questions</h2>
        ${ind.faq.map((item) => `<h3>${escapeHtml(item.q)}</h3><p>${escapeHtml(item.a)}</p>`).join('')}
        <div class="callout warning"><p>This page is educational and is not investment advice. Indicators are calculated from past prices and volume; they do not predict what happens next, and any trade can lose money.</p></div>
        <nav class="pattern-pager" aria-label="More indicators"><a href="/indicators/${prev.slug}">← ${escapeHtml(prev.name)}</a><a href="/indicators">All indicators</a><a href="/indicators/${next.slug}">${escapeHtml(next.name)} →</a></nav>
      </article>
      <aside class="page-aside">
        <h2>On this page</h2>
        <nav aria-label="On this page">${toc.map(([id, t]) => `<a href="#${id}">${escapeHtml(t)}</a>`).join('')}</nav>
        <a class="aside-cta" href="/indicators">All indicators</a>
      </aside>
    </div>
  </div>`;
  return renderPage({
    path,
    title: `${ind.title} | CandleTutor`,
    description: ind.metaDescription,
    scripts: ['/patterns-tools.min.js?v=20261217b'],
    schema: [
      { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: ind.title, description: ind.metaDescription, inLanguage: 'en', isPartOf: { '@id': `${SITE_ORIGIN}/#website` }, breadcrumb: { '@id': `${url}#breadcrumb` }, primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE_ORIGIN}/indicators/img/${ind.slug}.svg` } },
      breadcrumbSchema(url, crumbs),
      { '@type': 'Article', headline: `${ind.name} explained`, description: ind.metaDescription, mainEntityOfPage: url, image: [`${SITE_ORIGIN}/og-image.png`], datePublished: PUBLISHED, dateModified: extra ? extra.updated : PUBLISHED, author: { '@id': `${SITE_ORIGIN}/#organization` }, publisher: { '@id': `${SITE_ORIGIN}/#organization` }, inLanguage: 'en', about: { '@type': 'Thing', name: ind.fullName } }
    ],
    body
  });
}

function hubPage() {
  const path = '/indicators';
  const url = SITE_ORIGIN + path;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Indicators', path }];
  const groups = [
    ['Momentum', ['rsi', 'macd', 'stochastic-oscillator', 'rsi-divergence']],
    ['Trend', ['moving-averages', 'adx']],
    ['Volatility', ['bollinger-bands', 'atr']],
    ['Volume', ['vwap', 'obv']],
    ['Price levels', ['fibonacci-retracement', 'support-resistance']]
  ];
  const card = (key) => {
    const inner = INDICATOR_BY_SLUG.get(key);
    if (inner) return `<a class="indicator-card" href="/indicators/${inner.slug}">${imgTag(inner, true)}<span>${TYPE_LABEL[inner.type].toUpperCase()}</span><strong>${escapeHtml(inner.name)}</strong><small>${escapeHtml(inner.fullName)} · ${escapeHtml(inner.settings)}</small></a>`;
    const ext = EXTERNAL[key];
    return `<a class="indicator-card indicator-card-text" href="${ext.path}"><div class="indicator-ph" aria-hidden="true">${escapeHtml(ext.name)}<em>Guide →</em></div><span>${TYPE_LABEL[ext.type].toUpperCase()}</span><strong>${escapeHtml(ext.name)}</strong><small>${escapeHtml(ext.blurb)}</small></a>`;
  };
  const body = `<div class="page-wrap">
    ${breadcrumbs(crumbs)}
    <header class="page-hero">
      <p class="page-label">INDICATOR LIBRARY</p>
      <h1>Technical indicators explained</h1>
      <p class="lede">How the most-used trading indicators are calculated, what they actually measure, how to read them and where they mislead — each with a chart computed from the formula on the page.</p>
      <p class="article-meta">${META_LINE}</p>
    </header>
    <div class="prose pattern-hub">
      <p>Every indicator is a calculation on past prices or volume. That makes indicators useful for <em>describing</em> a market — how strong the trend is, how volatile it is, where price sits in its recent range — but none of them predicts the next move. The clearest way to use them is to know which question each one answers.</p>
      ${groups.map(([title, keys]) => `<h2 id="${title.toLowerCase().replace(/\s+/g, '-')}">${title} indicators</h2><div class="indicator-grid">${keys.map(card).join('')}</div>`).join('')}
      ${analyzerCta('Want a second opinion on your chart?', 'Upload a screenshot with your indicators visible. The analyzer describes the structure, the indicator readings it can see and their limits.')}
      <h2 id="choose">Which indicators should you use?</h2>
      <p>Pick indicators that answer different questions rather than several that answer the same one. RSI, MACD and the stochastic are all momentum tools built from closing prices; using all three mostly repeats the same information. A common, simple combination is one trend tool (a moving average or ADX), one momentum tool (RSI or MACD) and one volatility tool (ATR) for stop distance.</p>
      <h2 id="limits">What indicators cannot do</h2>
      <ul>
        <li><strong>They lag.</strong> Every indicator is calculated from data that already happened.</li>
        <li><strong>They depend on settings.</strong> Change the period and the “signal” moves. Tuning settings to fit the past rarely helps in the future.</li>
        <li><strong>They do not replace risk planning.</strong> Decide what proves an idea wrong and how much you can lose first — the <a href="/learn/risk-reward-calculator">risk/reward calculator</a> and the <a href="/learn/position-size-calculator">position size calculator</a> help with that.</li>
      </ul>
      <h2 id="faq">Frequently asked questions</h2>
      <h3>What is the best indicator for day trading?</h3>
      <p>There is no best indicator. Intraday traders often watch VWAP, a short moving average and a momentum oscillator, but each only describes what has already happened.</p>
      <h3>Are leading indicators better than lagging ones?</h3>
      <p>So-called leading indicators such as oscillators react earlier but give more false signals. Lagging ones such as moving averages are slower but steadier. It is a trade-off, not a ranking.</p>
      <h3>How many indicators should I use?</h3>
      <p>Few. Two or three that measure different things are easier to interpret than a chart full of lines that say the same thing.</p>
      <div class="callout warning"><p>This library is educational and is not investment advice. Indicators describe the past; any trade can lose money.</p></div>
    </div>
  </div>`;
  return renderPage({
    path,
    title: 'Technical Indicators Explained: Formulas and Charts | CandleTutor',
    description: 'Technical indicators explained with formulas and charts: MACD, RSI, Bollinger Bands, stochastic, ATR, ADX, VWAP, OBV, Fibonacci and moving averages.',
    ogType: 'website',
    schema: [
      { '@type': 'CollectionPage', '@id': `${url}#webpage`, url, name: 'Technical indicators explained', inLanguage: 'en', isPartOf: { '@id': `${SITE_ORIGIN}/#website` }, breadcrumb: { '@id': `${url}#breadcrumb` } },
      breadcrumbSchema(url, crumbs),
      { '@type': 'ItemList', name: 'Technical indicators', itemListElement: INDICATORS.map((ind, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_ORIGIN}/indicators/${ind.slug}`, name: ind.name })) }
    ],
    body
  });
}

const pageCache = new Map();
const cached = (key, fn) => { if (!pageCache.has(key)) pageCache.set(key, fn()); return pageCache.get(key); };

function registerIndicatorRoutes(app) {
  app.get('/indicators', (_req, res) => { res.set('Cache-Control', 'public, max-age=300'); res.type('html').send(cached('hub', hubPage)); });
  app.get('/indicators/img/:file', (req, res, next) => {
    const match = /^([a-z-]+)\.svg$/.exec(req.params.file);
    if (!match || !INDICATOR_BY_SLUG.has(match[1])) return next();
    res.set({ 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=604800' });
    res.send(built(match[1]).svg);
  });
  app.get('/indicators/:slug', (req, res, next) => {
    const ind = INDICATOR_BY_SLUG.get(req.params.slug);
    if (!ind) return next();
    res.set('Cache-Control', 'public, max-age=300');
    res.type('html').send(cached(ind.slug, () => indicatorPage(ind)));
  });
}

const indicatorPaths = () => ['/indicators', ...INDICATORS.map((i) => `/indicators/${i.slug}`)];
module.exports = { registerIndicatorRoutes, indicatorPaths, INDICATORS };
