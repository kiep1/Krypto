'use strict';
// Extra, page-specific sections for indicator pages: calculators, step-by-step sums and comparisons.
const calc = require('./indicators-calc');

const CLOSES = [100.2, 101.1, 100.6, 101.9, 102.4, 101.7, 102.8, 103.5, 102.9, 103.8, 104.1, 103.2, 102.6, 103.4, 104.6, 105.2, 104.4, 105.0, 106.1, 107.3];
const BARS = [[50.4, 49.8, 50.2, 1200], [50.9, 50.1, 50.8, 1800], [51.2, 50.6, 50.7, 900], [50.8, 50.0, 50.1, 4500], [50.5, 49.9, 50.4, 1100]];
const n = (v, d = 2) => v.toFixed(d);

function bollingerExtra() {
  const mean = CLOSES.reduce((a, b) => a + b, 0) / 20;
  const squares = CLOSES.reduce((a, b) => a + (b - mean) ** 2, 0);
  const sd = Math.sqrt(squares / 20);
  const up = mean + 2 * sd;
  const low = mean - 2 * sd;
  const last = CLOSES[19];
  return `<h2 id="calculator">Bollinger Bands calculator</h2>
        <p>Paste closing prices, oldest first. The calculator uses the last values for the period you choose. Nothing is sent anywhere: it runs in your browser.</p>
        <div class="rr-tool calc-tool">
          <form id="bb-form" class="rr-form" novalidate>
            <label class="calc-wide">Closing prices<textarea id="bb-closes" rows="5" inputmode="decimal">${CLOSES.join(', ')}</textarea></label>
            <label>Period<input id="bb-period" inputmode="numeric" value="20"></label>
            <label>Standard deviations<input id="bb-mult" inputmode="decimal" value="2"></label>
          </form>
          <div class="rr-result" id="bb-result" aria-live="polite"><p>Middle band ${n(mean)}, upper band ${n(up)}, lower band ${n(low)}.</p></div>
        </div>
        <h3>The same calculation by hand</h3>
        <p>These are the 20 closes already in the calculator. They are invented, so you can check every step.</p>
        <ol>
          <li>Add the 20 closes and divide by 20: ${n(CLOSES.reduce((a, b) => a + b, 0), 1)} ÷ 20 = <strong>${n(mean)}</strong>. This is the middle band.</li>
          <li>Subtract ${n(mean)} from each close, square the results and add them: <strong>${n(squares)}</strong>.</li>
          <li>Divide by 20 and take the square root: √(${n(squares)} ÷ 20) = <strong>${n(sd)}</strong>. This is one standard deviation.</li>
          <li>Add and subtract two of them: upper band <strong>${n(up)}</strong>, lower band <strong>${n(low)}</strong>.</li>
        </ol>
        <p>The last close is ${n(last)}, so %B = (${n(last)} − ${n(low)}) ÷ (${n(up)} − ${n(low)}) = <strong>${n((last - low) / (up - low))}</strong>. A %B of 1 means the close is exactly on the upper band, 0 means the lower band, and 0.5 the middle. If your platform shows slightly different bands, it may divide by 19 (sample standard deviation) instead of 20.</p>
        <h2 id="inside">How often does price stay inside the bands?</h2>
        <p>You will often read that 95% of closes fall inside two standard deviations. That figure comes from the normal distribution and does not carry over to a moving 20-bar window. We checked it on one million bars of a computer-generated random walk, where by design nothing can be predicted:</p>
        <div class="table-scroll"><table class="comparison-table"><thead><tr><th scope="col">Band width</th><th scope="col">Closes inside the bands</th><th scope="col">Closes outside</th></tr></thead><tbody><tr><td>1.5 deviations</td><td>68.9%</td><td>about 1 in 3</td></tr><tr><td>2 deviations (default)</td><td>88.2%</td><td>about 1 in 8</td></tr><tr><td>2.5 deviations</td><td>97.4%</td><td>about 1 in 38</td></tr><tr><td>3 deviations</td><td>99.7%</td><td>about 1 in 330</td></tr></tbody></table></div>
        <p>So with the default settings, roughly one close in eight lands outside the bands even when price moves are pure chance. A close outside a band is common and is not, by itself, evidence that a reversal is near. Real markets differ from a random walk, so treat the table as a reference point and not as a statistic for any particular asset.</p>
        `;
}

function vwapExtra() {
  let pv = 0;
  let vol = 0;
  const rows = BARS.map(([h, l, c, v], i) => {
    const tp = (h + l + c) / 3;
    pv += tp * v;
    vol += v;
    return `<tr><td>${i + 1}</td><td>${n(h)}</td><td>${n(l)}</td><td>${n(c)}</td><td>${v}</td><td>${n(tp, 3)}</td><td>${n(pv, 0)}</td><td>${vol}</td><td><strong>${n(pv / vol, 3)}</strong></td></tr>`;
  }).join('');
  const simple = BARS.reduce((a, b) => a + (b[0] + b[1] + b[2]) / 3, 0) / BARS.length;
  const i = calc.intradaySeries();
  const v = calc.vwap(i);
  const end = i.length - 1;
  const avg = i.reduce((a, b) => a + b.close, 0) / i.length;
  return `<h2 id="calculator">VWAP calculator</h2>
        <p>Enter one bar per line as <strong>high, low, close, volume</strong>, starting with the first bar of the session. It runs in your browser and sends nothing.</p>
        <div class="rr-tool calc-tool">
          <form id="vwap-form" class="rr-form" novalidate>
            <label class="calc-wide">Bars: high, low, close, volume<textarea id="vwap-bars" rows="7">${BARS.map((b) => b.join(', ')).join('\n')}</textarea></label>
          </form>
          <div class="rr-result" id="vwap-result" aria-live="polite"><p>VWAP after ${BARS.length} bars: ${n(pv / vol, 3)}.</p></div>
        </div>
        <h3>The same calculation bar by bar</h3>
        <p>The five bars in the calculator are invented. Each row adds to the running totals, and VWAP is the running price × volume divided by the running volume.</p>
        <div class="table-scroll"><table class="comparison-table"><thead><tr>${['Bar', 'High', 'Low', 'Close', 'Volume', 'Typical price', 'Running price × volume', 'Running volume', 'VWAP'].map((t) => `<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
        <p>The plain average of the five typical prices is ${n(simple, 3)}. VWAP ends lower, at ${n(pv / vol, 3)}, because the busiest bar, number 4, traded at lower prices and counts for more.</p>
        <h2 id="slow">Why VWAP moves less as the day goes on</h2>
        <p>VWAP never drops old bars, so each new bar is a smaller share of the total. Suppose every bar has the same volume and a new one trades 1% above the current VWAP. As the 5th bar of the session it lifts VWAP by 0.20%. As the 70th bar it lifts it by about 0.014%. Late in the day a flat VWAP mostly shows how much volume is already behind it, not that buyers and sellers are balanced.</p>
        <h2 id="versus">VWAP, TWAP and moving average compared</h2>
        <div class="table-scroll"><table class="comparison-table"><thead><tr><th scope="col">Measure</th><th scope="col">What counts more</th><th scope="col">Window</th><th scope="col">End of our sample session</th></tr></thead><tbody><tr><td>VWAP</td><td>Bars with more volume</td><td>Whole session so far</td><td>${n(v[end], 3)}</td></tr><tr><td>Time-weighted average (TWAP)</td><td>Every bar equally</td><td>Whole session so far</td><td>${n(avg, 3)}</td></tr><tr><td>20-bar moving average</td><td>Every bar equally</td><td>Last 20 bars only</td><td>${n(calc.sma(i.map((b) => b.close), 20)[end], 3)}</td></tr></tbody></table></div>
        <p>The last column uses the sample session charted above, which closed at ${n(i[end].close, 3)}. TWAP here is the average of the closes.</p>
        <h2 id="sessions">When does VWAP reset?</h2>
        <ul><li><strong>US stocks:</strong> usually at the 9:30 a.m. New York open. If your chart includes pre-market bars, the platform may start earlier and show a different line.</li><li><strong>Crypto:</strong> there is no closing bell. Many charts restart at 00:00 UTC, but this is a setting, not a rule.</li><li><strong>Spot forex:</strong> there is no central volume. Platforms use their own feed or count price changes (tick volume), so two brokers can show different VWAPs.</li></ul>
        <p>If your VWAP does not match someone else’s, compare the session start and the volume source first.</p>
        `;
}

const EXTRAS = {
  'bollinger-bands': { html: bollingerExtra(), toc: [['calculator', 'Calculator'], ['inside', 'How often price stays inside']], updated: '2026-12-17' },
  vwap: { html: vwapExtra(), toc: [['calculator', 'Calculator'], ['slow', 'Why it slows down'], ['versus', 'VWAP vs TWAP vs MA'], ['sessions', 'When it resets']], updated: '2026-12-17' }
};
module.exports = { EXTRAS };
