'use strict';

// Candlestick pattern library. Each candle is [open, high, low, close].
// `pattern` = indices of the candles that form the pattern; `confirm` = index of the candle shown as a
// confirmation example (optional). `ideal` = the pattern drawn on its own.

const PATTERNS = [
  {
    slug: 'doji',
    name: 'Doji',
    category: 'single',
    bias: 'indecision',
    keyword: 'doji candlestick',
    title: 'Doji Candlestick Pattern: Meaning, Types and How to Read It',
    metaDescription: 'What a doji candlestick is, how to recognize one, what it says about buyers and sellers, the main doji types, and why a doji alone does not predict direction.',
    intro: 'A doji is a candle whose open and close are at, or almost at, the same price. Price moved during the period, but it ended where it began. The doji is the purest picture of indecision on a candlestick chart.',
    rules: [
      'The open and close are equal or very close: the body is a thin line or a sliver.',
      'There is a meaningful range: the upper and/or lower wick shows price did travel during the period.',
      'A common working rule is a body smaller than about 5–10% of the full high-to-low range.'
    ],
    meaning: 'During a doji period, buyers and sellers both pushed price away from the open, and neither side kept control by the close. After a long, steady advance or decline, that balance can be worth noticing: the side that had been winning failed to extend the move in that period. In a sideways market, dojis are common and usually carry little information.',
    confirmation: 'A doji has no direction of its own. Traders who use it wait for the next candle or two: a strong close beyond the doji’s high or low shows which side resolved the indecision. Many also look for the doji to appear at an area where price has reacted before.',
    invalidation: 'If price simply continues in the direction of the prior trend after the doji, the pause did not lead to a reversal. Treat the doji as a one-period pause, not as a failed prediction you have to defend.',
    mistakes: [
      'Calling every small-bodied candle a doji. A spinning top has a small body but a visible one.',
      'Treating a doji as bearish or bullish by itself. Direction only comes from what follows.',
      'Reading dojis on very low timeframes, where they appear constantly in quiet markets.'
    ],
    related: ['dragonfly-doji', 'gravestone-doji', 'spinning-top'],
    faq: [
      { q: 'Is a doji bullish or bearish?', a: 'Neither. A doji shows balance during one period. Its importance depends on the trend before it and the candles after it.' },
      { q: 'How many types of doji are there?', a: 'The common names are the standard doji, the long-legged doji (long wicks on both sides), the dragonfly doji (long lower wick) and the gravestone doji (long upper wick).' },
      { q: 'How small does the body need to be?', a: 'There is no official threshold. Many traders use a body under roughly 5–10% of the candle’s full range, but definitions vary between books and charting tools.' }
    ],
    candles: [[100, 102, 99.2, 101.5], [101.5, 104, 101, 103.5], [103.5, 106, 103.1, 105.5], [105.5, 107.6, 103.5, 105.55]],
    pattern: [3],
    ideal: [[100, 104, 96, 100.05]]
  },
  {
    slug: 'dragonfly-doji',
    name: 'Dragonfly Doji',
    category: 'single',
    bias: 'bullish',
    keyword: 'dragonfly doji',
    title: 'Dragonfly Doji: Meaning, Example and Confirmation',
    metaDescription: 'Learn what a dragonfly doji is: open, high and close at the same level with a long lower wick. See an example, what it shows after a decline, and how to confirm it.',
    intro: 'A dragonfly doji opens, closes and makes its high at roughly the same price, with a long lower wick underneath. The shape looks like a “T”. It shows that sellers pushed price down hard during the period, but buyers brought it all the way back by the close.',
    rules: [
      'Open and close are equal or almost equal.',
      'Both sit at or very near the high of the period: little or no upper wick.',
      'The lower wick is long compared with the candle’s total range.'
    ],
    meaning: 'The long lower wick is a record of rejected lower prices. After a decline, a dragonfly doji shows that the selling pressure that drove the move was absorbed within one period. It is closely related to the hammer: a hammer has a small body, while the dragonfly has almost none.',
    confirmation: 'Because the close is not above the open, the dragonfly itself shows no gain for the period. Confirmation usually means the next candle closes above the dragonfly’s high. The pattern also carries more weight at a previously tested support area.',
    invalidation: 'A close below the dragonfly’s low shows that the rejected prices were revisited and accepted. At that point the bullish reading has failed.',
    mistakes: [
      'Expecting a dragonfly in the middle of a range to mean the same as one after a clear decline.',
      'Ignoring the timeframe: on very short charts the shape can come from a single large order.',
      'Placing a stop exactly at the wick low, where many other stops also sit.'
    ],
    related: ['hammer', 'doji', 'gravestone-doji'],
    faq: [
      { q: 'Is a dragonfly doji bullish?', a: 'After a decline it is usually read as a potential bullish reversal sign, because lower prices were rejected. It still needs confirmation from the following candles.' },
      { q: 'What is the difference between a dragonfly doji and a hammer?', a: 'Both have a long lower wick and close near the high. A hammer has a small but visible body; a dragonfly’s open and close are virtually the same.' },
      { q: 'What does a dragonfly doji at the top of an uptrend mean?', a: 'The same shape after an advance shows that sellers were briefly strong. Some traders treat it like a hanging man and watch for weakness on the next candle.' }
    ],
    candles: [[106, 106.5, 103, 103.5], [103.5, 104, 100.5, 101], [101, 101.5, 98, 98.5], [98.5, 98.6, 94.5, 98.5], [98.6, 101.4, 98.3, 101]],
    pattern: [3],
    confirm: 4,
    ideal: [[100, 100.1, 94, 100]]
  },
  {
    slug: 'gravestone-doji',
    name: 'Gravestone Doji',
    category: 'single',
    bias: 'bearish',
    keyword: 'gravestone doji',
    title: 'Gravestone Doji: Meaning, Example and Confirmation',
    metaDescription: 'A gravestone doji has its open, low and close at the same level and a long upper wick. Learn what it shows after a rally, how to confirm it and when it fails.',
    intro: 'A gravestone doji opens, closes and makes its low at about the same price, with a long upper wick above. It looks like an upside-down “T”. Buyers pushed price higher during the period, but the whole advance was given back by the close.',
    rules: [
      'Open and close are equal or almost equal.',
      'Both sit at or very near the low of the period: little or no lower wick.',
      'The upper wick is long compared with the total range.'
    ],
    meaning: 'The long upper wick records higher prices that were tried and rejected. After an advance, that rejection shows the buying that drove the move could not hold. The gravestone is the doji version of the shooting star.',
    confirmation: 'Look for the next candle to close below the gravestone’s low. Many traders give more weight to a gravestone that forms at a level where price has turned lower before.',
    invalidation: 'A close above the gravestone’s high means buyers accepted the prices that had been rejected, and the bearish reading has failed.',
    mistakes: [
      'Treating a gravestone after a small drift up as a major top.',
      'Forgetting that low-liquidity markets often print long wicks without much meaning.',
      'Acting before the period has closed: the wick can disappear before the candle finishes.'
    ],
    related: ['shooting-star', 'doji', 'dragonfly-doji'],
    faq: [
      { q: 'Is a gravestone doji bearish?', a: 'After a rally it is usually read as a potential bearish reversal sign. On its own it shows rejection of higher prices for one period; confirmation comes from later candles.' },
      { q: 'What is the difference between a gravestone doji and a shooting star?', a: 'Both have a long upper wick and close near the low. A shooting star has a small visible body, while a gravestone has almost no body.' },
      { q: 'Can a gravestone doji appear in a downtrend?', a: 'Yes. In a downtrend the same shape shows that a bounce attempt was rejected, which some traders read as continuation rather than reversal.' }
    ],
    candles: [[100, 102, 99.6, 101.6], [101.6, 104, 101.2, 103.6], [103.6, 105.8, 103.3, 105.5], [105.5, 109.5, 105.4, 105.5], [105.4, 105.6, 102.6, 102.9]],
    pattern: [3],
    confirm: 4,
    ideal: [[100, 106, 99.9, 100]]
  },
  {
    slug: 'spinning-top',
    name: 'Spinning Top',
    category: 'single',
    bias: 'indecision',
    keyword: 'spinning top candlestick',
    title: 'Spinning Top Candlestick: Meaning and How to Read It',
    metaDescription: 'A spinning top is a candle with a small body and wicks on both sides. Learn what it shows, how it differs from a doji, and how to use it in context.',
    intro: 'A spinning top has a small body in the middle of its range and wicks of similar length above and below. Price moved both ways during the period, but the open and close ended up close together.',
    rules: [
      'The body is small compared with the total range.',
      'There are visible upper and lower wicks, usually of similar length.',
      'The body color matters little; the balance is the point.'
    ],
    meaning: 'A spinning top describes a period in which neither buyers nor sellers finished in control. After a strong trend, it can show that momentum is fading. In a range, it is simply ordinary noise.',
    confirmation: 'Like a doji, a spinning top needs the following candles to show direction. A close beyond its high or low after a long move is what traders watch.',
    invalidation: 'If the prior trend resumes immediately with strong candles, the spinning top was just a pause.',
    mistakes: [
      'Confusing a spinning top with a hammer or shooting star, which have one long wick, not two.',
      'Giving a single spinning top the weight of a full reversal pattern.',
      'Ignoring several spinning tops in a row, which often show a market losing direction.'
    ],
    related: ['doji', 'marubozu', 'bearish-harami'],
    faq: [
      { q: 'What is the difference between a spinning top and a doji?', a: 'A doji has almost no body. A spinning top has a small but visible body, with wicks on both sides.' },
      { q: 'Is a spinning top bullish or bearish?', a: 'Neither. It shows indecision. What matters is where it appears and what the following candles do.' },
      { q: 'Does the color of a spinning top matter?', a: 'Very little. A small green or red body both describe a period where open and close were close together.' }
    ],
    candles: [[100, 102.2, 99.7, 101.8], [101.8, 104.1, 101.5, 103.8], [103.8, 106.2, 103.5, 105.9], [105.4, 108, 102.9, 106.1], [105.9, 106.3, 103.6, 104]],
    pattern: [3],
    confirm: 4,
    ideal: [[100, 104, 96, 100.8]]
  },
  {
    slug: 'marubozu',
    name: 'Marubozu',
    category: 'single',
    bias: 'continuation',
    keyword: 'marubozu candlestick',
    title: 'Marubozu Candlestick: Bullish and Bearish Marubozu Explained',
    metaDescription: 'A marubozu is a long-bodied candle with little or no wicks. Learn what bullish and bearish marubozu candles show and why they describe strength, not a forecast.',
    intro: 'A marubozu is a long candle with little or no wick at either end. A bullish marubozu opens at its low and closes at its high; a bearish marubozu does the opposite. The word is Japanese for “close-cropped”.',
    rules: [
      'The body makes up almost all of the candle’s range.',
      'Upper and lower wicks are absent or very small.',
      'The candle is long compared with the candles around it.'
    ],
    meaning: 'A marubozu describes a period in which one side was in control from the first trade to the last. A bullish marubozu breaking out of a quiet range shows strong participation in one direction during that period.',
    confirmation: 'A marubozu is a description of strength rather than a signal. Traders often watch whether the next candles hold most of its range. A follow-through that stays above the marubozu’s midpoint supports the idea that the move is being accepted.',
    invalidation: 'If the next candles quickly retrace most of the marubozu’s body, the strong period did not lead to continuation.',
    mistakes: [
      'Chasing a marubozu after it has already moved far from a sensible risk level.',
      'Treating a marubozu at the end of a very extended move as continuation; it can also mark exhaustion.',
      'Comparing candle size across different markets instead of with nearby candles.'
    ],
    related: ['three-white-soldiers', 'three-black-crows', 'spinning-top'],
    faq: [
      { q: 'Is a marubozu a reversal or continuation pattern?', a: 'It is usually read as a sign of strength in its own direction, so most traders treat it as continuation. Its meaning still depends on location.' },
      { q: 'What does a bearish marubozu mean?', a: 'It opened at its high and closed at its low, so sellers controlled the entire period.' },
      { q: 'Do marubozu candles need zero wicks?', a: 'In practice small wicks are allowed. Many charting tools use a threshold such as wicks under a few percent of the range.' }
    ],
    candles: [[100, 101, 99, 100.4], [100.4, 101.2, 99.6, 100.1], [100.1, 100.8, 99.4, 100.3], [100.2, 105, 100.15, 104.95], [104.9, 106.2, 104.2, 105.8]],
    pattern: [3],
    confirm: 4,
    ideal: [[100, 106, 99.95, 105.95]]
  },
  {
    slug: 'hammer',
    name: 'Hammer',
    category: 'single',
    bias: 'bullish',
    keyword: 'hammer candlestick pattern',
    title: 'Hammer Candlestick Pattern: Meaning, Rules and Example',
    metaDescription: 'What a hammer candlestick is, the rules to identify one, what it shows after a decline, how traders confirm it, and how it differs from a hanging man.',
    intro: 'A hammer is a single candle with a small body near the top of its range and a long lower wick, at least about twice the length of the body. It appears after a decline. Price fell sharply during the period, then recovered most or all of the drop by the close.',
    rules: [
      'It forms after a visible decline. Without a prior fall it is not a hammer.',
      'The body is small and sits in the upper part of the range.',
      'The lower wick is at least about twice the body’s length.',
      'There is little or no upper wick.',
      'The body can be green or red; a green body shows a slightly stronger close.'
    ],
    meaning: 'The long lower wick records lower prices that sellers reached but could not hold. Buyers absorbed that selling and pushed price back up before the period ended. After a decline, that rejection is why the hammer is read as a possible bullish reversal sign.',
    confirmation: 'Most traders wait for the next candle to close above the hammer’s high, or at least above its body. A hammer also carries more weight when it forms at a support area that price has respected before, and on higher timeframes.',
    invalidation: 'A close below the hammer’s low means the rejected prices were accepted after all. The bullish reading has failed, and many traders use that level as the point where the idea is wrong.',
    mistakes: [
      'Calling any long lower wick a hammer, even in a sideways market.',
      'Buying the hammer before the candle closes, when the wick can still change.',
      'Confusing it with a hanging man: the shape is identical, only the prior trend differs.',
      'Ignoring how far the low is from the entry: long wicks can mean wide stops.'
    ],
    related: ['hanging-man', 'inverted-hammer', 'dragonfly-doji'],
    faq: [
      { q: 'Is a hammer candlestick bullish?', a: 'It is read as a potential bullish reversal sign after a decline, because lower prices were rejected. Confirmation from the following candle matters.' },
      { q: 'What is the difference between a hammer and a hanging man?', a: 'Nothing in the shape. A hammer appears after a decline and a hanging man after an advance.' },
      { q: 'Does the color of a hammer matter?', a: 'A green hammer closed above its open, which shows a slightly stronger recovery. A red hammer is still a hammer if the other rules are met.' },
      { q: 'How long should the lower wick be?', a: 'The common rule is at least twice the body. Some traders use three times. A longer wick shows a deeper rejection.' }
    ],
    candles: [[106, 106.4, 103.4, 103.8], [103.8, 104.2, 101, 101.4], [101.4, 101.8, 98.6, 98.9], [98.2, 99.2, 94.5, 99], [99, 101.5, 98.8, 101.2]],
    pattern: [3],
    confirm: 4,
    ideal: [[100, 101.6, 94, 101.4]]
  },
  {
    slug: 'hanging-man',
    name: 'Hanging Man',
    category: 'single',
    bias: 'bearish',
    keyword: 'hanging man candlestick',
    title: 'Hanging Man Candlestick Pattern: Meaning and Confirmation',
    metaDescription: 'A hanging man has a small body and a long lower wick after an advance. Learn how it differs from a hammer, what it shows, and how traders confirm it.',
    intro: 'A hanging man has exactly the same shape as a hammer: a small body near the top and a long lower wick. The difference is location. A hanging man appears after an advance, where the deep dip during the period is a warning rather than a sign of strength.',
    rules: [
      'It forms after a visible rise.',
      'The body is small and sits in the upper part of the range.',
      'The lower wick is at least about twice the body’s length.',
      'There is little or no upper wick.'
    ],
    meaning: 'In an uptrend, buyers expect dips to be shallow. A hanging man shows that sellers were able to push price down sharply within one period, even though price recovered. It suggests that selling interest has appeared, but on its own it says nothing about whether it will continue.',
    confirmation: 'The hanging man is one of the patterns that most needs confirmation, because its close is still near the high. Traders typically look for the next candle to close below the hanging man’s body or low.',
    invalidation: 'A strong close above the hanging man’s high shows the uptrend continuing, and the warning has not developed.',
    mistakes: [
      'Treating it as bearish on its own, when the candle itself closed near its high.',
      'Spotting it in the middle of a choppy range rather than after a clear advance.',
      'Forgetting that the same shape after a decline is called a hammer.'
    ],
    related: ['hammer', 'shooting-star', 'bearish-engulfing'],
    faq: [
      { q: 'Is a hanging man bearish?', a: 'It is a potential bearish warning after an advance. Because the candle closes near its high, most traders wait for a weaker close on the next candle.' },
      { q: 'Hanging man vs hammer: what is the difference?', a: 'The shape is the same. A hanging man follows a rise; a hammer follows a decline.' },
      { q: 'Does a red hanging man matter more?', a: 'Some traders give a red body slightly more weight because the period closed below its open, but confirmation still matters more than color.' }
    ],
    candles: [[100, 102.2, 99.7, 101.9], [101.9, 104.2, 101.6, 103.9], [103.9, 106, 103.6, 105.6], [105.6, 105.8, 101.6, 105.2], [105.1, 105.3, 102.6, 102.9]],
    pattern: [3],
    confirm: 4,
    ideal: [[101.4, 101.6, 94, 100]]
  },
  {
    slug: 'inverted-hammer',
    name: 'Inverted Hammer',
    category: 'single',
    bias: 'bullish',
    keyword: 'inverted hammer candlestick',
    title: 'Inverted Hammer Candlestick: Meaning, Rules and Example',
    metaDescription: 'An inverted hammer has a small body at the bottom and a long upper wick after a decline. Learn how to read it, confirm it, and tell it apart from a shooting star.',
    intro: 'An inverted hammer has a small body near the bottom of its range and a long upper wick. It appears after a decline. Buyers pushed price well above the open during the period, even though they could not keep it there by the close.',
    rules: [
      'It forms after a visible decline.',
      'The body is small and sits in the lower part of the range.',
      'The upper wick is at least about twice the body’s length.',
      'There is little or no lower wick.'
    ],
    meaning: 'After a decline, an inverted hammer is the first sign that buyers were willing to push price meaningfully higher. The close back near the low shows they were not yet in control. That is why the inverted hammer is considered weaker than a hammer and leans heavily on confirmation.',
    confirmation: 'Traders usually look for the next candle to open and close above the inverted hammer’s body, ideally above its high.',
    invalidation: 'A close below the inverted hammer’s low shows the decline resuming, and the attempted reversal has failed.',
    mistakes: [
      'Expecting it to work like a hammer: the close is weaker and confirmation is essential.',
      'Mixing it up with a shooting star, which has the same shape after a rise.',
      'Ignoring a lack of follow-through: one failed push higher is common in downtrends.'
    ],
    related: ['hammer', 'shooting-star', 'bullish-engulfing'],
    faq: [
      { q: 'Is an inverted hammer bullish?', a: 'After a decline it is read as a potential bullish reversal sign, but a weak one on its own. It needs a stronger candle afterwards.' },
      { q: 'What is the difference between an inverted hammer and a shooting star?', a: 'The shape is the same. An inverted hammer follows a decline; a shooting star follows an advance.' },
      { q: 'Is an inverted hammer stronger than a hammer?', a: 'Usually it is considered weaker, because the period closed near its low rather than near its high.' }
    ],
    candles: [[106, 106.4, 103.4, 103.8], [103.8, 104.2, 101, 101.4], [101.4, 101.8, 98.6, 98.9], [98.4, 102.4, 98.1, 98.9], [99, 101.6, 98.8, 101.3]],
    pattern: [3],
    confirm: 4,
    ideal: [[100, 106, 99.8, 100.9]]
  },
  {
    slug: 'shooting-star',
    name: 'Shooting Star',
    category: 'single',
    bias: 'bearish',
    keyword: 'shooting star candlestick pattern',
    title: 'Shooting Star Candlestick Pattern: Meaning, Rules and Example',
    metaDescription: 'What a shooting star candlestick is, how to identify one after a rally, what the long upper wick shows, how traders confirm it, and common mistakes.',
    intro: 'A shooting star is a single candle with a small body near the bottom of its range and a long upper wick. It appears after an advance. Price rallied strongly during the period, then fell back to close near where it opened.',
    rules: [
      'It forms after a visible rise.',
      'The body is small and sits in the lower part of the range.',
      'The upper wick is at least about twice the body’s length.',
      'There is little or no lower wick.',
      'A red body shows a slightly weaker close, but either color counts.'
    ],
    meaning: 'The long upper wick is a record of higher prices that buyers reached but could not hold. After a rise, that rejection suggests the buying that drove the move is meeting supply. It is the bearish mirror image of the hammer.',
    confirmation: 'Traders commonly wait for the next candle to close below the shooting star’s body or low. A shooting star at a previously tested resistance area and on a higher timeframe carries more weight.',
    invalidation: 'A close above the shooting star’s high means the rejected prices were accepted, and the bearish reading has failed.',
    mistakes: [
      'Calling any long upper wick a shooting star, even without a prior rally.',
      'Selling before the candle closes, while the wick can still be erased.',
      'Mixing it up with the inverted hammer, which is the same shape after a decline.',
      'Using the wick high as a stop without checking how wide that makes the risk.'
    ],
    related: ['inverted-hammer', 'gravestone-doji', 'evening-star'],
    faq: [
      { q: 'Is a shooting star bullish or bearish?', a: 'It is read as a potential bearish reversal sign after an advance. Confirmation from the following candle matters.' },
      { q: 'What is the difference between a shooting star and an inverted hammer?', a: 'Only the context. A shooting star follows a rise; an inverted hammer follows a decline.' },
      { q: 'Shooting star vs gravestone doji?', a: 'Both reject higher prices. A shooting star has a small visible body; a gravestone doji has almost none.' },
      { q: 'What timeframe is best for shooting star patterns?', a: 'Higher timeframes such as daily or weekly summarize more trading and tend to be less noisy than intraday charts.' }
    ],
    candles: [[100, 102.2, 99.7, 101.9], [101.9, 104.2, 101.6, 103.9], [103.9, 106, 103.6, 105.6], [105.6, 109.6, 104.9, 105.1], [105, 105.2, 102.4, 102.7]],
    pattern: [3],
    confirm: 4,
    ideal: [[100.9, 106, 99.8, 100]]
  },
  {
    slug: 'bullish-engulfing',
    name: 'Bullish Engulfing',
    category: 'double',
    bias: 'bullish',
    keyword: 'bullish engulfing pattern',
    title: 'Bullish Engulfing Pattern: Meaning, Rules and Example',
    metaDescription: 'A bullish engulfing pattern is a down candle followed by a larger up candle whose body covers it. Learn the rules, what it shows, how to confirm it and when it fails.',
    intro: 'A bullish engulfing pattern is two candles. A down candle is followed by an up candle whose body completely covers, or “engulfs”, the first candle’s body. It appears after a decline and shows that the previous period’s selling was fully reversed within one period.',
    rules: [
      'It forms after a visible decline.',
      'The first candle is bearish (closes below its open).',
      'The second candle is bullish and its body covers the whole first body.',
      'Wicks do not need to be engulfed; the bodies are what count.',
      'In 24/7 markets such as crypto, opens rarely gap, so many traders accept an open equal to the prior close.'
    ],
    meaning: 'The second candle starts near or below the first candle’s close and finishes above its open. In one period, buyers erased everything sellers achieved in the previous one. The larger the second body compared with recent candles, the more decisive that change looks.',
    confirmation: 'Many traders look for the candle after the pattern to hold above the engulfing candle’s midpoint or to close higher. Location matters: an engulfing at a tested support level is more interesting than one in the middle of a range.',
    invalidation: 'A close back below the low of the engulfing pattern shows sellers regaining control, and the reversal reading has failed.',
    mistakes: [
      'Counting an engulfing after a small, sideways drift as a reversal of a trend.',
      'Comparing wicks instead of bodies.',
      'Ignoring how large the engulfing candle is: a huge candle can put a sensible stop far away.'
    ],
    related: ['bearish-engulfing', 'piercing-line', 'bullish-harami'],
    faq: [
      { q: 'How reliable is a bullish engulfing pattern?', a: 'No candlestick pattern is reliable on its own. Studies of engulfing patterns have found mixed results; location, timeframe and confirmation matter more than the pattern name.' },
      { q: 'Does the second candle need to engulf the wicks?', a: 'No. The standard definition compares bodies only. Engulfing the whole range is a stronger variant, sometimes called an outside bar.' },
      { q: 'What is the difference between bullish engulfing and piercing line?', a: 'In a piercing line, the up candle closes above the midpoint of the down candle’s body but not above its open. In an engulfing pattern it closes above the open.' }
    ],
    candles: [[106, 106.5, 103.2, 103.6], [103.6, 104, 100.6, 101], [101, 101.4, 99.4, 99.8], [99.5, 102.6, 99.2, 102.3], [102.3, 104, 102, 103.6]],
    pattern: [2, 3],
    confirm: 4,
    ideal: [[102, 102.4, 99.6, 100], [99.6, 103.6, 99.3, 103.2]]
  },
  {
    slug: 'bearish-engulfing',
    name: 'Bearish Engulfing',
    category: 'double',
    bias: 'bearish',
    keyword: 'bearish engulfing pattern',
    title: 'Bearish Engulfing Pattern: Meaning, Rules and Example',
    metaDescription: 'A bearish engulfing pattern is an up candle followed by a larger down candle whose body covers it. Learn the rules, what it shows, how to confirm it and when it fails.',
    intro: 'A bearish engulfing pattern is two candles. An up candle is followed by a down candle whose body completely covers the first candle’s body. It appears after an advance and shows that the previous period’s buying was fully reversed within one period.',
    rules: [
      'It forms after a visible rise.',
      'The first candle is bullish (closes above its open).',
      'The second candle is bearish and its body covers the whole first body.',
      'Bodies are compared, not wicks.'
    ],
    meaning: 'The second candle opens near or above the first candle’s close and finishes below its open. Sellers erased the previous period’s gains in a single period. After a long advance, that sudden change of control is why the pattern is read as a potential top.',
    confirmation: 'Traders often wait for the next candle to stay below the engulfing candle’s midpoint or to close lower. A bearish engulfing at a resistance area or after a stretched move gets more attention.',
    invalidation: 'A close back above the pattern’s high shows buyers taking control again, and the bearish reading has failed.',
    mistakes: [
      'Treating every red candle that is bigger than the previous green one as a top.',
      'Ignoring the higher-timeframe trend, which can absorb a single bearish day.',
      'Placing a stop so far above the large candle that the risk no longer makes sense.'
    ],
    related: ['bullish-engulfing', 'dark-cloud-cover', 'evening-star'],
    faq: [
      { q: 'Is bearish engulfing a strong signal?', a: 'It describes a decisive change in one period. Whether it matters depends on location, timeframe and what happens next; it is not reliable on its own.' },
      { q: 'What is the difference between bearish engulfing and dark cloud cover?', a: 'In dark cloud cover, the down candle closes below the midpoint of the up candle’s body but not below its open. In bearish engulfing, it closes below the open.' },
      { q: 'Can a bearish engulfing pattern appear in a downtrend?', a: 'The shape can, but it is then read as continuation of the decline rather than a reversal.' }
    ],
    candles: [[100, 102, 99.6, 101.6], [101.6, 104, 101.2, 103.6], [103.6, 105.3, 103.3, 104.9], [105.2, 105.6, 102.4, 102.8], [102.8, 103, 100.8, 101.2]],
    pattern: [2, 3],
    confirm: 4,
    ideal: [[100, 102.4, 99.6, 102], [102.4, 102.7, 98.4, 98.8]]
  },
  {
    slug: 'bullish-harami',
    name: 'Bullish Harami',
    category: 'double',
    bias: 'bullish',
    keyword: 'bullish harami',
    title: 'Bullish Harami Pattern: Meaning, Rules and Example',
    metaDescription: 'A bullish harami is a large down candle followed by a small candle inside its body. Learn what it shows about slowing momentum and how traders confirm it.',
    intro: 'A bullish harami is two candles: a large down candle followed by a small candle whose body sits entirely inside the first candle’s body. “Harami” is Japanese for pregnant: the small candle looks like it is carried inside the large one.',
    rules: [
      'It forms after a visible decline.',
      'The first candle is a large bearish candle.',
      'The second candle’s body is small and sits within the first candle’s body.',
      'The second candle is often bullish, but a small bearish body or a doji (a “harami cross”) also counts.'
    ],
    meaning: 'A harami describes momentum slowing. After a strong down candle, the next period stayed inside that range and moved much less. That is the opposite of an engulfing pattern: instead of a decisive reversal, it shows the decline pausing.',
    confirmation: 'Because a harami only shows a pause, confirmation is important. Traders usually look for a close above the first candle’s open or above the harami’s high.',
    invalidation: 'A close below the large down candle’s low shows the decline resuming.',
    mistakes: [
      'Treating a harami as a strong reversal; it is a sign of hesitation.',
      'Mixing up which body must be inside which.',
      'Ignoring inside periods that are common before news or in quiet sessions.'
    ],
    related: ['bearish-harami', 'bullish-engulfing', 'morning-star'],
    faq: [
      { q: 'Is a bullish harami a reversal pattern?', a: 'It is a potential early sign of reversal, showing the decline slowing. It is considered weaker than a bullish engulfing pattern.' },
      { q: 'What is a harami cross?', a: 'A harami in which the second candle is a doji. Some traders consider it a slightly stronger sign of indecision.' },
      { q: 'Harami vs inside bar: are they the same?', a: 'They are similar. A harami compares bodies; an inside bar usually means the whole second range is inside the first range.' }
    ],
    candles: [[106, 106.5, 103.6, 104], [104, 104.4, 101.6, 102], [102, 102.3, 96.8, 97.2], [98, 99.4, 97.6, 99], [99, 101.8, 98.8, 101.5]],
    pattern: [2, 3],
    confirm: 4,
    ideal: [[104, 104.4, 96.6, 97], [99.2, 101.2, 98.8, 100.8]]
  },
  {
    slug: 'bearish-harami',
    name: 'Bearish Harami',
    category: 'double',
    bias: 'bearish',
    keyword: 'bearish harami',
    title: 'Bearish Harami Pattern: Meaning, Rules and Example',
    metaDescription: 'A bearish harami is a large up candle followed by a small candle inside its body. Learn what it shows after an advance and how traders confirm it.',
    intro: 'A bearish harami is two candles: a large up candle followed by a small candle whose body sits inside the first candle’s body. It appears after an advance and shows the move losing momentum.',
    rules: [
      'It forms after a visible rise.',
      'The first candle is a large bullish candle.',
      'The second candle’s body is small and sits within the first candle’s body.',
      'The second candle is often bearish; a doji version is called a bearish harami cross.'
    ],
    meaning: 'After a strong up candle, the next period could not extend the move and stayed inside that body. It shows hesitation where buyers had been in control, but not yet sellers taking over.',
    confirmation: 'Traders usually wait for a close below the harami’s low or below the large candle’s midpoint before treating it as a potential top.',
    invalidation: 'A close above the large up candle’s high shows the advance continuing.',
    mistakes: [
      'Calling it a top without any follow-through.',
      'Comparing ranges instead of bodies.',
      'Ignoring the larger trend, which often simply pauses and resumes.'
    ],
    related: ['bullish-harami', 'bearish-engulfing', 'evening-star'],
    faq: [
      { q: 'Is a bearish harami a strong pattern?', a: 'It is generally considered a weaker sign than bearish engulfing, because it shows a pause rather than a reversal of the previous period.' },
      { q: 'Does the second candle have to be red?', a: 'No. Its body must be small and inside the first body. A red body or a doji is common.' },
      { q: 'What usually confirms a bearish harami?', a: 'A close below the harami’s low, or below the midpoint of the large up candle, on a following candle.' }
    ],
    candles: [[100, 102, 99.6, 101.6], [101.6, 103.8, 101.3, 103.4], [103.4, 108.8, 103.1, 108.4], [107.5, 107.9, 106.2, 106.6], [106.6, 106.8, 104.2, 104.5]],
    pattern: [2, 3],
    confirm: 4,
    ideal: [[97, 104.4, 96.6, 104], [102, 102.4, 99.8, 100.2]]
  },
  {
    slug: 'piercing-line',
    name: 'Piercing Line',
    category: 'double',
    bias: 'bullish',
    keyword: 'piercing line pattern',
    title: 'Piercing Line Pattern: Meaning, Rules and Example',
    metaDescription: 'A piercing line is a down candle followed by an up candle that closes above the midpoint of the first body. Learn the rules and how it differs from bullish engulfing.',
    intro: 'A piercing line is a two-candle pattern after a decline. A strong down candle is followed by an up candle that opens lower and then closes above the midpoint of the first candle’s body, without closing above its open.',
    rules: [
      'It forms after a visible decline.',
      'The first candle is a strong bearish candle.',
      'The second candle opens at or below the first candle’s close (traditionally below its low).',
      'The second candle closes above the midpoint of the first body, but below its open.'
    ],
    meaning: 'The second candle starts weak, then buyers recover more than half of the previous period’s loss. It is a partial version of the bullish engulfing idea: a strong reaction, but not a complete reversal of the prior period.',
    confirmation: 'Traders often look for the next candle to close above the first candle’s open, which would complete the reversal the piercing line started.',
    invalidation: 'A close below the second candle’s low shows the decline continuing.',
    mistakes: [
      'Accepting a close just below the midpoint: then it is a weaker pattern, sometimes called “on-neck” or “in-neck”.',
      'Applying the gap rule strictly in 24/7 markets where gaps rarely appear.',
      'Ignoring whether the prior decline was large enough to be reversed.'
    ],
    related: ['bullish-engulfing', 'dark-cloud-cover', 'morning-star'],
    faq: [
      { q: 'Is a piercing line bullish?', a: 'It is read as a potential bullish reversal sign after a decline, weaker than a bullish engulfing pattern.' },
      { q: 'What is the opposite of a piercing line?', a: 'Dark cloud cover, which forms after an advance.' },
      { q: 'Does the piercing line need a gap down?', a: 'The traditional definition opens below the prior low. Many traders relax this in crypto and forex, where gaps are rare.' }
    ],
    candles: [[107, 107.4, 104.6, 105], [105, 105.3, 102.8, 103.2], [103.2, 103.4, 98.6, 99], [98.3, 102, 98, 101.8], [101.8, 103.6, 101.5, 103.3]],
    pattern: [2, 3],
    confirm: 4,
    ideal: [[104, 104.3, 99.6, 100], [99.2, 102.8, 98.9, 102.6]]
  },
  {
    slug: 'dark-cloud-cover',
    name: 'Dark Cloud Cover',
    category: 'double',
    bias: 'bearish',
    keyword: 'dark cloud cover pattern',
    title: 'Dark Cloud Cover Pattern: Meaning, Rules and Example',
    metaDescription: 'Dark cloud cover is an up candle followed by a down candle that closes below the midpoint of the first body. Learn the rules and how it compares with bearish engulfing.',
    intro: 'Dark cloud cover is a two-candle pattern after an advance. A strong up candle is followed by a down candle that opens higher and then closes below the midpoint of the first candle’s body, without closing below its open.',
    rules: [
      'It forms after a visible rise.',
      'The first candle is a strong bullish candle.',
      'The second candle opens at or above the first candle’s close (traditionally above its high).',
      'The second candle closes below the midpoint of the first body, but above its open.'
    ],
    meaning: 'The second period opened with strength that quickly failed. Sellers took back more than half of the previous period’s gain. It is a partial version of the bearish engulfing idea.',
    confirmation: 'Traders often wait for a following close below the first candle’s open before treating dark cloud cover as a completed reversal.',
    invalidation: 'A close above the second candle’s high shows buyers reasserting control.',
    mistakes: [
      'Accepting a close only slightly into the first body: the deeper the close, the stronger the pattern.',
      'Applying it in a sideways market where there is no advance to reverse.',
      'Expecting the gap rule to hold in markets that trade continuously.'
    ],
    related: ['bearish-engulfing', 'piercing-line', 'evening-star'],
    faq: [
      { q: 'Is dark cloud cover bearish?', a: 'It is read as a potential bearish reversal sign after an advance, generally weaker than bearish engulfing.' },
      { q: 'What is the opposite of dark cloud cover?', a: 'The piercing line, which forms after a decline.' },
      { q: 'How deep should the second candle close?', a: 'Below the midpoint of the first candle’s body. A deeper close shows a stronger rejection.' }
    ],
    candles: [[100, 102.2, 99.7, 101.9], [101.9, 102.4, 100.8, 101], [101, 105.6, 100.8, 105.2], [105.9, 106.2, 102.3, 102.5], [102.5, 102.7, 100.4, 100.8]],
    pattern: [2, 3],
    confirm: 4,
    ideal: [[100, 104.4, 99.7, 104], [104.8, 105.1, 101.2, 101.4]]
  },
  {
    slug: 'morning-star',
    name: 'Morning Star',
    category: 'triple',
    bias: 'bullish',
    keyword: 'morning star candlestick pattern',
    title: 'Morning Star Candlestick Pattern: Meaning, Rules and Example',
    metaDescription: 'A morning star is a three-candle bullish reversal pattern: a large down candle, a small star, and a large up candle. Learn the rules, an example and how it fails.',
    intro: 'A morning star is a three-candle pattern that appears after a decline. A large down candle is followed by a small-bodied candle (the “star”), and then by a large up candle that closes well into the first candle’s body.',
    rules: [
      'It forms after a visible decline.',
      'Candle 1 is a large bearish candle.',
      'Candle 2 has a small body and often trades below candle 1’s close; it can be a doji or spinning top.',
      'Candle 3 is a large bullish candle that closes above the midpoint of candle 1’s body.'
    ],
    meaning: 'The pattern describes a full sequence: strong selling, then a period where selling stalls, then strong buying. Because it shows the change over three periods rather than one, many traders consider it more informative than a single-candle pattern.',
    confirmation: 'The third candle is itself a form of confirmation. Some traders still wait for the next candle to hold above the star’s high or for the third candle to close above candle 1’s open.',
    invalidation: 'A close below the low of the star candle shows sellers back in control, and the morning star has failed.',
    mistakes: [
      'Accepting a weak third candle that closes only slightly into candle 1’s body.',
      'Ignoring how wide the pattern’s low is from the entry: three candles can make a wide range.',
      'Expecting traditional gaps in markets that trade around the clock.'
    ],
    related: ['evening-star', 'bullish-engulfing', 'hammer'],
    faq: [
      { q: 'Is a morning star bullish?', a: 'Yes. It is read as a potential bullish reversal after a decline. It still needs to be judged by location and what follows.' },
      { q: 'What is a morning doji star?', a: 'A morning star in which the middle candle is a doji. Some traders consider it a stronger version because the indecision is clearer.' },
      { q: 'Morning star vs bullish engulfing: which is stronger?', a: 'Neither is reliable on its own. The morning star shows the change over three periods; an engulfing shows it in one.' }
    ],
    candles: [[107, 107.4, 104.6, 105], [105, 105.3, 102.8, 103.2], [103.2, 103.4, 98.6, 99], [98.6, 99.2, 97.6, 98.3], [98.6, 102.9, 98.4, 102.6], [102.6, 104.4, 102.3, 104]],
    pattern: [2, 3, 4],
    confirm: 5,
    ideal: [[105, 105.3, 99.6, 100], [99.4, 100, 98.2, 99.1], [99.4, 104.2, 99.2, 103.9]]
  },
  {
    slug: 'evening-star',
    name: 'Evening Star',
    category: 'triple',
    bias: 'bearish',
    keyword: 'evening star candlestick pattern',
    title: 'Evening Star Candlestick Pattern: Meaning, Rules and Example',
    metaDescription: 'An evening star is a three-candle bearish reversal pattern. See the rules, the evening doji star, a price example and how it differs from a shooting star.',
    intro: 'An evening star is a three-candle bearish reversal pattern that appears after an advance. A large up candle is followed by a small-bodied candle (the “star”), and then by a large down candle that closes below the middle of the first candle’s body.',
    rules: [
      'It forms after a visible rise.',
      'Candle 1 is a large bullish candle.',
      'Candle 2 has a small body and often trades above candle 1’s close; it can be a doji or spinning top.',
      'Candle 3 is a large bearish candle that closes below the midpoint of candle 1’s body.'
    ],
    meaning: 'The sequence shows strong buying, then a period where buying stalls, then strong selling. At the close of the third candle, anyone who bought in the upper half of candle 1 is holding a loss. It is the bearish mirror image of the morning star.',
    confirmation: 'The third candle provides the main confirmation. Some traders also wait for a close below candle 1’s open or for the next candle to stay below the star’s low.',
    invalidation: 'A close above the star’s high shows the advance resuming, and the evening star has failed.',
    mistakes: [
      'Treating a small pullback in a strong uptrend as a top.',
      'Accepting a third candle that barely enters candle 1’s body.',
      'Forgetting to plan risk: the pattern’s high can be far from the entry.'
    ],
    related: ['morning-star', 'bearish-engulfing', 'shooting-star'],
    faq: [
      { q: 'Is an evening star bullish or bearish?', a: 'Bearish. It is read as a potential reversal lower after an advance. Location and what follows still matter.' },
      { q: 'What is the difference between an evening star and a shooting star?', a: 'An evening star is three candles; a shooting star is one candle with a long upper wick. A shooting star can be the middle candle of an evening star if a large down candle follows it.' },
      { q: 'How reliable is the evening star pattern?', a: 'It is not reliable on its own. Success rates you see quoted depend on the market, the timeframe and how the pattern was defined, so they rarely carry over to another chart. Judge it by its location, the third candle and the risk to the star’s high.' },
      { q: 'What timeframe is best for an evening star?', a: 'Daily and weekly charts summarize more trading and tend to be less noisy than intraday charts. The rules are the same on every timeframe.' },
      { q: 'Does the evening star work in crypto and forex?', a: 'The same shape appears there, but usually without a gap between candle 1 and the star. Many traders accept a star that opens at the previous close.' },
      { q: 'Where is an evening star most meaningful?', a: 'After a clear advance and near an area where price has turned lower before, on higher timeframes.' }
    ],
    candles: [[100, 102.2, 99.8, 101.8], [101.8, 104, 101.5, 103.6], [103.6, 108.2, 103.4, 107.9], [108.3, 109.2, 107.8, 108.6], [108.2, 108.4, 104.1, 104.4], [104.4, 104.7, 102.4, 102.8]],
    pattern: [2, 3, 4],
    confirm: 5,
    ideal: [[100, 105.4, 99.7, 105], [105.4, 106.6, 105, 105.9], [105.6, 105.8, 100.4, 100.8]]
  },
  {
    slug: 'three-white-soldiers',
    name: 'Three White Soldiers',
    category: 'triple',
    bias: 'bullish',
    keyword: 'three white soldiers',
    title: 'Three White Soldiers Pattern: Meaning, Rules and Example',
    metaDescription: 'Three white soldiers are three consecutive strong up candles after a decline. Learn the rules, what the pattern shows, and why an overextended version can be a warning.',
    intro: 'Three white soldiers are three consecutive long up candles, each opening within the previous body and closing near its high. After a decline or a quiet base, the pattern shows buyers taking steady control over several periods.',
    rules: [
      'It forms after a decline or a period of consolidation.',
      'There are three consecutive bullish candles with long bodies.',
      'Each candle opens within the previous candle’s body.',
      'Each candle closes near its high, with small upper wicks.'
    ],
    meaning: 'Unlike single-candle patterns, three white soldiers show persistence: buyers won three periods in a row and closed each one near the top. That steady advance is why it is read as a sign of a shift in control.',
    confirmation: 'The pattern contains its own follow-through. Traders still look at whether the next candles hold above the middle of the third soldier, and whether the move is stretched far from a sensible risk level.',
    invalidation: 'A close back below the first soldier’s open erases the move.',
    mistakes: [
      'Ignoring long upper wicks on the second or third candle, which show the advance meeting supply (an “advance block”).',
      'Buying after three large candles without checking how far price has already moved.',
      'Spotting it inside a range, where three green candles are less meaningful.'
    ],
    related: ['three-black-crows', 'marubozu', 'morning-star'],
    faq: [
      { q: 'Are three white soldiers bullish?', a: 'Yes. The pattern is read as a sign of strong, sustained buying after a decline or base.' },
      { q: 'What is the opposite of three white soldiers?', a: 'Three black crows: three consecutive strong down candles after an advance.' },
      { q: 'Can three white soldiers be a warning?', a: 'If the candles are very large or appear after a long rally, the move can be overextended. Shrinking bodies with long upper wicks can signal exhaustion.' }
    ],
    candles: [[104, 104.3, 101.8, 102.2], [102.2, 102.5, 99.6, 100], [100.2, 102.6, 100, 102.3], [102, 104.8, 101.8, 104.5], [104.2, 107, 104, 106.7], [106.7, 107.6, 105.8, 107.2]],
    pattern: [2, 3, 4],
    confirm: 5,
    ideal: [[100, 103.2, 99.8, 103], [102.4, 105.6, 102.2, 105.4], [104.8, 108.2, 104.6, 108]]
  },
  {
    slug: 'three-black-crows',
    name: 'Three Black Crows',
    category: 'triple',
    bias: 'bearish',
    keyword: 'three black crows',
    title: 'Three Black Crows Pattern: Meaning, Rules and Example',
    metaDescription: 'Three black crows are three consecutive strong down candles after an advance. Learn the rules, what the pattern shows, and when it may already be overextended.',
    intro: 'Three black crows are three consecutive long down candles, each opening within the previous body and closing near its low. After an advance, the pattern shows sellers taking steady control over several periods.',
    rules: [
      'It forms after an advance.',
      'There are three consecutive bearish candles with long bodies.',
      'Each candle opens within the previous candle’s body.',
      'Each candle closes near its low, with small lower wicks.'
    ],
    meaning: 'Sellers won three periods in a row and closed each one near the bottom. That persistence is what distinguishes the pattern from a single bearish candle.',
    confirmation: 'The pattern contains its own follow-through. Traders look at whether price stays below the middle of the third crow and how far the move has already traveled.',
    invalidation: 'A close back above the first crow’s open erases the move.',
    mistakes: [
      'Selling after three large down candles without checking whether price is already near support.',
      'Ignoring long lower wicks, which show buyers absorbing the selling.',
      'Treating three red candles in a choppy range as a trend change.'
    ],
    related: ['three-white-soldiers', 'evening-star', 'bearish-engulfing'],
    faq: [
      { q: 'Are three black crows bearish?', a: 'Yes. The pattern is read as a sign of strong, sustained selling after an advance.' },
      { q: 'What is the opposite of three black crows?', a: 'Three white soldiers.' },
      { q: 'Is three black crows always a reversal?', a: 'No. After a long decline the same candles may simply show an overextended move, where a bounce is also possible.' }
    ],
    candles: [[100, 102.2, 99.8, 101.9], [101.9, 104.3, 101.6, 104], [103.8, 104, 101.4, 101.7], [102, 102.2, 99.3, 99.6], [99.9, 100.1, 97.1, 97.4], [97.4, 98.2, 96.6, 97]],
    pattern: [2, 3, 4],
    confirm: 5,
    ideal: [[108, 108.2, 104.8, 105], [105.6, 105.8, 102.4, 102.6], [103.2, 103.4, 99.8, 100]]
  }
];

const PATTERN_BY_SLUG = new Map(PATTERNS.map((pattern) => [pattern.slug, pattern]));

module.exports = { PATTERNS, PATTERN_BY_SLUG };
