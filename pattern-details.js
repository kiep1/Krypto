'use strict';

// Longer, hand-written sections for individual pattern pages, on top of the shared template in
// pattern-pages.js. The HTML here is trusted (written by us), so it is not escaped.
// Slots: afterRules, afterMeaning, afterExample, afterFailure. `toc` lists the extra headings:
// [id, label, id of the existing heading it follows].
// `figures` are extra diagrams served from /patterns/img/<key>-shape.svg (type "shape") or
// /patterns/img/<key>.svg (type "levels").

const STAR = {
  // Same candles as the "in context" diagram of the evening star, with the price levels drawn in.
  open1: 103.6,
  close1: 107.9,
  starHigh: 109.2,
  close3: 104.4,
  advanceLow: 99.8
};
const round = (value, digits = 1) => Number(value.toFixed(digits));
const midpoint = round((STAR.open1 + STAR.close1) / 2, 2);
const body1 = round(STAR.close1 - STAR.open1);
const erased = round(STAR.close1 - STAR.close3);
const erasedPct = Math.round((erased / body1) * 100);
const risk = round(STAR.starHigh - STAR.close3);
const reward = round(STAR.close3 - STAR.advanceLow);
const ratio = round(reward / risk, 2);

const DETAILS = {
  'evening-star': {
    updated: '2026-12-21',
    updatedLabel: 'December 21, 2026',
    toc: [
      ['gap', 'Does it need a gap?', 'identify'],
      ['doji-star', 'Evening doji star', 'meaning'],
      ['worked-example', 'Example with prices', 'example'],
      ['trading', 'Entry, stop and target', 'failure'],
      ['compare', 'Similar patterns', 'trading']
    ],
    figures: {
      'evening-doji-star': {
        type: 'shape',
        name: 'Evening Doji Star',
        ideal: [[100, 105.4, 99.7, 105], [105.9, 107.1, 104.9, 105.95], [105.6, 105.8, 100.4, 100.8]]
      },
      'evening-star-levels': {
        type: 'levels',
        name: 'Evening star with price levels',
        source: 'evening-star',
        levels: [
          { price: STAR.starHigh, label: `Star high ${STAR.starHigh}`, color: 'down' },
          { price: midpoint, label: `Middle of candle 1: ${midpoint}`, color: 'bandLine' },
          { price: STAR.close3, label: `Candle 3 close ${STAR.close3}`, color: 'text' }
        ]
      }
    },
    afterRules: () => `<div class="table-scroll"><table class="comparison-table"><thead><tr><th scope="col">Candle</th><th scope="col">What it shows</th><th scope="col">What to check</th></tr></thead><tbody>
          <tr><th scope="row">1. Large up candle</th><td>Buyers are in control.</td><td>Its body is clearly larger than the bodies just before it.</td></tr>
          <tr><th scope="row">2. The star</th><td>Buying stalls.</td><td>The body is small. It can be green or red; the color does not matter.</td></tr>
          <tr><th scope="row">3. Large down candle</th><td>Sellers take over.</td><td>It closes below the middle of candle 1’s body. The deeper the close, the more of candle 1 has been erased.</td></tr>
        </tbody></table></div>
        <h2 id="gap">Does an evening star need a gap?</h2>
        <p>In the traditional description, the star’s body gaps above candle 1. Stocks can gap between sessions, but crypto trades around the clock and forex trades through the week, so the star usually opens right where candle 1 closed. Many traders therefore drop the gap rule in those markets and keep the other rules.</p>
        <p>This is also why a pattern scanner may miss an evening star that you can see. The default settings of <a href="https://github.com/TA-Lib/ta-lib/blob/main/src/ta_func/ta_CDLEVENINGSTAR.c" rel="noopener" target="_blank">TA-Lib</a>, a widely used open-source library, require the star’s body to gap above the first body, but ask candle 3 to close only 30% of the way into it instead of 50%. If your tool and your eyes disagree, check which definition the tool uses.</p>`,
    afterMeaning: ({ figure }) => `<h2 id="doji-star">Evening doji star</h2>
        ${figure('evening-doji-star', 'The evening doji star: the middle candle opens and closes at almost the same price.')}
        <p>An evening doji star is an evening star whose middle candle is a <a href="/patterns/doji">doji</a>. The other rules stay the same: a clear advance, a large up candle before the doji, and a large down candle after it that closes below the middle of candle 1.</p>
        <p>Some traders treat it as the stronger version, because a doji shows more clearly that neither side won the middle period. It still needs the third candle. Without it, all you have is a doji after an advance.</p>
        <p>There is also a rare variant called the bearish abandoned baby. In that one, the whole doji, wicks included, sits above both neighboring candles with a gap on each side. You will seldom see it in markets that trade almost continuously.</p>`,
    afterExample: ({ figure }) => `<h2 id="worked-example">Evening star example with prices</h2>
        <p>Here are the same candles with their price levels, so you can check the rules with numbers instead of by eye.</p>
        ${figure('evening-star-levels', 'The same illustrative example with the three levels that matter: the star’s high, the middle of candle 1’s body and the close of candle 3.')}
        <ol>
          <li><strong>Find the middle of candle 1.</strong> It opened at ${STAR.open1} and closed at ${STAR.close1}, so the middle of the body is (${STAR.open1} + ${STAR.close1}) ÷ 2 = ${midpoint}.</li>
          <li><strong>Check the close of candle 3.</strong> It closed at ${STAR.close3}, below ${midpoint}, so the rule is met. It erased ${erased} of candle 1’s ${body1} points, or about ${erasedPct}%.</li>
          <li><strong>Mark the level that would prove it wrong.</strong> That is the star’s high, ${STAR.starHigh}.</li>
          <li><strong>Compare risk with room to fall.</strong> From ${STAR.close3} up to ${STAR.starHigh} is ${risk} points. From ${STAR.close3} down to the start of the advance at ${STAR.advanceLow} is ${reward} points, a reward-to-risk ratio of about ${ratio} to 1.</li>
        </ol>
        <p>The last step is the useful one. This is a textbook evening star, yet the possible gain is smaller than the possible loss. A pattern can be valid and still be a poor trade.</p>`,
    afterFailure: () => `<h2 id="trading">Entry, stop and target: how traders plan around it</h2>
        <div class="table-scroll"><table class="comparison-table"><thead><tr><th scope="col">Decision</th><th scope="col">Common choice</th><th scope="col">Trade-off</th></tr></thead><tbody>
          <tr><th scope="row">Early entry</th><td>At the close of candle 3</td><td>Better price, but less evidence that the advance is over.</td></tr>
          <tr><th scope="row">Later entry</th><td>After a close below candle 1’s open</td><td>More evidence, but price is further from the star’s high, so the stop is wider.</td></tr>
          <tr><th scope="row">Stop</th><td>Just above the star’s high</td><td>Three candles can span a wide range. A wider stop means a smaller position for the same risk.</td></tr>
          <tr><th scope="row">Target</th><td>The next <a href="/learn/support-and-resistance">support zone</a> below</td><td>If support is closer than the stop, the trade risks more than it aims to make.</td></tr>
        </tbody></table></div>
        <p>Not everyone uses the pattern to sell short. Someone who already holds a position may use it as a reason to tighten a stop or take part of the profit.</p>
        <p>Volume can add context. Heavier volume on candle 3 than on candle 1 suggests that more traders took part in the selling than in the last push up.</p>
        <h2 id="compare">Evening star vs similar patterns</h2>
        <div class="table-scroll"><table class="comparison-table"><thead><tr><th scope="col">Pattern</th><th scope="col">Candles</th><th scope="col">Appears after</th><th scope="col">How it differs from an evening star</th></tr></thead><tbody>
          <tr><th scope="row"><a href="/patterns/morning-star">Morning star</a></th><td>3</td><td>A decline</td><td>The mirror image: down, star, up. It is read as bullish.</td></tr>
          <tr><th scope="row"><a href="/patterns/shooting-star">Shooting star</a></th><td>1</td><td>An advance</td><td>A single candle with a long upper wick. It has no third candle to show that sellers followed through.</td></tr>
          <tr><th scope="row"><a href="/patterns/bearish-engulfing">Bearish engulfing</a></th><td>2</td><td>An advance</td><td>The down candle covers the whole previous body at once, with no pause in between.</td></tr>
          <tr><th scope="row"><a href="/patterns/dark-cloud-cover">Dark cloud cover</a></th><td>2</td><td>An advance</td><td>It uses the same midpoint rule, but the down candle comes straight after the up candle.</td></tr>
          <tr><th scope="row"><a href="/patterns/three-black-crows">Three black crows</a></th><td>3</td><td>An advance</td><td>Three large down candles in a row, without the up candle and the star.</td></tr>
        </tbody></table></div>`
  }
};

const FIGURES = new Map(Object.values(DETAILS).flatMap((detail) => Object.entries(detail.figures || {})));

module.exports = { DETAILS, FIGURES };
