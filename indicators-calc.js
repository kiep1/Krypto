'use strict';

// Deterministic sample data and standard indicator formulas used to draw the indicator charts.
// Everything is computed here, so every line in a chart matches the formula described on its page.

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Daily-style sample series: range, advance, range, decline, recovery.
function sampleSeries(seed = 7, length = 150) {
  const random = mulberry32(seed);
  const drift = (i) => (i < 30 ? 0 : i < 70 ? 0.55 : i < 90 ? 0 : i < 125 ? -0.6 : 0.25);
  const bars = [];
  let close = 100;
  for (let i = 0; i < length; i += 1) {
    const open = close + (random() - 0.5) * 0.6;
    const move = drift(i) + (random() - 0.5) * 2.4;
    close = Math.max(20, open + move);
    const high = Math.max(open, close) + random() * 1.3;
    const low = Math.min(open, close) - random() * 1.3;
    const trending = drift(i) !== 0;
    const volume = Math.round((trending ? 1300 : 900) * (0.6 + random()) * (Math.abs(move) > 1.2 ? 1.5 : 1));
    bars.push({ open, high, low, close, volume });
  }
  return bars;
}

// Intraday-style sample: one session of 5-minute bars, for VWAP.
function intradaySeries(seed = 11, length = 78) {
  const random = mulberry32(seed);
  const bars = [];
  let close = 50;
  for (let i = 0; i < length; i += 1) {
    const open = close + (random() - 0.5) * 0.08;
    const drift = i < 20 ? 0.06 : i < 45 ? -0.045 : 0.02;
    close = open + drift + (random() - 0.5) * 0.32;
    const high = Math.max(open, close) + random() * 0.14;
    const low = Math.min(open, close) - random() * 0.14;
    const session = 1.6 - Math.sin((i / (length - 1)) * Math.PI) * 0.9; // heavier volume at open and close
    bars.push({ open, high, low, close, volume: Math.round(1000 * session * (0.6 + random())) });
  }
  return bars;
}

const sma = (values, period) => values.map((_, i) => {
  if (i < period - 1 || values.slice(i - period + 1, i + 1).some((v) => v == null)) return null;
  return values.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0) / period;
});

function ema(values, period) {
  const out = new Array(values.length).fill(null);
  const k = 2 / (period + 1);
  let start = values.findIndex((v) => v != null);
  if (start < 0 || start + period > values.length) return out;
  let prev = values.slice(start, start + period).reduce((a, b) => a + b, 0) / period;
  out[start + period - 1] = prev;
  for (let i = start + period; i < values.length; i += 1) {
    prev = values[i] * k + prev * (1 - k);
    out[i] = prev;
  }
  return out;
}

// Wilder's smoothing (used by ATR and ADX): first value = simple average, then (prev*(n-1)+x)/n.
function wilder(values, period, startIndex = 0) {
  const out = new Array(values.length).fill(null);
  if (startIndex + period > values.length) return out;
  let prev = values.slice(startIndex, startIndex + period).reduce((a, b) => a + b, 0) / period;
  out[startIndex + period - 1] = prev;
  for (let i = startIndex + period; i < values.length; i += 1) {
    prev = (prev * (period - 1) + values[i]) / period;
    out[i] = prev;
  }
  return out;
}

function macd(bars, fast = 12, slow = 26, signal = 9) {
  const closes = bars.map((b) => b.close);
  const fastEma = ema(closes, fast);
  const slowEma = ema(closes, slow);
  const line = closes.map((_, i) => (fastEma[i] != null && slowEma[i] != null ? fastEma[i] - slowEma[i] : null));
  const signalLine = ema(line, signal);
  const histogram = line.map((v, i) => (v != null && signalLine[i] != null ? v - signalLine[i] : null));
  return { line, signal: signalLine, histogram };
}

function bollinger(bars, period = 20, mult = 2) {
  const closes = bars.map((b) => b.close);
  const middle = sma(closes, period);
  const upper = [];
  const lower = [];
  closes.forEach((_, i) => {
    if (middle[i] == null) { upper.push(null); lower.push(null); return; }
    const slice = closes.slice(i - period + 1, i + 1);
    const sd = Math.sqrt(slice.reduce((acc, v) => acc + (v - middle[i]) ** 2, 0) / period);
    upper.push(middle[i] + mult * sd);
    lower.push(middle[i] - mult * sd);
  });
  return { middle, upper, lower };
}

function stochastic(bars, period = 14, smooth = 3) {
  const k = bars.map((bar, i) => {
    if (i < period - 1) return null;
    const window = bars.slice(i - period + 1, i + 1);
    const hh = Math.max(...window.map((b) => b.high));
    const ll = Math.min(...window.map((b) => b.low));
    return hh === ll ? 50 : ((bar.close - ll) / (hh - ll)) * 100;
  });
  return { k, d: sma(k, smooth) };
}

function trueRange(bars) {
  return bars.map((bar, i) => (i === 0 ? bar.high - bar.low : Math.max(bar.high - bar.low, Math.abs(bar.high - bars[i - 1].close), Math.abs(bar.low - bars[i - 1].close))));
}

function atr(bars, period = 14) {
  return wilder(trueRange(bars), period, 1);
}

function adx(bars, period = 14) {
  const tr = trueRange(bars);
  const plusDM = bars.map((bar, i) => {
    if (i === 0) return 0;
    const up = bar.high - bars[i - 1].high;
    const down = bars[i - 1].low - bar.low;
    return up > down && up > 0 ? up : 0;
  });
  const minusDM = bars.map((bar, i) => {
    if (i === 0) return 0;
    const up = bar.high - bars[i - 1].high;
    const down = bars[i - 1].low - bar.low;
    return down > up && down > 0 ? down : 0;
  });
  const sTR = wilder(tr, period, 1);
  const sPlus = wilder(plusDM, period, 1);
  const sMinus = wilder(minusDM, period, 1);
  const plusDI = sTR.map((v, i) => (v ? (sPlus[i] / v) * 100 : null));
  const minusDI = sTR.map((v, i) => (v ? (sMinus[i] / v) * 100 : null));
  const dx = plusDI.map((p, i) => (p == null || minusDI[i] == null || p + minusDI[i] === 0 ? null : (Math.abs(p - minusDI[i]) / (p + minusDI[i])) * 100));
  const firstDx = dx.findIndex((v) => v != null);
  const adxLine = wilder(dx.map((v) => v ?? 0), period, firstDx);
  return { adx: adxLine, plusDI, minusDI };
}

function obv(bars) {
  let total = 0;
  return bars.map((bar, i) => {
    if (i > 0) {
      if (bar.close > bars[i - 1].close) total += bar.volume;
      else if (bar.close < bars[i - 1].close) total -= bar.volume;
    }
    return total;
  });
}

function vwap(bars) {
  let pv = 0;
  let vol = 0;
  return bars.map((bar) => {
    const typical = (bar.high + bar.low + bar.close) / 3;
    pv += typical * bar.volume;
    vol += bar.volume;
    return pv / vol;
  });
}

function fibonacci(bars, from, to) {
  const lows = bars.slice(from, to + 1).map((b) => b.low);
  const highs = bars.slice(from, to + 1).map((b) => b.high);
  const low = Math.min(...lows);
  const high = Math.max(...highs);
  const lowIndex = from + lows.indexOf(low);
  const highIndex = from + highs.indexOf(high);
  const ratios = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
  return { low, high, lowIndex, highIndex, levels: ratios.map((r) => ({ ratio: r, price: high - (high - low) * r })) };
}

module.exports = { sampleSeries, intradaySeries, sma, ema, wilder, macd, bollinger, stochastic, trueRange, atr, adx, obv, vwap, fibonacci };
