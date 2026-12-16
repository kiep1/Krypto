'use strict';
// Short explainer videos shown on pattern pages and guides.
// Files live in /videos as <id>.mp4 (720x1280) with a cover image <id>.jpg.
const { SITE_ORIGIN, escapeHtml } = require('./site-layout');

const UPLOADED = '2026-12-17';
const VIDEOS = {
  hammer: { title: 'The hammer candle explained', description: 'What a hammer candle shows, where it matters and why traders wait for confirmation.', seconds: 28 },
  'bullish-engulfing': { title: 'Bullish engulfing explained', description: 'How to spot a bullish engulfing pattern and what would confirm it.', seconds: 21 },
  doji: { title: 'The doji candle explained', description: 'What a doji says about buyers and sellers, and why the next candle matters.', seconds: 20 },
  'shooting-star': { title: 'The shooting star explained', description: 'What a long upper wick after an advance shows and what would confirm it.', seconds: 20 },
  'double-bottom': { title: 'The double bottom explained', description: 'Two lows at the same level, the neckline, and when the pattern is complete.', seconds: 21 },
  'bull-flag': { title: 'The bull flag explained', description: 'Why price drifting down after a strong move can be a pause and not a reversal.', seconds: 21 },
  'head-and-shoulders': { title: 'Head and shoulders explained', description: 'Three peaks, one neckline, and why the pattern needs a close below it.', seconds: 19 },
  'support-becomes-resistance': { title: 'When support becomes resistance', description: 'Why a broken support level often acts as resistance when price returns to it.', seconds: 21 },
  'one-percent-rule': { title: 'Risking 1% or 10% per trade', description: 'What ten losses in a row do to two accounts with different risk per trade.', seconds: 25 },
  'rsi-above-70': { title: 'RSI above 70 does not mean sell', description: 'Why an overbought RSI reading can last for a long time in a strong trend.', seconds: 23 },
  'golden-cross': { title: 'Why the golden cross is late', description: 'Moving averages follow price, so a crossover confirms a trend after it has started.', seconds: 21 },
  'zoom-out': { title: 'Zoom out before you decide', description: 'The same market can look bullish on a small chart and bearish on a larger one.', seconds: 19 }
};

// Nothing is downloaded until the visitor presses play: only the cover image loads.
function videoBox(id) {
  const video = VIDEOS[id];
  if (!video) return '';
  return `<figure class="video-box no-print"><video controls playsinline preload="none" width="720" height="1280" poster="/videos/${id}.jpg" aria-label="${escapeHtml(`Video: ${video.title}`)}"><source src="/videos/${id}.mp4" type="video/mp4"></video><figcaption><strong>${escapeHtml(video.title)}</strong> ${escapeHtml(video.description)} ${video.seconds} seconds, with sound and on-screen text.</figcaption></figure>`;
}

function videoSchema(id) {
  const video = VIDEOS[id];
  if (!video) return [];
  return [{ '@type': 'VideoObject', name: video.title, description: video.description, thumbnailUrl: `${SITE_ORIGIN}/videos/${id}.jpg`, contentUrl: `${SITE_ORIGIN}/videos/${id}.mp4`, uploadDate: UPLOADED, duration: `PT${video.seconds}S` }];
}

module.exports = { VIDEOS, videoBox, videoSchema };
