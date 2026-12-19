'use strict';

// Original research: a backtest of 19 candlestick patterns on daily stock data.
// Results are produced by research/candlestick_pattern_study.py and stored in research/candlestick-study.json.
const { SITE_ORIGIN, OPERATOR_NAME, escapeHtml, breadcrumbSchema, breadcrumbs, renderPage, analyzerCta, embedBox } = require('./site-layout');
const STUDY = require('./research/candlestick-study.json');

const STUDY_PATH = '/research/do-candlestick-patterns-work';
const STUDY_URL = SITE_ORIGIN + STUDY_PATH;
const CHART_PATH = '/research/img/candlestick-pattern-backtest.svg';
const CSV_PATH = '/downloads/candletutor-candlestick-pattern-study.csv';
const PUBLISHED = STUDY.published;
const PUBLISHED_LABEL = new Date(`${PUBLISHED}T12:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const COLORS = { bullish: '#70f0c0', bearish: '#ff718b', neutral: '#a99bff', bg: '#0d1322', grid: '#1c2538', text: '#98a3b9', strong: '#e8edf7' };

const R = STUDY.results;
const BY_SLUG = new Map(R.map((r) => [r.slug, r]));
const N_FMT = new Intl.NumberFormat('en-US');
const n = (value) => N_FMT.format(value);
const pct = (value, digits = 1) => `${(value * 100).toFixed(digits)}%`;
const pp = (value) => { const v = Math.round(value * 10) / 10; return `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)} pts`; };
const pageFor = (slug) => (slug.endsWith('-marubozu') ? '/patterns/marubozu' : `/patterns/${slug}`);
const DIRECTIONAL = R.filter((r) => r.bias !== 'neutral');
const firstYear = STUDY.tickers.reduce((min, t) => (t.from < min ? t.from : min), '9999').slice(0, 4);
const lastDate = STUDY.tickers.reduce((max, t) => (t.to > max ? t.to : max), '0000');
const lastYear = lastDate.slice(0, 4);
const totalSignals = R.reduce((sum, r) => sum + r.n, 0);
const maxAbsEdge = Math.max(...DIRECTIONAL.map((r) => Math.abs(r.h5.edge_pp)));
const within3 = DIRECTIONAL.filter((r) => Math.abs(r.h5.edge_pp) < 3).length;
const maxAbsZ5 = Math.max(...R.map((r) => Math.abs(r.h5.z)));
const allTests = R.flatMap((r) => STUDY.horizons.map((k) => r[`h${k}`]));
const sigTests = allTests.filter((h) => Math.abs(h.z) >= 1.96);
const sigAgainst = sigTests.filter((h) => h.edge_pp < 0).length;
const chanceSig = Math.round(allTests.length * 0.05);
const bearish = R.filter((r) => r.bias === 'bearish');
const bearishHigher = bearish.map((r) => 1 - r.h5.hit);
const bearishHigherMin = Math.min(...bearishHigher);
const bearishHigherMax = Math.max(...bearishHigher);
const tickerList = STUDY.tickers.map((t) => t.ticker).join(', ');

const RULES = {
  'doji': 'Body no more than 10% of the candle’s range.',
  'dragonfly-doji': 'Doji with almost no upper wick and a lower wick of at least 60% of the range, after a decline.',
  'gravestone-doji': 'Doji with almost no lower wick and an upper wick of at least 60% of the range, after a rise.',
  'spinning-top': 'Body 10–30% of the range, with both wicks longer than the body.',
  'bullish-marubozu': 'Green body at least 95% of the range and longer than the 10-day average body.',
  'bearish-marubozu': 'Red body at least 95% of the range and longer than the 10-day average body.',
  'hammer': 'Small body (10–35% of range) near the high, lower wick at least 2× the body, after a decline.',
  'hanging-man': 'Same shape as the hammer, after a rise.',
  'inverted-hammer': 'Small body near the low, upper wick at least 2× the body, after a decline.',
  'shooting-star': 'Same shape as the inverted hammer, after a rise.',
  'bullish-engulfing': 'Red candle, then a larger green body that opens at or below its close and closes at or above its open, after a decline.',
  'bearish-engulfing': 'Green candle, then a larger red body that opens at or above its close and closes at or below its open, after a rise.',
  'bullish-harami': 'Long red candle, then a body no more than half its size inside it, after a decline.',
  'bearish-harami': 'Long green candle, then a body no more than half its size inside it, after a rise.',
  'piercing-line': 'Long red candle, then a green candle that opens below its close and closes above its midpoint, after a decline.',
  'dark-cloud-cover': 'Long green candle, then a red candle that opens above its close and closes below its midpoint, after a rise.',
  'morning-star': 'Long red candle, a small-bodied candle, then a green candle closing above the first body’s midpoint, after a decline.',
  'evening-star': 'Long green candle, a small-bodied candle, then a red candle closing below the first body’s midpoint, after a rise.',
  'three-white-soldiers': 'Three green candles with strong bodies, each opening inside the previous body and closing higher, after a decline.',
  'three-black-crows': 'Three red candles with strong bodies, each opening inside the previous body and closing lower, after a rise.'
};

// Compare the strongest and weakest patterns of the first half of the period with their second-half results.
function splitSentence() {
  const a = STUDY.split.first.edge_pp_5d;
  const b = STUDY.split.second.edge_pp_5d;
  const name = (slug) => BY_SLUG.get(slug).name.toLowerCase();
  const sorted = DIRECTIONAL.map((r) => r.slug).sort((x, y) => a[y] - a[x]);
  const top = sorted.slice(0, 2);
  const bottom = sorted.slice(-2).reverse();
  const flippedTop = top.every((slug) => b[slug] < 0);
  const flippedBottom = bottom.every((slug) => b[slug] > 0);
  const firstYears = `${firstYear}–mid-2013`;
  const secondYears = `mid-2013–${lastYear}`;
  let text = `In ${firstYears}, the ${name(top[0])} (${pp(a[top[0]])}) and ${name(top[1])} (${pp(a[top[1]])}) looked best.`;
  text += flippedTop ? ` In ${secondYears}, both did worse than comparable days (${pp(b[top[0]])} and ${pp(b[top[1]])}).` : ` In ${secondYears}, they scored ${pp(b[top[0]])} and ${pp(b[top[1]])}.`;
  text += flippedBottom ? ` The two weakest, the ${name(bottom[0])} and ${name(bottom[1])}, turned positive.` : '';
  return text;
}

// Patterns tested without a prior-trend requirement are compared with all days.
const NO_CONTEXT = new Set(['doji', 'spinning-top', 'bullish-marubozu', 'bearish-marubozu']);

function expectedWord(r) {
  return r.bias === 'bearish' ? 'lower' : 'higher';
}

// ---------- chart ----------
function chartSvg() {
  const rows = DIRECTIONAL;
  const width = 760;
  const rowH = 26;
  const top = 64;
  const left = 190;
  const right = 40;
  const height = top + rows.length * rowH + 58;
  const span = 16; // percentage points either side of zero
  const x = (v) => left + ((Math.max(-span, Math.min(span, v)) + span) / (2 * span)) * (width - left - right);
  const ticks = [-15, -10, -5, 0, 5, 10, 15];
  const grid = ticks.map((t) => `<line x1="${x(t).toFixed(1)}" y1="${top - 8}" x2="${x(t).toFixed(1)}" y2="${top + rows.length * rowH}" stroke="${t === 0 ? COLORS.text : COLORS.grid}" stroke-width="${t === 0 ? 1.5 : 1}"${t === 0 ? '' : ' stroke-dasharray="3 4"'}/><text x="${x(t).toFixed(1)}" y="${top + rows.length * rowH + 20}" fill="${COLORS.text}" font-size="12" text-anchor="middle" font-family="Arial, sans-serif">${t > 0 ? '+' : ''}${t}</text>`).join('');
  const marks = rows.map((r, i) => {
    const y = top + i * rowH + rowH / 2;
    const exp = r.h5.expected_same_context;
    const lo = (r.h5.hit_lo - exp) * 100;
    const hi = (r.h5.hit_hi - exp) * 100;
    const color = COLORS[r.bias];
    return `<text x="${left - 12}" y="${y + 4}" fill="${COLORS.strong}" font-size="13" text-anchor="end" font-family="Arial, sans-serif">${escapeHtml(r.name)}</text><line x1="${x(lo).toFixed(1)}" y1="${y}" x2="${x(hi).toFixed(1)}" y2="${y}" stroke="${color}" stroke-width="2" stroke-opacity="0.55"/><circle cx="${x(r.h5.edge_pp).toFixed(1)}" cy="${y}" r="5" fill="${color}"/>`;
  }).join('');
  const label = 'Candlestick pattern backtest: success rate after 5 sessions minus matched baseline, with 95% intervals';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeHtml(label)}"><title>${escapeHtml(label)}</title><rect width="${width}" height="${height}" rx="18" fill="${COLORS.bg}"/><text x="24" y="30" fill="${COLORS.strong}" font-size="16" font-weight="700" font-family="Arial, sans-serif">Did the pattern beat comparable days? (5 sessions later)</text><text x="24" y="50" fill="${COLORS.text}" font-size="12" font-family="Arial, sans-serif">Difference in success rate vs. the same stocks in the same trend, in percentage points. Lines: 95% interval.</text><circle cx="${width - 150}" cy="25" r="5" fill="${COLORS.bullish}"/><text x="${width - 140}" y="29" fill="${COLORS.text}" font-size="12" font-family="Arial, sans-serif">bullish</text><circle cx="${width - 82}" cy="25" r="5" fill="${COLORS.bearish}"/><text x="${width - 72}" y="29" fill="${COLORS.text}" font-size="12" font-family="Arial, sans-serif">bearish</text>${grid}${marks}<text x="${x(0).toFixed(1)}" y="${height - 14}" fill="${COLORS.text}" font-size="12" text-anchor="middle" font-family="Arial, sans-serif">${n(STUDY.total_bars)} daily candles, ${STUDY.tickers.length} US stocks, ${firstYear}–${lastYear} · candletutor.com</text></svg>`;
}
const CHART_SVG = chartSvg();
const CHART_W = Number(CHART_SVG.match(/width="(\d+)"/)[1]);
const CHART_H = Number(CHART_SVG.match(/height="(\d+)"/)[1]);

// ---------- CSV ----------
function csv() {
  const head = ['pattern', 'usual_reading', 'signals', 'success_rate_5d', 'baseline_same_trend_5d', 'difference_pts_5d', 'z_5d', 'success_rate_10d', 'baseline_same_trend_10d', 'confirmed_signals', 'confirmed_success_rate_5d', 'confirmed_control_5d'];
  const rows = R.map((r) => [r.name, r.bias, r.n, r.h5.hit, r.h5.expected_same_context, r.h5.edge_pp, r.h5.z, r.h10.hit, r.h10.expected_same_context, r.confirmed_h5 ? r.confirmed_h5.n : '', r.confirmed_h5 ? r.confirmed_h5.hit : '', r.confirmed_h5 ? r.confirmed_h5.expected_control : '']);
  const note = `# CandleTutor candlestick pattern study (${PUBLISHED}). ${n(STUDY.total_bars)} daily candles of ${STUDY.tickers.length} US stocks, ${firstYear}-${lastDate}. Success = close higher (bullish and neutral patterns) or lower (bearish patterns) N sessions after the pattern. License: CC BY 4.0, credit "CandleTutor" with a link to ${STUDY_URL}`;
  return [note, head.join(','), ...rows.map((row) => row.join(','))].join('\n') + '\n';
}
const CSV = csv();

// ---------- per-pattern box (used on pattern pages) ----------
function studyLine(r) {
  const word = expectedWord(r);
  const base = r.h5.expected_same_context;
  const comparable = NO_CONTEXT.has(r.slug) ? 'Across all days of the same stocks' : `On comparable days without the pattern (same stocks, same ${r.bias === 'bullish' ? 'downtrend' : 'uptrend'} context)`;
  let text = `<strong>${escapeHtml(r.name)}:</strong> in ${n(r.n)} cases, price closed ${word} five sessions later ${pct(r.h5.hit)} of the time. ${comparable} it was ${pct(base)}.`;
  if (r.confirmed_h5) text += ` When the next session confirmed it, the figure was ${pct(r.confirmed_h5.hit)} versus ${pct(r.confirmed_h5.expected_control)} for similar confirmation days without the pattern.`;
  if (Math.abs(r.h10.z) >= 1.96) text += ` After ten sessions the gap was ${pp(r.h10.edge_pp)} (${pct(r.h10.hit)} vs ${pct(r.h10.expected_same_context)}), one of the few results in the study to pass the usual significance line — with ${allTests.length} comparisons, a few are expected by chance.`;
  if (r.bias === 'neutral') text += ` The average five-session move was ${r.h5.abs_move.toFixed(2)}%, versus ${r.h5.abs_move_baseline.toFixed(2)}% on all days, so it did not reliably come before bigger moves either.`;
  return `<p>${text}</p>`;
}

function patternStudyBox(pageSlug) {
  const rows = pageSlug === 'marubozu' ? [BY_SLUG.get('bullish-marubozu'), BY_SLUG.get('bearish-marubozu')] : [BY_SLUG.get(pageSlug)];
  if (!rows[0]) return '';
  const weak = rows.every((r) => Math.abs(r.h5.z) < 1.96);
  return `<h2 id="backtest">What our backtest found</h2>
  <div class="callout study-box">
    <p class="eyebrow">CANDLETUTOR RESEARCH · ${n(STUDY.total_bars)} DAILY CANDLES</p>
    ${rows.map(studyLine).join('')}
    <p>${weak ? `The five-session difference${rows.length > 1 ? 's are' : ' is'} within the range you would expect from chance alone.` : 'The five-session difference is larger than chance alone would usually produce, but it was not stable over time.'} On its own, the pattern was not a reliable signal in this data — which is why location, confirmation and a written risk plan matter more than the name. <a href="${STUDY_PATH}">See the full study, rules and limitations</a>.</p>
  </div>`;
}

// ---------- study page ----------
function resultsTable() {
  const rows = R.map((r) => `<tr><th scope="row"><a href="${pageFor(r.slug)}">${escapeHtml(r.name)}</a><br><small>${escapeHtml(r.bias)}</small></th><td>${n(r.n)}</td><td>${pct(r.h5.hit)}</td><td>${pct(r.h5.expected_same_context)}</td><td>${pp(r.h5.edge_pp)}</td><td>${pp(r.h10.edge_pp)}</td></tr>`).join('');
  return `<div class="table-scroll"><table class="comparison-table study-table"><thead><tr><th scope="col">Pattern</th><th scope="col">Signals</th><th scope="col">Success, 5 sessions</th><th scope="col">Comparable days</th><th scope="col">Difference</th><th scope="col">Difference, 10 sessions</th></tr></thead><tbody>${rows}</tbody></table></div><p class="table-note">Success = price closed in the expected direction (higher for bullish and neutral patterns, lower for bearish ones) after the stated number of sessions. The CSV below has every figure, including 10-session success rates.</p>`;
}

function confirmedTable() {
  const rows = R.filter((r) => r.confirmed_h5).map((r) => `<tr><th scope="row"><a href="${pageFor(r.slug)}">${escapeHtml(r.name)}</a></th><td>${n(r.confirmed_h5.n)}</td><td>${pct(r.confirmed_h5.hit)}</td><td>${pct(r.confirmed_h5.expected_control)}</td><td>${pp(r.confirmed_h5.edge_pp)}</td></tr>`).join('');
  return `<div class="table-scroll"><table class="comparison-table study-table"><thead><tr><th scope="col">Pattern</th><th scope="col">Confirmed signals</th><th scope="col">Success after 5 sessions</th><th scope="col">Confirmation days without the pattern</th><th scope="col">Difference</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function rulesTable() {
  return `<div class="table-scroll"><table class="comparison-table study-table"><thead><tr><th scope="col">Pattern</th><th scope="col">Rule used in the test</th></tr></thead><tbody>${R.map((r) => `<tr><th scope="row">${escapeHtml(r.name)}</th><td>${escapeHtml(RULES[r.slug])}</td></tr>`).join('')}</tbody></table></div>`;
}

function studyPage() {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Candlestick patterns', path: '/patterns' }, { name: 'Do candlestick patterns work?', path: STUDY_PATH }];
  const best = [...DIRECTIONAL].sort((a, b) => b.h5.edge_pp - a.h5.edge_pp)[0];
  const worst = [...DIRECTIONAL].sort((a, b) => a.h5.edge_pp - b.h5.edge_pp)[0];
  const engulf = BY_SLUG.get('bearish-engulfing');
  const hammer = BY_SLUG.get('hammer');
  const description = `We tested ${R.length - 1} candlestick patterns on ${n(STUDY.total_bars)} daily candles of ${STUDY.tickers.length} US stocks (${firstYear}–${lastYear}). None beat comparable days reliably. Results, rules and data.`;
  const faq = [
    ['Do candlestick patterns work?', `In this test, not on their own. Across ${n(totalSignals)} signals on ${n(STUDY.total_bars)} daily candles, no pattern was followed by the expected move reliably more often than comparable days without it. The largest difference after five sessions was ${maxAbsEdge.toFixed(1)} percentage points, within the range chance alone produces.`],
    ['What is the most reliable candlestick pattern?', `None stood out in our data. The ${best.name.toLowerCase()} had the largest positive difference after five sessions (${pp(best.h5.edge_pp)}, from only ${n(best.n)} signals) and the ${worst.name.toLowerCase()} the largest negative one (${pp(worst.h5.edge_pp)}), both within normal noise.${STUDY.split.second.edge_pp_5d[best.slug] < 0 ? ` The ${best.name.toLowerCase()}’s advantage also disappeared in the second half of the period (${pp(STUDY.split.second.edge_pp_5d[best.slug])}).` : ''}`],
    ['Does waiting for confirmation help?', 'Not reliably. When the next session closed beyond the pattern’s high or low, results were close to other days in the same trend that made the same kind of close without a pattern, so the pattern added little on top of that.'],
    ['Were crypto and forex tested?', 'No. This study covers daily bars of US-listed stocks only. Results could differ on other markets, timeframes and pattern definitions.'],
    ['Can I use this data?', `Yes. The summary table is free to use under CC BY 4.0 with a credit link to this page. Download the CSV below.`]
  ];
  const body = `<div class="page-wrap">
    ${breadcrumbs(crumbs)}
    <header class="page-hero">
      <p class="page-label">CANDLETUTOR RESEARCH · BACKTEST</p>
      <h1>Do candlestick patterns work? We tested ${R.length - 1} of them on ${n(STUDY.total_bars)} daily candles</h1>
      <p class="lede">We ran ${R.length - 1} textbook candlestick patterns over ${n(STUDY.total_bars)} daily candles of ${STUDY.tickers.length} large US stocks from ${firstYear} to ${lastYear}, then compared what happened next with comparable days that had no pattern. On their own, none of them was a reliable signal.</p>
      <p class="article-meta">Published ${PUBLISHED_LABEL} by ${escapeHtml(OPERATOR_NAME)} · Code and data source linked below · Educational research, not investment advice</p>
    </header>
    <div class="page-layout">
      <article class="prose">
        <h2 id="findings">Key findings</h2>
        <ul>
          <li><strong>No pattern beat comparable days reliably.</strong> After five sessions, ${within3} of ${DIRECTIONAL.length} bullish and bearish patterns were within 3 percentage points of the matched baseline, and the largest gap was ${maxAbsEdge.toFixed(1)} points. No five-session result was statistically significant (largest |z| = ${maxAbsZ5.toFixed(2)}). Across all ${allTests.length} pattern-and-horizon combinations, ${sigTests.length} crossed the usual |z| ≥ 1.96 line — close to the ${chanceSig} expected by chance from that many tests — and ${sigAgainst} of those ${sigTests.length} went <em>against</em> the pattern.</li>
          <li><strong>Bearish patterns were followed by rises about half the time.</strong> Between ${pct(bearishHigherMin, 0)} and ${pct(bearishHigherMax, 0)} of bearish signals saw a higher close five sessions later. After a bearish engulfing, the stocks were higher ${pct(1 - engulf.h5.hit)} of the time — because these stocks rose on most weeks anyway.</li>
          <li><strong>The famous ones did not stand out.</strong> The hammer was followed by a higher close after five sessions ${pct(hammer.h5.hit)} of the time, virtually the same as comparable days (${pct(hammer.h5.expected_same_context)}).</li>
          <li><strong>Confirmation did not change the picture.</strong> Waiting for the next close beyond the pattern did not reliably beat similar breakout days without the pattern; the few larger differences came from small samples.</li>
          <li><strong>The best results did not last.</strong> ${splitSentence()}</li>
        </ul>
        <figure class="pattern-figure"><img src="${CHART_PATH}" width="${CHART_W}" height="${CHART_H}" alt="Chart: success rate of ${DIRECTIONAL.length} candlestick patterns minus comparable days, all close to zero"><figcaption>Each dot is the difference between how often the pattern was followed by the expected move and how often comparable days were. Dots near zero mean “no better than an ordinary day in the same trend”.</figcaption></figure>
        ${embedBox(SITE_ORIGIN + CHART_PATH, STUDY_URL, 'Candlestick pattern backtest results chart', CHART_W, CHART_H)}
        <h2 id="results">Results for every pattern</h2>
        <p>“Comparable days” are days of the same stocks in the same trend context — for example, every day that followed a decline, for a bullish reversal pattern — or all days for patterns without a trend rule (doji, spinning top, marubozu). That matters: these stocks rose in most five-day windows, so a bullish pattern looks good and a bearish one looks bad even if the pattern itself adds nothing.</p>
        ${resultsTable()}
        <h2 id="confirmation">With confirmation from the next candle</h2>
        <p>Many traders wait for the next candle to close above the pattern’s high (bullish) or below its low (bearish). We measured from that confirmation close and compared it with every other day in the same trend context that made the same kind of close.</p>
        ${confirmedTable()}
        ${analyzerCta('Want a second opinion on a pattern you see?', 'Upload a chart screenshot. The analyzer describes the trend, nearby levels and visible patterns, and what would confirm or contradict the idea — not a buy or sell signal.')}
        <h2 id="why">Why bearish patterns “fail” so often here</h2>
        <p>The ${STUDY.tickers.length} stocks in this sample rose substantially over the period, so in any given week the odds favored a higher close. A bearish pattern had to fight that drift, and a bullish one rode it. That is why we compare each pattern with days in the same trend instead of with 50%. Measured that way, bullish and bearish patterns both look ordinary.</p>
        <h2 id="method">Method</h2>
        <p><strong>Data.</strong> Daily open, high, low and close for ${tickerList} from <a href="${escapeHtml(STUDY.data_source.url)}" rel="nofollow noopener">${escapeHtml(STUDY.data_source.name)}</a>, from ${firstYear} (or listing) to ${lastDate}. Earlier years were excluded because the opening prices in this source are often equal to the previous close in older years, which distorts candle shapes.</p>
        <p><strong>Trend context.</strong> ${escapeHtml(STUDY.trend_rule)} Reversal patterns were only counted in the matching context.</p>
        <p><strong>Measurement.</strong> From the close of the last pattern candle to the close 1, 5 and 10 sessions later. Success means a higher close for bullish and neutral patterns, a lower close for bearish ones. The baseline for each signal is the success rate of the same stock on all days in the same trend context, averaged over the signals.</p>
        <p><strong>Statistics.</strong> The z-score compares each success rate with its baseline under a binomial model. Signals can overlap in time, so the true uncertainty is somewhat larger than shown, and with this many comparisons a few moderate z-scores are expected by chance alone.</p>
        <h3>Pattern rules used</h3>
        ${rulesTable()}
        <h2 id="limitations">Limitations</h2>
        <ul>
          <li>Only ${STUDY.tickers.length} stocks, mostly large technology companies that still exist and grew strongly. That survivorship bias is why we use a matched baseline instead of 50%.</li>
          <li>Daily bars only. Patterns on other timeframes, in crypto, forex or futures were not tested.</li>
          <li>One reasonable definition per pattern. Stricter or looser rules, volume filters, or requiring the pattern at support or resistance could change the results.</li>
          <li>No trading costs, stops or targets were simulated; this measures direction after a fixed number of sessions, not the profit of a strategy.</li>
          <li>Past behavior does not guarantee future behavior.</li>
        </ul>
        <h2 id="takeaway">What this means if you use candlestick patterns</h2>
        <p>A pattern is a compact description of how one or a few periods ended, not a forecast. Use it as a prompt to ask better questions: where did it form, what came before, what would prove the idea wrong, and how much would that cost? Learn the shapes in the <a href="/patterns">candlestick pattern library</a>, add context with <a href="/learn/support-and-resistance">support and resistance</a>, plan the downside with the <a href="/learn/risk-reward-calculator">risk/reward calculator</a>, and record your own results in the free <a href="/learn/trading-journal-template">trading journal template</a> — your own records are the only backtest of how <em>you</em> use patterns.</p>
        <h2 id="data">Download the data and cite this study</h2>
        <p><a class="button secondary" href="${CSV_PATH}" download>Download the results (CSV)</a></p>
        <p>The summary results are free to use under <a href="https://creativecommons.org/licenses/by/4.0/" rel="license noopener">CC BY 4.0</a>. Please credit CandleTutor with a link to this page. The analysis code is <a href="https://github.com/kiep1/Krypto/blob/main/research/candlestick_pattern_study.py" rel="noopener">published on GitHub</a>.</p>
        <div class="callout"><p><strong>Suggested citation:</strong> CandleTutor (${PUBLISHED.slice(0, 4)}). <em>Do candlestick patterns work? A backtest of ${R.length - 1} patterns on ${n(STUDY.total_bars)} daily candles.</em> ${STUDY_URL}</p></div>
        <h2 id="faq">Frequently asked questions</h2>
        ${faq.map(([q, a]) => `<h3>${escapeHtml(q)}</h3><p>${escapeHtml(a)}</p>`).join('')}
        <div class="callout warning"><p>This research is educational and is not investment advice. It describes how patterns behaved in historical data under the stated rules; it does not predict future prices, and any trade can lose money.</p></div>
      </article>
      <aside class="page-aside">
        <h2>On this page</h2>
        <nav aria-label="On this page"><a href="#findings">Key findings</a><a href="#results">Results by pattern</a><a href="#confirmation">With confirmation</a><a href="#why">Why bearish patterns fail</a><a href="#method">Method</a><a href="#limitations">Limitations</a><a href="#data">Data and citation</a><a href="#faq">FAQ</a></nav>
        <a class="aside-cta" href="/patterns/quiz">Take the pattern quiz</a>
      </aside>
    </div>
  </div>`;
  return renderPage({
    path: STUDY_PATH,
    title: `Do Candlestick Patterns Work? We Tested ${R.length - 1} Patterns | CandleTutor`,
    description,
    body,
    ogImage: SITE_ORIGIN + CHART_PATH.replace('.svg', '.png'),
    scripts: ['/patterns-tools.min.js?v=20261217b'],
    schema: [
      { '@type': 'WebPage', '@id': `${STUDY_URL}#webpage`, url: STUDY_URL, name: `Do candlestick patterns work? We tested ${R.length - 1} patterns`, description, inLanguage: 'en', isPartOf: { '@id': `${SITE_ORIGIN}/#website` }, breadcrumb: { '@id': `${STUDY_URL}#breadcrumb` }, primaryImageOfPage: { '@type': 'ImageObject', url: SITE_ORIGIN + CHART_PATH } },
      breadcrumbSchema(STUDY_URL, crumbs),
      { '@type': 'Article', '@id': `${STUDY_URL}#article`, headline: `Do candlestick patterns work? We tested ${R.length - 1} of them on ${n(STUDY.total_bars)} daily candles`, description, mainEntityOfPage: STUDY_URL, image: [SITE_ORIGIN + CHART_PATH], datePublished: PUBLISHED, dateModified: PUBLISHED, author: { '@type': 'Person', name: OPERATOR_NAME, url: `${SITE_ORIGIN}/about` }, publisher: { '@id': `${SITE_ORIGIN}/#organization` }, inLanguage: 'en', about: { '@type': 'Thing', name: 'Candlestick pattern' } },
      { '@type': 'Dataset', '@id': `${STUDY_URL}#dataset`, name: 'CandleTutor candlestick pattern backtest results', description: `Success rates of ${R.length - 1} candlestick patterns 1, 5 and 10 sessions after the signal, compared with matched baselines, on ${n(STUDY.total_bars)} daily candles of ${STUDY.tickers.length} US stocks (${firstYear}–${lastYear}).`, url: STUDY_URL, license: 'https://creativecommons.org/licenses/by/4.0/', isAccessibleForFree: true, creator: { '@id': `${SITE_ORIGIN}/#organization` }, temporalCoverage: `${firstYear}-01-01/${lastDate}`, keywords: ['candlestick patterns', 'backtest', 'technical analysis', 'stock market'], distribution: [{ '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: SITE_ORIGIN + CSV_PATH }] }
    ]
  });
}

// PNG preview for social cards is optional; serve it only if it exists.
const fs = require('node:fs');
const path = require('node:path');
const CHART_PNG_FILE = path.join(__dirname, 'research', 'candlestick-pattern-backtest.png');

function registerResearchRoutes(app) {
  const html = studyPage();
  app.get(STUDY_PATH, (_req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    res.type('html').send(html);
  });
  app.get(`${STUDY_PATH}/`, (_req, res) => res.redirect(301, STUDY_PATH));
  app.get('/research', (_req, res) => res.redirect(302, STUDY_PATH));
  app.get(CHART_PATH, (_req, res) => {
    res.set({ 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=86400', 'Access-Control-Allow-Origin': '*' });
    res.send(CHART_SVG);
  });
  app.get(CHART_PATH.replace('.svg', '.png'), (_req, res, next) => {
    if (!fs.existsSync(CHART_PNG_FILE)) return next();
    res.set({ 'Cache-Control': 'public, max-age=86400', 'Access-Control-Allow-Origin': '*' });
    res.sendFile(CHART_PNG_FILE);
  });
  app.get(CSV_PATH, (_req, res) => {
    res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="candletutor-candlestick-pattern-study.csv"', 'Cache-Control': 'public, max-age=86400' });
    res.send(CSV);
  });
}

const researchPaths = [STUDY_PATH];

module.exports = { registerResearchRoutes, patternStudyBox, researchPaths, STUDY_PATH, CHART_PATH, chartSvg: () => CHART_SVG };
