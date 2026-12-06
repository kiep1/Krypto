'use strict';

// Chart pattern library. Diagrams are drawn from `points` ([x, y], 0-100, y up = higher price).
// `lines`: [[x1, y1, x2, y2, label]] trendlines/necklines. `labels`: [[x, y, text]].
// `breakout`: [x, y] where the pattern is confirmed. `target`: [y, label] measured-move level.

const mirror = (pts) => pts.map(([x, y]) => [x, 100 - y]);
const RENAME = { 'Flat resistance': 'Flat support', 'Rising support': 'Falling resistance', 'Flag top': 'Flag bottom', 'Flag bottom': 'Flag top', 'Upper line': 'Lower line', 'Lower line': 'Upper line', 'Support (neckline)': 'Resistance (neckline)' };
const FLIP = { above: 'below', below: 'above', end: 'end', aboveLeft: 'belowLeft', belowLeft: 'aboveLeft' };
const mirrorLines = (lines) => lines.map(([a, b, c, d, label, pos = 'above']) => [a, 100 - b, c, 100 - d, RENAME[label] || label, FLIP[pos]]);
const mirrorLabels = (labels) => labels.map(([x, y, text]) => [x, 100 - y, text]);

const HS_POINTS = [[0, 30], [8, 42], [14, 38], [22, 62], [30, 48], [40, 82], [50, 49], [58, 64], [66, 47], [72, 36], [82, 24], [92, 20]];
const HS_LINES = [[24, 48, 72, 49.5, 'Neckline', 'below']];
const HS_LABELS = [[22, 68, 'Left shoulder'], [40, 88, 'Head'], [58, 70, 'Right shoulder']];

const DT_POINTS = [[0, 32], [10, 52], [20, 70], [30, 52], [40, 71], [50, 51], [56, 42], [66, 33], [78, 28], [90, 30]];
const DT_LINES = [[24, 52, 60, 52, 'Support (neckline)', 'below']];
const DT_LABELS = [[20, 76, 'Top 1'], [40, 77, 'Top 2']];

const AT_POINTS = [[0, 38], [10, 70], [20, 46], [30, 70], [40, 55], [50, 70], [58, 62], [66, 70], [74, 80], [86, 88]];
const AT_LINES = [[4, 70, 68, 70, 'Flat resistance'], [0, 38, 60, 64, 'Rising support', 'below']];

const BF_POINTS = [[0, 22], [8, 40], [16, 60], [22, 72], [27, 66], [31, 69], [36, 62], [40, 65], [46, 59], [52, 74], [60, 86], [70, 94]];
const BF_LINES = [[22, 72, 44, 64, 'Flag top'], [27, 66, 48, 57, 'Flag bottom', 'end']];
const BF_LABELS = [[10, 56, 'Flagpole']];

const RW_POINTS = [[0, 20], [10, 46], [18, 36], [28, 58], [36, 50], [46, 66], [52, 60], [58, 70], [64, 64], [72, 46], [82, 34], [92, 30]];
const RW_LINES = [[10, 46, 60, 71, 'Upper line', 'aboveLeft'], [0, 20, 66, 64, 'Lower line', 'below']];

const CHART_PATTERNS = [
  {
    slug: 'head-and-shoulders',
    name: 'Head and Shoulders',
    type: 'reversal',
    bias: 'bearish',
    title: 'Head and Shoulders Pattern: How to Read It, Neckline and Target',
    metaDescription: 'How the head and shoulders chart pattern forms, how to draw the neckline, what confirms it, how traders estimate a measured target, and why it often fails.',
    intro: 'A head and shoulders is a reversal pattern that forms after an advance: three peaks, with the middle one (the head) higher than the two either side (the shoulders). A line through the lows between them is called the neckline.',
    rules: ['A clear advance comes before the pattern.', 'Three peaks: left shoulder, a higher head, and a right shoulder roughly level with the left.', 'The neckline connects the two lows between the peaks; it can be flat or slightly sloped.', 'The right shoulder often forms on lighter participation than the head.'],
    meaning: 'Each peak tells part of a story. The head shows buyers still able to make a new high; the right shoulder shows they could not do it again. When price then breaks the neckline, the series of higher lows that defined the uptrend has also broken.',
    confirmation: 'Most traders treat the pattern as complete only after a close below the neckline. Some wait for a retest, where price returns to the broken neckline from below and fails to reclaim it.',
    target: 'The classic measured-move estimate takes the distance from the head to the neckline and projects it down from the breakout point. It is a rough guide to the size of the structure, not a forecast, and price often stops short or goes further.',
    invalidation: 'Before the break, a new high above the head ends the pattern. After the break, a close back above the right shoulder suggests the breakdown has failed.',
    mistakes: ['Calling the pattern before the neckline breaks — many “right shoulders” become new legs higher.', 'Drawing the neckline differently until it fits.', 'Ignoring the trend: without a prior advance there is nothing to reverse.'],
    faq: [
      { q: 'Is head and shoulders bullish or bearish?', a: 'The standard pattern is bearish: it forms after an advance and is read as a potential top. The inverse version is the bullish mirror image.' },
      { q: 'How reliable is the head and shoulders pattern?', a: 'It is one of the most studied chart patterns, and studies give mixed results. Many patterns never break the neckline, and some that do reverse quickly. Treat it as a scenario with a clear invalidation level.' },
      { q: 'Does the neckline have to be horizontal?', a: 'No. It can slope up or down. A downward-sloping neckline is often considered a weaker market, but definitions vary.' }
    ],
    points: HS_POINTS, lines: HS_LINES, labels: HS_LABELS, breakout: [68, 49.4], target: [16, 'Measured target'],
    related: ['inverse-head-and-shoulders', 'double-top', 'rising-wedge']
  },
  {
    slug: 'inverse-head-and-shoulders',
    name: 'Inverse Head and Shoulders',
    type: 'reversal',
    bias: 'bullish',
    title: 'Inverse Head and Shoulders Pattern: Neckline, Breakout and Target',
    metaDescription: 'How the inverse head and shoulders pattern forms after a decline, how to draw the neckline, what confirms a breakout, and how the measured target is estimated.',
    intro: 'An inverse head and shoulders is the bullish mirror of the head and shoulders. It forms after a decline: three troughs, with the middle one (the head) lower than the two shoulders, and a neckline across the highs between them.',
    rules: ['A clear decline comes before the pattern.', 'Three troughs: left shoulder, a lower head, and a right shoulder roughly level with the left.', 'The neckline connects the two highs between the troughs.', 'Many traders look for rising participation on the move through the neckline.'],
    meaning: 'The head shows sellers making one more low; the right shoulder shows they could not repeat it. A break above the neckline ends the sequence of lower highs that defined the downtrend.',
    confirmation: 'Traders usually wait for a close above the neckline. A pullback that holds above the broken neckline is often treated as additional confirmation.',
    target: 'The measured-move estimate projects the distance from the head to the neckline upward from the breakout. Treat it as an indication of scale, not a destination.',
    invalidation: 'A new low below the head before the breakout ends the pattern. After the breakout, a close back below the right shoulder suggests failure.',
    mistakes: ['Buying the right shoulder before the neckline breaks.', 'Forcing a pattern onto choppy, sideways price action.', 'Placing a stop where a normal pullback to the neckline would hit it.'],
    faq: [
      { q: 'Is an inverse head and shoulders bullish?', a: 'Yes. It forms after a decline and is read as a potential bottom once price breaks above the neckline.' },
      { q: 'How long does an inverse head and shoulders take to form?', a: 'Anything from hours on intraday charts to many months on weekly charts. Larger patterns on higher timeframes are usually given more weight.' },
      { q: 'What is the difference from a double bottom?', a: 'A double bottom has two similar lows; an inverse head and shoulders has three, with the middle one lowest.' }
    ],
    points: mirror(HS_POINTS), lines: mirrorLines(HS_LINES), labels: mirrorLabels(HS_LABELS).map(([x, y, t]) => [x, y - 12, t]), breakout: [68, 50.6], target: [84, 'Measured target', 'above'],
    related: ['head-and-shoulders', 'double-bottom', 'falling-wedge']
  },
  {
    slug: 'double-top',
    name: 'Double Top',
    type: 'reversal',
    bias: 'bearish',
    title: 'Double Top Pattern: How to Identify, Confirm and Measure It',
    metaDescription: 'What a double top chart pattern is, how to identify the two peaks and the support line, what confirms the breakdown, and the measured target and limits.',
    intro: 'A double top is a bearish reversal pattern: price makes a high, pulls back, rallies to roughly the same high again and fails. The low between the two peaks forms the support line, often called the neckline.',
    rules: ['A clear advance comes before the pattern.', 'Two peaks at a similar price, separated by a meaningful pullback.', 'The support line is drawn at the low between the peaks.', 'The second peak often shows weaker momentum than the first.'],
    meaning: 'Buyers tried twice to push through the same area and failed both times. Until price breaks the support between the peaks, though, it is just a range.',
    confirmation: 'A close below the support line completes the pattern. Some traders wait for a retest of that level from below.',
    target: 'The height of the pattern (peak to support) projected down from the breakout gives the traditional measured target.',
    invalidation: 'A close above both peaks invalidates the double top and often turns the area into a breakout instead.',
    mistakes: ['Calling every second test of a high a double top.', 'Selling before the support line breaks.', 'Ignoring that tops a few percent apart can still be a normal range.'],
    faq: [
      { q: 'Is a double top bearish?', a: 'It is read as a potential bearish reversal once price breaks the support between the two peaks.' },
      { q: 'How far apart should the peaks be?', a: 'There is no fixed rule. On daily charts traders often look for at least a few weeks between peaks; very close peaks are usually just noise.' },
      { q: 'What is a triple top?', a: 'The same idea with three peaks at a similar level. It is completed the same way, by a break of the support line.' }
    ],
    points: DT_POINTS, lines: DT_LINES, labels: DT_LABELS, breakout: [52, 52], target: [33, 'Measured target'],
    related: ['double-bottom', 'head-and-shoulders', 'descending-triangle']
  },
  {
    slug: 'double-bottom',
    name: 'Double Bottom',
    type: 'reversal',
    bias: 'bullish',
    title: 'Double Bottom Pattern: How to Identify, Confirm and Measure It',
    metaDescription: 'What a double bottom chart pattern is, how to spot the two lows and the resistance line, what confirms the breakout, and the measured target and limits.',
    intro: 'A double bottom is a bullish reversal pattern: price makes a low, bounces, falls back to roughly the same low and holds. The high between the two lows forms the resistance line, or neckline.',
    rules: ['A clear decline comes before the pattern.', 'Two lows at a similar price, separated by a meaningful bounce.', 'The resistance line is drawn at the high between the lows.', 'The second low often shows weaker downside momentum.'],
    meaning: 'Sellers tried twice to push through the same area and failed. The pattern is complete only when buyers then push price above the high between the two lows.',
    confirmation: 'A close above the resistance line completes the pattern; a retest that holds from above is often treated as extra confirmation.',
    target: 'The height of the pattern projected up from the breakout gives the traditional measured target.',
    invalidation: 'A close below both lows invalidates the double bottom.',
    mistakes: ['Buying the second low before the breakout and treating it as confirmed.', 'Ignoring the higher-timeframe downtrend.', 'Confusing a double bottom with a range that keeps going sideways.'],
    faq: [
      { q: 'Is a double bottom bullish?', a: 'It is read as a potential bullish reversal once price breaks above the high between the two lows.' },
      { q: 'What does a W pattern mean?', a: 'It is another name for a double bottom, because the shape resembles the letter W.' },
      { q: 'Does volume matter for a double bottom?', a: 'Many traders like to see stronger participation on the breakout than on the second low, but volume data varies by market and venue.' }
    ],
    points: mirror(DT_POINTS), lines: mirrorLines(DT_LINES), labels: mirrorLabels(DT_LABELS).map(([x, y, t]) => [x, y - 12, t.replace('Top', 'Bottom')]), breakout: [52, 48], target: [67, 'Measured target'],
    related: ['double-top', 'inverse-head-and-shoulders', 'ascending-triangle']
  },
  {
    slug: 'ascending-triangle',
    name: 'Ascending Triangle',
    type: 'continuation',
    bias: 'bullish',
    title: 'Ascending Triangle Pattern: Breakout, Target and Failure Signs',
    metaDescription: 'How an ascending triangle forms with flat resistance and rising lows, what a breakout looks like, how the target is measured, and when the pattern fails.',
    intro: 'An ascending triangle has a flat resistance line on top and a rising support line underneath. Each pullback stops at a higher low while price keeps meeting the same ceiling.',
    rules: ['At least two highs at roughly the same level form flat resistance.', 'At least two rising lows form the lower trendline.', 'The range narrows as the lines converge.', 'It often appears within an uptrend, but can form anywhere.'],
    meaning: 'Sellers are defending one price, while buyers are willing to pay more on each dip. The pattern describes that pressure building against a fixed level.',
    confirmation: 'A close above the flat resistance completes the pattern. Breakouts that quickly fall back inside the triangle are common, so many traders wait for a close or a retest.',
    target: 'The height of the triangle at its widest point, projected up from the breakout, gives the measured target.',
    invalidation: 'A close below the rising support line breaks the structure and can lead to a move down instead.',
    mistakes: ['Assuming the breakout must be upward — triangles can break either way.', 'Drawing the support line through only one low.', 'Chasing a breakout far above resistance.'],
    faq: [
      { q: 'Is an ascending triangle bullish?', a: 'It is usually read as bullish because of the rising lows, but it is confirmed only by a break above resistance.' },
      { q: 'Can an ascending triangle break down?', a: 'Yes. A break below the rising support line is a common failure.' },
      { q: 'How many touches does a triangle need?', a: 'Usually at least two on each line. More touches make the lines clearer but do not guarantee the outcome.' }
    ],
    points: AT_POINTS, lines: AT_LINES, labels: [], breakout: [68, 70], target: [100, 'Measured target'],
    related: ['descending-triangle', 'symmetrical-triangle', 'bull-flag']
  },
  {
    slug: 'descending-triangle',
    name: 'Descending Triangle',
    type: 'continuation',
    bias: 'bearish',
    title: 'Descending Triangle Pattern: Breakdown, Target and Failure Signs',
    metaDescription: 'How a descending triangle forms with flat support and falling highs, what a breakdown looks like, how the target is measured, and when the pattern fails.',
    intro: 'A descending triangle has a flat support line underneath and a falling resistance line on top. Each bounce stops at a lower high while price keeps returning to the same floor.',
    rules: ['At least two lows at roughly the same level form flat support.', 'At least two falling highs form the upper trendline.', 'The range narrows as the lines converge.', 'It often appears within a downtrend.'],
    meaning: 'Buyers are defending one price, while sellers accept less on each bounce. The pattern describes pressure building against a fixed floor.',
    confirmation: 'A close below the flat support completes the pattern. Many traders wait for a close or a retest from below.',
    target: 'The height of the triangle at its widest point, projected down from the breakdown, gives the measured target.',
    invalidation: 'A close above the falling resistance line breaks the structure.',
    mistakes: ['Assuming the support must break — it can hold and lead to a rally.', 'Selling near support before any break.', 'Treating a single test of support as a pattern.'],
    faq: [
      { q: 'Is a descending triangle bearish?', a: 'It is usually read as bearish because of the falling highs, but it is confirmed only by a break below support.' },
      { q: 'Can a descending triangle break up?', a: 'Yes. A close above the falling resistance line is a common failure of the bearish reading.' },
      { q: 'What is the difference from a symmetrical triangle?', a: 'A descending triangle has a flat lower line; a symmetrical triangle has both lines sloping toward each other.' }
    ],
    points: mirror(AT_POINTS), lines: mirrorLines(AT_LINES), labels: [], breakout: [68, 30], target: [0, 'Measured target'],
    related: ['ascending-triangle', 'symmetrical-triangle', 'bear-flag']
  },
  {
    slug: 'symmetrical-triangle',
    name: 'Symmetrical Triangle',
    type: 'continuation',
    bias: 'neutral',
    title: 'Symmetrical Triangle Pattern: Converging Lines and Breakouts',
    metaDescription: 'How a symmetrical triangle forms with lower highs and higher lows, what a breakout in either direction looks like, the measured target, and common mistakes.',
    intro: 'A symmetrical triangle has falling highs and rising lows, so the two trendlines converge. It describes a market whose range is shrinking, with neither side in control.',
    rules: ['At least two lower highs form the upper trendline.', 'At least two higher lows form the lower trendline.', 'The lines converge toward an apex.', 'Breakouts often happen before price reaches the apex.'],
    meaning: 'Volatility is contracting. The pattern itself is neutral: it says a move may be coming, not which way.',
    confirmation: 'A close outside either trendline. Many traders treat a break in the direction of the prior trend as continuation, but both directions are possible.',
    target: 'The height of the triangle at its widest point, projected from the breakout, gives a rough measured target.',
    invalidation: 'A breakout that quickly returns inside the triangle is often treated as a failed breakout.',
    mistakes: ['Predicting the breakout direction from the pattern alone.', 'Trading the very tip of the triangle, where the range is too small to mean much.', 'Drawing lines through candle wicks selectively to make them fit.'],
    faq: [
      { q: 'Is a symmetrical triangle bullish or bearish?', a: 'Neither by itself. Direction comes from the breakout; the prior trend is sometimes used as a tie-breaker.' },
      { q: 'What is a pennant?', a: 'A small symmetrical triangle that forms after a sharp move, like a flag but with converging lines.' },
      { q: 'What happens if price reaches the apex?', a: 'The pattern usually loses meaning; price often drifts sideways instead of breaking out.' }
    ],
    points: [[0, 50], [8, 80], [18, 30], [28, 72], [38, 40], [48, 65], [56, 47], [62, 58], [68, 70], [78, 80], [88, 86]],
    lines: [[8, 80, 64, 57, 'Lower highs'], [18, 30, 58, 50, 'Higher lows', 'below']], labels: [], breakout: [64, 61], target: [99, 'Measured target'],
    related: ['ascending-triangle', 'descending-triangle', 'bull-flag']
  },
  {
    slug: 'bull-flag',
    name: 'Bull Flag',
    type: 'continuation',
    bias: 'bullish',
    title: 'Bull Flag Pattern: Flagpole, Breakout and Measured Move',
    metaDescription: 'What a bull flag is: a sharp advance followed by a small downward-sloping pause. How to identify it, what confirms the breakout, the target and failure signs.',
    intro: 'A bull flag is a continuation pattern: a sharp, almost vertical advance (the flagpole) is followed by a short, orderly pullback inside a small, downward-sloping channel (the flag).',
    rules: ['A strong, fast advance forms the flagpole.', 'The flag is a tight channel sloping slightly down or sideways.', 'The flag retraces only a small part of the pole — often less than half.', 'The flag is short compared with the pole.'],
    meaning: 'After a burst of buying, the market pauses while some traders take profits. A shallow, orderly pause suggests the selling is limited.',
    confirmation: 'A close above the upper line of the flag. Rising participation on the breakout is often watched.',
    target: 'The length of the flagpole, projected up from the breakout, is the traditional measured move.',
    invalidation: 'A deep pullback below the bottom of the flag — or most of the pole — means the pause has become a reversal.',
    mistakes: ['Calling any pullback a flag even when it erases most of the move.', 'Ignoring that flags in thin markets break both ways.', 'Using a very long flag, which is closer to a range than a pause.'],
    faq: [
      { q: 'Is a bull flag bullish?', a: 'It is read as a bullish continuation pattern, confirmed by a break above the flag.' },
      { q: 'How long should a bull flag last?', a: 'There is no rule, but the flag is usually short compared with the pole — a few candles to a few weeks depending on timeframe.' },
      { q: 'What is the difference between a flag and a pennant?', a: 'A flag has parallel lines; a pennant has converging lines like a small triangle.' }
    ],
    points: BF_POINTS, lines: BF_LINES, labels: BF_LABELS, breakout: [50, 63], target: [100, 'Measured move'],
    related: ['bear-flag', 'ascending-triangle', 'cup-and-handle']
  },
  {
    slug: 'bear-flag',
    name: 'Bear Flag',
    type: 'continuation',
    bias: 'bearish',
    title: 'Bear Flag Pattern: Flagpole, Breakdown and Measured Move',
    metaDescription: 'What a bear flag is: a sharp decline followed by a small upward-sloping pause. How to identify it, what confirms the breakdown, the target and failure signs.',
    intro: 'A bear flag is the bearish mirror of the bull flag: a sharp decline (the flagpole) is followed by a short, orderly bounce inside a small, upward-sloping channel (the flag).',
    rules: ['A strong, fast decline forms the flagpole.', 'The flag is a tight channel sloping slightly up or sideways.', 'The bounce retraces only a small part of the pole.', 'The flag is short compared with the pole.'],
    meaning: 'After heavy selling, the market pauses. A weak, orderly bounce suggests buyers are not yet strong enough to reverse the move.',
    confirmation: 'A close below the lower line of the flag.',
    target: 'The length of the flagpole, projected down from the breakdown, is the traditional measured move.',
    invalidation: 'A bounce that recovers most of the pole, or a close above the flag, suggests the decline has ended.',
    mistakes: ['Selling into a bounce before the flag breaks.', 'Treating a slow drift as a flagpole.', 'Ignoring nearby support that could stop the move.'],
    faq: [
      { q: 'Is a bear flag bearish?', a: 'It is read as a bearish continuation pattern, confirmed by a break below the flag.' },
      { q: 'Do bear flags work in crypto?', a: 'The shape appears in any market. Crypto moves are fast and volatile, so failed flags are common.' },
      { q: 'What invalidates a bear flag?', a: 'A close above the upper flag line, or a bounce that retraces most of the decline.' }
    ],
    points: mirror(BF_POINTS), lines: mirrorLines(BF_LINES), labels: mirrorLabels(BF_LABELS), breakout: [50, 37], target: [0, 'Measured move'],
    related: ['bull-flag', 'descending-triangle', 'rising-wedge']
  },
  {
    slug: 'rising-wedge',
    name: 'Rising Wedge',
    type: 'reversal',
    bias: 'bearish',
    title: 'Rising Wedge Pattern: Why It Is Bearish and How It Breaks',
    metaDescription: 'How a rising wedge forms with two rising, converging trendlines, why it is usually read as bearish, what confirms the breakdown, and common mistakes.',
    intro: 'A rising wedge has two upward-sloping trendlines that converge: price keeps making higher highs and higher lows, but each advance is smaller than the last.',
    rules: ['Both trendlines slope upward.', 'The lower line is steeper than the upper line, so they converge.', 'At least two touches on each line.', 'Each push higher covers less ground.'],
    meaning: 'Price is still rising, but momentum is fading. The wedge describes an advance losing strength, which is why it is usually read as bearish.',
    confirmation: 'A close below the lower trendline.',
    target: 'Many traders use the start of the wedge (its lowest point) as a first reference level after a breakdown.',
    invalidation: 'A strong close above the upper trendline suggests the advance is accelerating rather than fading.',
    mistakes: ['Shorting while price is still inside the wedge and rising.', 'Confusing a wedge with a channel, whose lines are parallel.', 'Ignoring the higher-timeframe trend.'],
    faq: [
      { q: 'Is a rising wedge bullish or bearish?', a: 'It is usually read as bearish, because momentum is fading even as price rises. Confirmation is a break below the lower line.' },
      { q: 'What is the difference between a rising wedge and an ascending triangle?', a: 'An ascending triangle has a flat upper line; a rising wedge has both lines sloping up.' },
      { q: 'Can a rising wedge break upward?', a: 'Yes. Upside breaks happen, which is why the pattern needs confirmation.' }
    ],
    points: RW_POINTS, lines: RW_LINES, labels: [], breakout: [68, 55], target: [20, 'Wedge start'],
    related: ['falling-wedge', 'head-and-shoulders', 'bear-flag']
  },
  {
    slug: 'falling-wedge',
    name: 'Falling Wedge',
    type: 'reversal',
    bias: 'bullish',
    title: 'Falling Wedge Pattern: Why It Is Bullish and How It Breaks',
    metaDescription: 'How a falling wedge forms with two falling, converging trendlines, why it is usually read as bullish, what confirms the breakout, and common mistakes.',
    intro: 'A falling wedge has two downward-sloping trendlines that converge: price keeps making lower lows and lower highs, but each decline is smaller than the last.',
    rules: ['Both trendlines slope downward.', 'The upper line is steeper than the lower line, so they converge.', 'At least two touches on each line.', 'Each push lower covers less ground.'],
    meaning: 'Price is still falling, but selling momentum is fading. That is why the falling wedge is usually read as bullish.',
    confirmation: 'A close above the upper trendline.',
    target: 'Many traders use the start of the wedge (its highest point) as a first reference level after a breakout.',
    invalidation: 'A strong close below the lower trendline suggests the decline is accelerating.',
    mistakes: ['Buying while price is still inside the wedge and falling.', 'Confusing a wedge with a channel.', 'Expecting the breakout to reach the top of the wedge every time.'],
    faq: [
      { q: 'Is a falling wedge bullish?', a: 'It is usually read as bullish because downside momentum is fading. Confirmation is a break above the upper line.' },
      { q: 'Is a falling wedge a reversal or continuation pattern?', a: 'It can be either: after a long decline it is read as a reversal; inside an uptrend, as a pullback before continuation.' },
      { q: 'What is the difference from a descending triangle?', a: 'A descending triangle has a flat lower line; a falling wedge has both lines sloping down.' }
    ],
    points: mirror(RW_POINTS), lines: mirrorLines(RW_LINES), labels: [], breakout: [68, 45], target: [80, 'Wedge start'],
    related: ['rising-wedge', 'inverse-head-and-shoulders', 'bull-flag']
  },
  {
    slug: 'cup-and-handle',
    name: 'Cup and Handle',
    type: 'continuation',
    bias: 'bullish',
    title: 'Cup and Handle Pattern: How It Forms, Breakout and Target',
    metaDescription: 'How the cup and handle chart pattern forms, what the rounded cup and small handle describe, what confirms the breakout, the measured target and limits.',
    intro: 'A cup and handle is a bullish continuation pattern: a rounded, U-shaped decline and recovery (the cup) is followed by a small pullback (the handle) before price breaks above the rim.',
    rules: ['A prior advance comes before the cup.', 'The cup is rounded (U-shaped) rather than a sharp V.', 'The handle is a small pullback in the upper part of the cup.', 'The rim — the highs on either side of the cup — forms resistance.'],
    meaning: 'The rounded cup describes a gradual shift from selling to buying. The handle is a last shake-out before price tries to clear the old high.',
    confirmation: 'A close above the rim of the cup, ideally with stronger participation.',
    target: 'The depth of the cup, projected up from the breakout, gives the traditional measured target.',
    invalidation: 'A handle that falls into the lower half of the cup, or a close back below the handle low after the breakout, weakens the pattern.',
    mistakes: ['Calling a sharp V-shaped bounce a cup.', 'Accepting a handle that retraces most of the cup.', 'Buying before the rim breaks.'],
    faq: [
      { q: 'Is a cup and handle bullish?', a: 'Yes. It is read as a bullish continuation pattern, confirmed by a break above the rim.' },
      { q: 'How long does a cup and handle take?', a: 'On daily charts often several weeks to months. The idea comes from William O’Neil’s work on stocks.' },
      { q: 'What is an inverse cup and handle?', a: 'The bearish mirror image: a rounded top followed by a small bounce and a break below the lows.' }
    ],
    points: [[0, 78], [6, 66], [14, 52], [22, 44], [30, 40], [38, 42], [46, 50], [54, 62], [60, 74], [66, 77], [72, 70], [78, 72], [84, 68], [90, 82], [98, 94]],
    lines: [[0, 78, 86, 78, 'Rim']], labels: [[30, 34, 'Cup'], [78, 62, 'Handle']], breakout: [88, 78], target: [100, 'Measured target'],
    related: ['bull-flag', 'double-bottom', 'ascending-triangle']
  }
];

const CHART_PATTERN_BY_SLUG = new Map(CHART_PATTERNS.map((pattern) => [pattern.slug, pattern]));
module.exports = { CHART_PATTERNS, CHART_PATTERN_BY_SLUG };
