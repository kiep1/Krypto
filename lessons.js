'use strict';

const LESSONS = [
  {
    "slug": "chart-basics",
    "number": 1,
    "access": "free",
    "title": "Chart Basics: Price, Pairs, and Evidence",
    "summary": "Learn what a chart can show, how a trading pair is read, and how to separate an observation from an explanation.",
    "metaDescription": "Learn chart basics by reading price, trading pairs, quote currencies, timeframes, and visible evidence. Practice separating what a chart shows from uncertain explanations.",
    "content": "# Chart Basics: Price, Pairs, and Evidence\n\n## What a chart records\nA price chart organizes past trades by time. It can show the price at which trades occurred and, depending on the display, volume or other data. It cannot tell you why every participant traded or what price will come next. Treat the image as a limited record, not a complete picture of a market.\n\n## Read the trading pair\nA pair such as BTC/USD compares the value of one unit of the first asset with the second. The quote currency matters: BTC/USD and BTC/EUR can move differently because both the crypto asset and the exchange rate between currencies can change. Always confirm the symbol, quote currency, venue, and units before interpreting levels.\n\n## Observation versus hypothesis\nAn observation is directly visible: “the last three completed candles have lower highs.” A hypothesis explains it: “selling pressure may be increasing.” Keep those statements separate. A hypothesis is uncertain and should be compared with alternatives, such as a temporary pullback inside a wider upward move.\n\n## A careful first pass\n1. Read the symbol and quote currency.\n2. Identify the chart type and visible timeframe.\n3. Check whether the latest candle is still forming.\n4. Describe the clearest visible movement without naming a pattern yet.\n5. Note what is missing or unreadable.\n\n### Check your understanding\nIf a chart does not show its symbol or quote currency, what should you do? Record that the context is unknown; do not guess it from the shape of the chart.",
    "tutorPrompt": "Teach the learner to identify visible facts, distinguish them from interpretations, and note missing chart context. Do not provide a trade recommendation."
  },
  {
    "slug": "candlesticks-timeframes",
    "number": 2,
    "access": "free",
    "title": "Candlesticks and Timeframes",
    "summary": "Understand candle ranges, wicks, open candles, and why the same market can look different across timeframes.",
    "metaDescription": "Learn how candlestick charts show open, high, low, and close, what candle bodies and wicks mean, and why forming candles and different timeframes change interpretation.",
    "content": "# Candlesticks and Timeframes\n\n## The four candle prices\nA standard candle summarizes four values for its interval: open, high, low, and close. The body spans the open and close. Wicks show the highest and lowest traded prices during the interval. Candle color is a display convention; check the chart legend if it is unclear.\n\nA long wick means price travelled farther from the open/close area during that interval. It does not, by itself, prove that buyers or sellers have taken control. Volume, liquidity, the candle's location, and what happens next all affect interpretation.\n\n## Completed and forming candles\nAn unfinished candle can change shape and direction before its interval ends. Avoid treating its current appearance as a completed signal. When reviewing a screenshot, note whether the final candle may still be forming and whether the displayed time is clear.\n\n## Timeframe changes the view\nA one-hour candle compresses a different amount of activity than a daily candle. A short-term move can appear as noise inside a larger move. Conversely, a wide chart can hide a sharp short-term change. Use a consistent timeframe for each question and state the timeframe explicitly.\n\n## A comparison exercise\nLook at the same symbol on two timeframes. Write one neutral sentence about the broad view, then one about the recent view. If they differ, describe the difference instead of forcing them into a single story.\n\n### Check your understanding\nWhy can a candle that is currently green later close red? Because the interval has not ended; its close is still changing with new trades.",
    "tutorPrompt": "Explain OHLC candles, wicks, forming versus completed candles, and timeframe context. Do not interpret a specific live market or predict a price."
  },
  {
    "slug": "market-structure",
    "number": 3,
    "access": "free",
    "title": "Market Structure: Trends and Ranges",
    "summary": "Describe swings with higher highs, lower lows, and ranges without assuming that a trend must continue.",
    "metaDescription": "Learn to describe market structure with swing highs, swing lows, trends, pullbacks, and ranges while distinguishing visible price action from uncertain predictions.",
    "content": "# Market Structure: Trends and Ranges\n\n## Describe the swings\nA simple way to describe a chart is to compare visible swing highs and lows. A sequence of higher highs and higher lows is commonly called an upward structure. Lower highs and lower lows are commonly called a downward structure. Similar highs and lows can describe a range.\n\nThese labels summarize the past part of the chart you can see. They do not guarantee continuation or reversal. A single apparent swing can be revised when the chart is zoomed or when a candle has not closed.\n\n## Separate the broad and recent view\nA chart can show a broad upward structure and a recent downward pullback at the same time. State both: “the wider view has rising swing lows; the most recent segment is falling.” This is more useful than calling the whole chart simply bullish or bearish.\n\n## Transitions are uncertain\nA range may break, continue, or produce a false break. A potential structure change becomes more meaningful when it is visible on completed candles and is consistent with the timeframe being studied. Even then it remains a hypothesis, not a promise.\n\n## Practice with neutral language\nMark two or three clear swing highs and lows. Describe their order, then write one alternative explanation. If the screenshot does not show enough history, say so instead of filling in the missing swings.\n\n### Check your understanding\nCan an upward structure experience a decline? Yes. The label describes a sequence of swings, not a straight path or a guarantee about the next move.",
    "tutorPrompt": "Teach the learner to describe higher highs/higher lows, lower highs/lower lows, ranges, and conflicting timeframes as uncertain chart observations."
  },
  {
    "slug": "support-resistance-zones",
    "number": 4,
    "access": "premium",
    "title": "Support and Resistance as Zones",
    "summary": "Use repeated reactions as areas of interest, and learn why a line is not a guaranteed barrier.",
    "metaDescription": "Preview a Premium lesson on support and resistance zones: identify repeated price reactions, account for timeframe, and understand why levels can fail or move.",
    "preview": "## Read price zones, not perfect lines\nSupport and resistance are areas where price has reacted in the past. They are not walls or promises that price will reverse. A wick, body, or group of swings can mark a different boundary depending on chart scale and timeframe.\n\n## Compare what is visible\nMark a possible zone before explaining it. Note repeated reactions, the direction price approaches from, and whether a completed candle closes beyond the area. A close through a zone may weaken the idea, while a brief wick alone may be ambiguous. This method helps describe evidence; it does not predict the next move.",

  },
  {
    "slug": "order-types-execution",
    "number": 5,
    "access": "premium",
    "title": "Order Types, Liquidity, and Slippage",
    "summary": "Compare market, limit, and stop orders, including fills, spread, slippage, and execution uncertainty.",
    "metaDescription": "Preview a Premium lesson on market, limit, and stop orders, spreads, liquidity, slippage, and fill uncertainty; compare execution outcomes without promising a price.",
    "preview": "## Orders are instructions, not guarantees\nA market order prioritizes execution at the available price. A limit order sets a price condition but may not fill. A stop order activates after its trigger is reached; a stop-limit also sets a limit and can remain unfilled.\n\n## What changes execution\nSpread, available liquidity, volatility, venue rules, and order size affect fills. Slippage is the gap between expected and actual execution. In a paper-trading example, compare intended and reported prices and note what the order type did and did not guarantee. This is educational, not a recommendation to use a specific order.",

  },
  {
    "slug": "indicators-in-context",
    "number": 6,
    "access": "premium",
    "title": "Indicators in Context",
    "summary": "Learn what moving averages, RSI, and volatility measures summarize, and why no indicator works alone.",
    "metaDescription": "Preview a Premium lesson on moving averages, RSI, and volatility: understand what each indicator measures, how context changes interpretation, and why signals can fail.",
    "preview": "## Understand the measurement first\nMoving averages summarize past prices; RSI compares recent gains and losses; volatility measures describe the size of price changes. These tools compress history and may lag or give misleading readings in a range or fast market.\n\n## Add context before interpretation\nState the instrument and timeframe, then compare an indicator with the visible price structure. An overbought or oversold reading is not a forecast or automatic entry. Write down what evidence would weaken the interpretation and avoid stacking several indicators that measure similar things.",

  },
  {
    "slug": "risk-and-position-sizing",
    "number": 7,
    "access": "premium",
    "title": "Risk Plans and Position Sizing",
    "summary": "Connect an invalidation idea to a hypothetical risk calculation without offering personal allocation advice.",
    "metaDescription": "Preview a Premium lesson on risk plans and position sizing: define invalidation, estimate hypothetical loss, and calculate size while accounting for fees and uncertainty.",
    "preview": "## Define the risk before sizing\nPosition sizing starts with a hypothetical amount you are prepared to lose and a price that would invalidate the chart idea. The distance between entry and that level determines per-unit risk; a simple estimate divides planned risk by risk per unit.\n\n## Include real-world friction\nFees, spread, slippage, contract multipliers, and currency conversion can change the result. A calculator can support arithmetic, but it cannot choose suitable risk for a person or guarantee a future loss. This preview explains the framework; Premium contains the complete lesson.",

  },
  {
    "slug": "backtesting-and-paper-trading",
    "number": 8,
    "access": "premium",
    "title": "Backtesting Without Overfitting",
    "summary": "Create clear rules, separate development from evaluation data, and account for costs and selection bias.",
    "metaDescription": "Preview a Premium lesson on backtesting and paper trading: write testable rules, separate development from evaluation data, and account for costs, hindsight bias, and overfitting.",
    "preview": "## Test rules, not memories\nA backtest asks how a written rule would have behaved on historical data. Define entry, exit, and invalidation conditions before reviewing results; otherwise it is easy to adapt rules to past outcomes.\n\n## Protect the evaluation\nKeep development and evaluation data separate, include fees and slippage, and watch for look-ahead, survivorship, and selection bias. A good historical result does not guarantee future performance. Paper trading can reveal execution and discipline issues before any real-world decision.",

  },
  {
    "slug": "trading-journal",
    "number": 9,
    "access": "premium",
    "title": "Build a Useful Trading Journal",
    "summary": "Use screenshots, hypotheses, context, and review notes to evaluate decision quality rather than one outcome.",
    "metaDescription": "Preview a Premium lesson on trading journals: record chart evidence, timeframe, hypothesis, risk, and review notes to learn from decisions rather than outcomes.",
    "preview": "## Record the decision process\nA useful journal captures the symbol, timeframe, chart screenshot, visible evidence, hypothesis, invalidation, and planned risk. After the outcome, add what changed and whether the original process followed the written rules.\n\n## Review patterns over time\nSeparate decision quality from a single winning or losing result. Note missing information, repeated mistakes, emotional pressure, and conditions where an idea was unclear. Protect private account data in screenshots. A journal supports learning; it cannot make a trading outcome certain.",

  },
  {
    "slug": "crypto-market-risks",
    "number": 10,
    "access": "premium",
    "title": "Crypto Market, Custody, and Platform Risks",
    "summary": "Separate market risk from custody, counterparty, technology, and operational risks in crypto.",
    "metaDescription": "Preview a Premium lesson on crypto risk, including market volatility, liquidity, custody, exchange counterparty exposure, technology, and operational security.",
    "preview": "## Separate the sources of crypto risk\nCrypto exposure can involve price volatility, thin liquidity, exchange or custodian failure, wallet mistakes, smart-contract bugs, network outages, and changing platform terms. Holding an asset and controlling its keys are different forms of exposure.\n\n## Ask what could fail\nCheck custody arrangements, withdrawal rules, liquidity, operational security, and the possibility that a platform or protocol becomes unavailable. Diversification or technical safeguards cannot remove all risk. This preview gives an educational framework, not investment or security advice.",

  },
  {
    "slug": "trading-psychology",
    "number": 11,
    "access": "premium",
    "title": "Decision Hygiene: FOMO, Loss-Chasing, and Breaks",
    "summary": "Recognize emotional pressure and use written rules, pauses, and review instead of impulsive decisions.",
    "metaDescription": "Preview a Premium lesson on trading psychology and decision habits: recognize FOMO and loss-chasing, use written rules and pauses, and review choices without overreacting to one result.",
    "preview": "## Notice pressure before it drives action\nFOMO can make a move feel urgent; loss-chasing can turn a previous loss into pressure for another trade. Fatigue, overconfidence, and selective memory can also distort how chart evidence is read.\n\n## Use a review routine\nWrite a hypothesis and invalidation level before acting, pause after a strong emotional reaction, and record whether a decision followed your rules. Review a series of decisions instead of drawing conclusions from one result. These habits support reflection; they do not guarantee discipline or profit.",

  }
];
const LESSON_BY_SLUG = new Map(LESSONS.map((lesson) => [lesson.slug, lesson]));
module.exports = { LESSONS, LESSON_BY_SLUG };
