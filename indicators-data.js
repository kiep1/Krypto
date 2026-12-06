'use strict';

// Indicator library content. Charts are generated from indicators-calc.js.
const INDICATORS = [
  {
    slug: 'macd',
    name: 'MACD',
    fullName: 'Moving Average Convergence Divergence',
    type: 'momentum',
    settings: '12, 26, 9 (close)',
    title: 'MACD Indicator: Formula, Settings and How to Read It',
    metaDescription: 'How the MACD indicator works: the 12/26/9 formula, the MACD line, signal line and histogram, crossovers, divergence, and the limits of MACD signals.',
    intro: 'MACD (Moving Average Convergence Divergence) measures the gap between a fast and a slow exponential moving average of price. It turns two moving averages into a single momentum line that crosses above and below zero, plus a signal line and a histogram.',
    formula: [
      'MACD line = EMA(12) of close − EMA(26) of close.',
      'Signal line = EMA(9) of the MACD line.',
      'Histogram = MACD line − signal line.'
    ],
    read: [
      '<strong>Above zero:</strong> the 12-period EMA is above the 26-period EMA, so recent prices are higher than the longer average.',
      '<strong>Below zero:</strong> the fast EMA is below the slow EMA.',
      '<strong>Histogram growing:</strong> the gap between the MACD line and its signal line is widening — momentum in that direction is increasing.',
      '<strong>Histogram shrinking:</strong> momentum is fading, even if price is still moving the same way.'
    ],
    watch: [
      '<strong>Signal-line crossovers:</strong> the MACD line crossing above or below its signal line. Frequent in sideways markets, where many crossovers lead nowhere.',
      '<strong>Zero-line crossovers:</strong> the MACD line crossing zero, which is the same moment the 12 and 26 EMAs cross.',
      '<strong>Divergence:</strong> price makes a new high or low that the MACD does not confirm. It shows momentum slowing, not that a reversal must follow.'
    ],
    limits: 'MACD is built from moving averages, so it lags price: by the time a crossover appears, part of the move has already happened. Its values are in price units, so a MACD of 2 means something different on a $50 stock than on bitcoin — compare MACD only with its own history on the same chart. In ranges, crossovers whipsaw.',
    settingsNote: 'The 12/26/9 settings are the long-standing default. Shorter settings react faster and produce more crossovers and more false signals; longer settings are smoother and slower. Changing settings to fit past data rarely improves future results.',
    mistakes: ['Treating every crossover as a buy or sell signal, especially in a range.', 'Comparing MACD values between different instruments.', 'Calling divergence a reversal before price itself confirms it.'],
    faq: [
      { q: 'What are the best MACD settings?', a: 'There is no best setting. 12, 26, 9 is the standard and is what most other traders see; alternatives trade speed for noise.' },
      { q: 'Is MACD a leading or lagging indicator?', a: 'Lagging. It is derived from moving averages, so it reacts after price moves. The histogram reacts a little earlier than the crossover itself.' },
      { q: 'What is the difference between MACD and RSI?', a: 'RSI is bounded between 0 and 100 and compares average gains with average losses. MACD is unbounded and compares two moving averages.' }
    ],
    related: ['rsi', 'moving-averages', 'adx']
  },
  {
    slug: 'bollinger-bands',
    name: 'Bollinger Bands',
    fullName: 'Bollinger Bands',
    type: 'volatility',
    settings: '20-period SMA, 2 standard deviations',
    title: 'Bollinger Bands Explained: Formula and the Squeeze',
    metaDescription: 'What Bollinger Bands are, the 20-period / 2 standard deviation formula, how to read band width and the squeeze, band walks, and why touching a band is not a signal.',
    intro: 'Bollinger Bands are three lines drawn around price: a moving average in the middle and two bands a set number of standard deviations above and below it. The bands widen when price becomes more volatile and narrow when it becomes quieter.',
    formula: [
      'Middle band = 20-period simple moving average of close.',
      'Upper band = middle band + 2 × standard deviation of the last 20 closes.',
      'Lower band = middle band − 2 × standard deviation of the last 20 closes.',
      'Band width = (upper − lower) ÷ middle, often used to compare volatility over time.'
    ],
    read: [
      '<strong>Wide bands:</strong> recent closes are spread out — volatility is high.',
      '<strong>Narrow bands (a squeeze):</strong> volatility is unusually low compared with the recent past.',
      '<strong>Price near the upper band:</strong> the close is high relative to its recent average and volatility. In a strong trend, price can “walk” along the band for a long time.',
      '<strong>Price near the lower band:</strong> the close is low relative to its recent average and volatility.'
    ],
    watch: [
      '<strong>The squeeze:</strong> a period of very narrow bands is often followed by a period of wider ones. The squeeze says volatility may expand; it does not say in which direction.',
      '<strong>Band walks:</strong> repeated closes along one band during a trend show persistent strength or weakness.',
      '<strong>Return to the middle band:</strong> in a range, price often moves back toward the moving average.'
    ],
    limits: 'The bands describe volatility relative to the recent past. Price can stay outside or along a band during strong moves, so a touch of the upper band is not automatically “overbought”. Standard deviation assumes a stable distribution, which markets often do not have, so moves beyond the bands happen more often than textbook statistics suggest.',
    settingsNote: 'John Bollinger’s default is 20 periods and 2 standard deviations. Some traders use 2.5 deviations on longer periods or 1.5–1.9 on shorter ones. The middle band can also be an EMA, which changes the values.',
    mistakes: ['Selling every touch of the upper band in a trending market.', 'Assuming a squeeze predicts the direction of the breakout.', 'Using the bands alone without looking at the trend and structure.'],
    faq: [
      { q: 'What do Bollinger Bands tell you?', a: 'How far price is from its recent average, measured in units of recent volatility, and whether volatility is expanding or contracting.' },
      { q: 'What is a Bollinger Band squeeze?', a: 'A period when the bands are much narrower than usual, showing low volatility. It is often followed by a volatility expansion in either direction.' },
      { q: 'Are Bollinger Bands good for day trading?', a: 'They can be used on any timeframe. On very short timeframes, volatility changes quickly and band signals are noisier.' }
    ],
    related: ['atr', 'moving-averages', 'stochastic-oscillator']
  },
  {
    slug: 'stochastic-oscillator',
    name: 'Stochastic Oscillator',
    fullName: 'Stochastic Oscillator',
    type: 'momentum',
    settings: '%K 14, %D 3',
    title: 'Stochastic Oscillator Explained: %K, %D, Settings and Signals',
    metaDescription: 'How the stochastic oscillator works: the %K and %D formula, the 80 and 20 levels, crossovers, the difference from RSI, and why overbought does not mean sell.',
    intro: 'The stochastic oscillator shows where the latest close sits within the high-low range of the last 14 periods, on a scale from 0 to 100. A reading of 90 means the close is near the top of that range; 10 means it is near the bottom.',
    formula: [
      '%K = (close − lowest low of 14 periods) ÷ (highest high of 14 periods − lowest low of 14 periods) × 100.',
      '%D = 3-period simple moving average of %K (the signal line).',
      'The “slow” stochastic first smooths %K with a 3-period average, then calculates %D from that.'
    ],
    read: [
      '<strong>Above 80:</strong> closes are near the top of the recent range.',
      '<strong>Below 20:</strong> closes are near the bottom of the recent range.',
      '<strong>%K crossing %D:</strong> the faster line moving above or below its average — a short-term change in momentum.'
    ],
    watch: [
      '<strong>Crosses in the extreme zones:</strong> some traders pay more attention to %K/%D crosses above 80 or below 20.',
      '<strong>Divergence:</strong> price makes a new low while the stochastic makes a higher low, or the reverse.',
      '<strong>Trend context:</strong> in an uptrend, readings above 80 can persist for a long time.'
    ],
    limits: 'The stochastic is very sensitive and gives many signals, most of which do not lead to meaningful moves. “Overbought” only means the close is near the top of a 14-period range; in a strong trend that is exactly what you would expect.',
    settingsNote: '14, 3 is the common default; the slow version (14, 3, 3) is smoother. Shorter look-backs make it even more sensitive.',
    mistakes: ['Selling because the stochastic is above 80 during a strong uptrend.', 'Acting on every %K/%D crossover.', 'Confusing the fast and slow versions when comparing with other charts.'],
    faq: [
      { q: 'What is the difference between stochastic and RSI?', a: 'RSI compares average gains with average losses. The stochastic compares the close with the recent high-low range. Both are bounded 0–100 momentum oscillators.' },
      { q: 'What do 80 and 20 mean on the stochastic?', a: 'They mark closes near the top or bottom of the recent range. They are reference levels, not buy or sell instructions.' },
      { q: 'What are the best stochastic settings?', a: '14, 3 or 14, 3, 3 are standard. Any setting is a trade-off between speed and noise.' }
    ],
    related: ['rsi', 'macd', 'bollinger-bands']
  },
  {
    slug: 'atr',
    name: 'ATR',
    fullName: 'Average True Range',
    type: 'volatility',
    settings: '14 periods, Wilder smoothing',
    title: 'ATR Indicator (Average True Range): Formula and How to Use It',
    metaDescription: 'What the Average True Range measures, the true range and Wilder smoothing formula, how to use ATR for stop distance and position size, and its limits.',
    intro: 'The Average True Range (ATR) measures how much an instrument typically moves in one period. It does not show direction — only the size of the moves. Traders use it to compare volatility over time and to set stop distances that fit the market.',
    formula: [
      'True range = the largest of: high − low, |high − previous close|, |low − previous close|.',
      'First ATR = average of the first 14 true ranges.',
      'Next ATR = (previous ATR × 13 + current true range) ÷ 14 (Wilder smoothing).'
    ],
    read: [
      '<strong>Rising ATR:</strong> periods are getting larger — volatility is increasing.',
      '<strong>Falling ATR:</strong> periods are getting smaller — the market is quieter.',
      '<strong>The number itself:</strong> ATR is in price units. An ATR of 2.5 on a $100 instrument means a typical period covers about 2.5.'
    ],
    watch: [
      '<strong>Stop distance:</strong> many traders place stops a multiple of ATR (for example 1.5× or 2×) away, so normal noise is less likely to hit them.',
      '<strong>Position sizing:</strong> a wider ATR-based stop means a smaller position for the same money at risk. See the <a href="/learn/position-size-calculator">position size calculator</a>.',
      '<strong>Volatility regime:</strong> ATR far above its usual level often coincides with news, breakouts or sell-offs.'
    ],
    limits: 'ATR is backward-looking: it describes recent volatility, not future volatility. Because it is in price units, compare ATR as a percentage of price when looking at different instruments. It says nothing about trend direction.',
    settingsNote: 'J. Welles Wilder’s original setting is 14 periods. Shorter periods react faster to volatility spikes; longer ones are steadier.',
    mistakes: ['Reading a rising ATR as bullish — it only means bigger moves, up or down.', 'Comparing raw ATR values between instruments at very different prices.', 'Using a fixed stop distance when ATR has doubled.'],
    faq: [
      { q: 'Is a high ATR good or bad?', a: 'Neither. A high ATR means larger moves, which means more potential reward and more risk per position.' },
      { q: 'How do traders use ATR for stops?', a: 'A common approach places a stop a multiple of ATR away from the entry, then sizes the position so the loss at that stop stays within a fixed limit.' },
      { q: 'Why is it called “true” range?', a: 'Because it includes gaps: if price opens far from the previous close, the true range captures that distance, not just the high-low of the current bar.' }
    ],
    related: ['bollinger-bands', 'adx', 'risk-reward']
  },
  {
    slug: 'vwap',
    name: 'VWAP',
    fullName: 'Volume-Weighted Average Price',
    type: 'volume',
    settings: 'Resets each session; typical price (H+L+C)/3',
    title: 'VWAP Indicator Explained: Formula and How to Read It',
    metaDescription: 'What VWAP (volume-weighted average price) is, how it is calculated, why it resets each session, how intraday traders read it, and where it does not apply.',
    intro: 'VWAP (volume-weighted average price) is the average price of a session, weighted by how much was traded at each price. It answers the question: what has the average participant paid today? It resets at the start of every session.',
    formula: [
      'Typical price of each bar = (high + low + close) ÷ 3.',
      'VWAP = cumulative sum of (typical price × volume) ÷ cumulative volume since the session started.'
    ],
    read: [
      '<strong>Price above VWAP:</strong> trading is above the session’s volume-weighted average — buyers have been paying up.',
      '<strong>Price below VWAP:</strong> trading is below the average price of the session.',
      '<strong>Flat VWAP late in the day:</strong> it becomes harder to move as volume accumulates, so it reacts less to new bars.'
    ],
    watch: [
      '<strong>Reactions at VWAP:</strong> intraday traders watch how price behaves when it returns to VWAP.',
      '<strong>Execution benchmark:</strong> institutions compare their fills with VWAP to judge execution quality.',
      '<strong>Anchored VWAP:</strong> a variant that starts from a chosen event, such as a swing low or earnings, instead of the session open.'
    ],
    limits: 'VWAP is mainly an intraday tool. In markets that trade 24/7, the “session” is defined by the chart provider (often 00:00 UTC), so different platforms can show different VWAP values. Volume data in crypto and forex is split across venues, so VWAP reflects only the volume your data source sees.',
    settingsNote: 'Standard VWAP has no period setting — it simply resets each session. Some platforms add standard-deviation bands around it.',
    mistakes: ['Using session VWAP on daily or weekly charts, where it resets every bar.', 'Comparing VWAP from different data feeds.', 'Treating VWAP as support or resistance that must hold.'],
    faq: [
      { q: 'Is VWAP a good indicator for day trading?', a: 'It is widely watched intraday because it summarises the session’s average traded price. Like any reference level, it can be crossed many times in a choppy session.' },
      { q: 'What is the difference between VWAP and a moving average?', a: 'A moving average weights each bar equally over a fixed window. VWAP weights by volume and covers the whole session so far.' },
      { q: 'Why does VWAP reset?', a: 'Because it measures the average price of the current session. Anchored VWAP is the version that starts from a point you choose.' }
    ],
    related: ['obv', 'moving-averages', 'atr']
  },
  {
    slug: 'fibonacci-retracement',
    name: 'Fibonacci Retracement',
    fullName: 'Fibonacci Retracement',
    type: 'levels',
    settings: '23.6%, 38.2%, 50%, 61.8%, 78.6%',
    title: 'Fibonacci Retracement: Levels, How to Draw Them, Limits',
    metaDescription: 'How Fibonacci retracement levels are calculated and drawn, what 38.2%, 50% and 61.8% mean, why choice of swing matters, and the evidence behind them.',
    intro: 'Fibonacci retracement levels divide a price swing into proportions — most often 23.6%, 38.2%, 50%, 61.8% and 78.6% — and draw horizontal lines where a pullback would reach each proportion. They are a way of measuring how deep a pullback is.',
    formula: [
      'Pick a swing: a clear low and high (for a pullback in an advance) or high and low (in a decline).',
      'Range = swing high − swing low.',
      'Level for ratio r = swing high − range × r (in an advance). So the 50% level is the midpoint of the swing.'
    ],
    read: [
      '<strong>Shallow pullback (to 23.6–38.2%):</strong> price gave back a small part of the move.',
      '<strong>Middle (50%):</strong> half the swing retraced. 50% is not a Fibonacci ratio but is commonly included.',
      '<strong>Deep (61.8–78.6%):</strong> most of the move was given back.'
    ],
    watch: [
      '<strong>Confluence:</strong> traders give more attention to a level that lines up with earlier support or resistance.',
      '<strong>Reaction, not touch:</strong> what price does at a level matters more than whether it touches it exactly.',
      '<strong>Extensions:</strong> ratios such as 127.2% and 161.8% project beyond the swing.'
    ],
    limits: 'Results depend entirely on which swing you choose, and different traders choose different swings. With five or more levels close together, price will almost always be near one of them, which makes them easy to see in hindsight. Evidence that markets respect these ratios more than other levels is weak.',
    settingsNote: 'Most platforms draw 0, 23.6, 38.2, 50, 61.8, 78.6 and 100%. Draw from the swing low to the swing high in an advance, and from high to low in a decline.',
    mistakes: ['Re-drawing the swing until a level fits the reaction you already saw.', 'Treating a level as a guaranteed turning point.', 'Using tiny, unclear swings on very low timeframes.'],
    faq: [
      { q: 'What is the most important Fibonacci level?', a: '61.8% and 38.2% are the most quoted, and 50% is widely watched although it is not a Fibonacci ratio. No level is reliably more important on its own.' },
      { q: 'Do Fibonacci retracements work?', a: 'They are a consistent way to describe pullback depth. Studies have not shown that markets reliably turn at these ratios more than at other levels.' },
      { q: 'How do I draw Fibonacci retracement?', a: 'Select the tool, click the start of the swing (low in an advance) and drag to its end (the high). The platform draws the levels between them.' }
    ],
    related: ['support-resistance', 'moving-averages', 'atr']
  },
  {
    slug: 'adx',
    name: 'ADX',
    fullName: 'Average Directional Index',
    type: 'trend',
    settings: '14 periods, with +DI and −DI',
    title: 'ADX Indicator Explained: Trend Strength, +DI and −DI',
    metaDescription: 'What the ADX measures, how ADX, +DI and −DI are calculated, what readings like 20 and 25 mean, and why ADX shows trend strength but not direction.',
    intro: 'The Average Directional Index (ADX) measures how strong a trend is, on a scale from 0 to 100, without saying which way it points. It is usually shown with two companion lines: +DI for upward movement and −DI for downward movement.',
    formula: [
      '+DM = today’s high − yesterday’s high, if that is larger than yesterday’s low − today’s low and positive; otherwise 0. −DM is the mirror for lows.',
      '+DI and −DI = Wilder-smoothed +DM and −DM divided by the smoothed true range, × 100.',
      'DX = |+DI − −DI| ÷ (+DI + −DI) × 100; ADX = Wilder-smoothed DX over 14 periods.'
    ],
    read: [
      '<strong>ADX rising:</strong> directional movement is becoming stronger — in either direction.',
      '<strong>ADX low (often below about 20):</strong> weak or no trend; price is mostly moving sideways.',
      '<strong>+DI above −DI:</strong> recent upward movement has been larger than downward movement, and the reverse.'
    ],
    watch: [
      '<strong>Filtering:</strong> some traders use ADX to decide whether trend tools (moving averages) or range tools (oscillators) fit the current market.',
      '<strong>DI crossovers:</strong> +DI crossing −DI shows a change in which direction has been stronger.',
      '<strong>ADX turning down from high levels:</strong> the trend may be losing strength, though price can keep moving.'
    ],
    limits: 'ADX is heavily smoothed and lags. A strong falling market produces a high ADX just like a strong rising one, so ADX alone cannot tell you direction. Threshold values such as 20 or 25 are conventions, not rules.',
    settingsNote: 'Wilder’s default is 14 periods. Some charting tools use separate settings for DI length and ADX smoothing.',
    mistakes: ['Reading a high ADX as bullish.', 'Expecting ADX to react quickly to a new trend.', 'Using fixed thresholds without comparing them with the instrument’s own history.'],
    faq: [
      { q: 'What is a good ADX value?', a: 'Readings below about 20 are commonly treated as weak trend and above about 25 as a trending market, but these are conventions.' },
      { q: 'Does ADX show trend direction?', a: 'No. Direction comes from +DI and −DI or from the price chart itself.' },
      { q: 'What is the difference between ADX and RSI?', a: 'RSI measures momentum and is directional. ADX measures the strength of directional movement, whichever way it goes.' }
    ],
    related: ['macd', 'moving-averages', 'atr']
  },
  {
    slug: 'obv',
    name: 'OBV',
    fullName: 'On-Balance Volume',
    type: 'volume',
    settings: 'No period; cumulative',
    title: 'On-Balance Volume (OBV) Explained: Formula and How to Read It',
    metaDescription: 'How the On-Balance Volume (OBV) indicator is calculated, how to read its direction and divergences, and why its absolute value does not matter.',
    intro: 'On-Balance Volume (OBV) is a running total of volume that adds a period’s volume when price closes higher and subtracts it when price closes lower. It is used to see whether volume has been flowing in with rising or falling closes.',
    formula: [
      'If today’s close > yesterday’s close: OBV = previous OBV + today’s volume.',
      'If today’s close < yesterday’s close: OBV = previous OBV − today’s volume.',
      'If the closes are equal: OBV is unchanged.'
    ],
    read: [
      '<strong>OBV rising:</strong> more volume has occurred on up-closes than on down-closes.',
      '<strong>OBV falling:</strong> more volume on down-closes.',
      '<strong>The level itself:</strong> meaningless — it depends on where the calculation started. Only the direction and slope matter.'
    ],
    watch: [
      '<strong>Confirmation:</strong> OBV making new highs along with price shows volume participating in the move.',
      '<strong>Divergence:</strong> price making a new high while OBV does not can show weaker participation.',
      '<strong>OBV breakouts:</strong> some traders watch OBV breaking its own range before price does.'
    ],
    limits: 'OBV assigns a whole period’s volume to one direction based only on the close, so a candle that closes up by a tiny amount on huge volume counts entirely as “buying”. Volume data quality varies by market and venue, especially in crypto and forex.',
    settingsNote: 'OBV has no period setting. Some traders add a moving average of OBV to smooth it.',
    mistakes: ['Comparing OBV values between instruments or platforms.', 'Ignoring that one huge-volume bar can dominate the line.', 'Treating divergence as an immediate reversal.'],
    faq: [
      { q: 'What does OBV tell you?', a: 'Whether volume has been heavier on up-closes or down-closes over time, as a cumulative line.' },
      { q: 'Is OBV a leading indicator?', a: 'It is sometimes described that way because OBV can turn before price, but this is not reliable.' },
      { q: 'Why is my OBV value negative?', a: 'Because the calculation starts at zero and volume on down-closes was larger. The absolute value has no meaning.' }
    ],
    related: ['vwap', 'macd', 'rsi']
  }
];

// Existing guides that belong to the indicator series.
const EXTERNAL = {
  rsi: { name: 'RSI', path: '/learn/rsi-indicator', type: 'momentum', blurb: 'Compares average gains with average losses on a 0–100 scale.' },
  'moving-averages': { name: 'Moving averages', path: '/learn/moving-averages', type: 'trend', blurb: 'SMA and EMA, crossovers, lag and whipsaws.' },
  'rsi-divergence': { name: 'RSI divergence', path: '/learn/rsi-divergence-explained', type: 'momentum', blurb: 'When price and RSI disagree, and why that is not a signal on its own.' },
  'support-resistance': { name: 'Support and resistance', path: '/learn/support-and-resistance', type: 'levels', blurb: 'Zones where price has reacted before.' },
  'risk-reward': { name: 'Risk/reward calculator', path: '/learn/risk-reward-calculator', type: 'tool', blurb: 'Reward-to-risk ratio and break-even win rate.' }
};

const INDICATOR_BY_SLUG = new Map(INDICATORS.map((indicator) => [indicator.slug, indicator]));
module.exports = { INDICATORS, INDICATOR_BY_SLUG, EXTERNAL };
