"""Candlestick pattern study for CandleTutor.

Detects 19 textbook candlestick patterns on daily bars and compares what happened
next with a matched baseline (same stock, same prior-trend context).

Data: one CSV per ticker (date,open,high,low,close,volume), e.g. built from the yearly files in
https://github.com/Pubmarks/datasets (data/stocks/<TICKER>/<YEAR>/ohlcv.csv).

Usage: python3 candlestick_pattern_study.py DATA_DIR OUT_JSON [START] [END]
Results are published at https://www.candletutor.com/research/do-candlestick-patterns-work
"""
import sys, glob, json, math, os
import numpy as np
import pandas as pd

DATA_DIR, OUT = sys.argv[1], sys.argv[2]
START = sys.argv[3] if len(sys.argv) > 3 else '2000-01-01'
END = sys.argv[4] if len(sys.argv) > 4 else '2100-01-01'        # opens before ~2000 are unreliable in this source (often equal to prior close)
HORIZONS = [1, 5, 10]
TREND_LOOKBACK = 5          # prior decline/rise measured over 5 sessions
SMA_LEN = 20

PATTERNS = [
    # slug, name, bias, context the pattern needs ('down', 'up', or None)
    ('doji', 'Doji', 'neutral', None),
    ('dragonfly-doji', 'Dragonfly doji', 'bullish', 'down'),
    ('gravestone-doji', 'Gravestone doji', 'bearish', 'up'),
    ('spinning-top', 'Spinning top', 'neutral', None),
    ('bullish-marubozu', 'Bullish marubozu', 'bullish', None),
    ('bearish-marubozu', 'Bearish marubozu', 'bearish', None),
    ('hammer', 'Hammer', 'bullish', 'down'),
    ('hanging-man', 'Hanging man', 'bearish', 'up'),
    ('inverted-hammer', 'Inverted hammer', 'bullish', 'down'),
    ('shooting-star', 'Shooting star', 'bearish', 'up'),
    ('bullish-engulfing', 'Bullish engulfing', 'bullish', 'down'),
    ('bearish-engulfing', 'Bearish engulfing', 'bearish', 'up'),
    ('bullish-harami', 'Bullish harami', 'bullish', 'down'),
    ('bearish-harami', 'Bearish harami', 'bearish', 'up'),
    ('piercing-line', 'Piercing line', 'bullish', 'down'),
    ('dark-cloud-cover', 'Dark cloud cover', 'bearish', 'up'),
    ('morning-star', 'Morning star', 'bullish', 'down'),
    ('evening-star', 'Evening star', 'bearish', 'up'),
    ('three-white-soldiers', 'Three white soldiers', 'bullish', 'down'),
    ('three-black-crows', 'Three black crows', 'bearish', 'up'),
]


def sh(a, k):
    """Value k bars earlier (NaN where unavailable)."""
    out = np.full_like(a, np.nan, dtype=float)
    out[k:] = a[:-k]
    return out


def detect(d):
    o, h, l, c = (d[x].to_numpy(float) for x in ('open', 'high', 'low', 'close'))
    rng = h - l
    body = np.abs(c - o)
    top, bot = np.maximum(o, c), np.minimum(o, c)
    upper, lower = h - top, bot - l
    bull, bear = c > o, c < o
    avg_body = pd.Series(body).shift(1).rolling(10).mean().to_numpy()
    sma = pd.Series(c).rolling(SMA_LEN).mean().to_numpy()
    valid = rng > 0
    # Trend context of the bars BEFORE the pattern starts (k = bars in pattern)
    def ctx(k):
        cl = sh(c, k)                    # close of the bar just before the pattern
        cl5 = sh(c, k + TREND_LOOKBACK)
        sm = sh(sma, k)
        down = (cl < cl5) & (cl < sm)
        up = (cl > cl5) & (cl > sm)
        return down, up
    down1, up1 = ctx(1)
    down2, up2 = ctx(2)
    down3, up3 = ctx(3)
    P = {}
    doji = valid & (body <= 0.1 * rng)
    P['doji'] = doji
    P['dragonfly-doji'] = doji & (upper <= 0.1 * rng) & (lower >= 0.6 * rng) & down1
    P['gravestone-doji'] = doji & (lower <= 0.1 * rng) & (upper >= 0.6 * rng) & up1
    P['spinning-top'] = valid & (body > 0.1 * rng) & (body <= 0.3 * rng) & (upper >= body) & (lower >= body)
    long_body = body > avg_body
    P['bullish-marubozu'] = valid & bull & (body >= 0.95 * rng) & long_body
    P['bearish-marubozu'] = valid & bear & (body >= 0.95 * rng) & long_body
    ham_shape = valid & (body <= 0.35 * rng) & (lower >= 2 * body) & (upper <= 0.1 * rng) & (body > 0.1 * rng)
    inv_shape = valid & (body <= 0.35 * rng) & (upper >= 2 * body) & (lower <= 0.1 * rng) & (body > 0.1 * rng)
    P['hammer'] = ham_shape & down1
    P['hanging-man'] = ham_shape & up1
    P['inverted-hammer'] = inv_shape & down1
    P['shooting-star'] = inv_shape & up1
    o1, c1, b1 = sh(o, 1), sh(c, 1), sh(body, 1)
    bull1, bear1 = c1 > o1, c1 < o1
    avg1 = sh(avg_body, 1)
    P['bullish-engulfing'] = valid & bear1 & bull & (o <= c1) & (c >= o1) & (body > b1) & down2
    P['bearish-engulfing'] = valid & bull1 & bear & (o >= c1) & (c <= o1) & (body > b1) & up2
    P['bullish-harami'] = valid & bear1 & (b1 > avg1) & (top <= o1) & (bot >= c1) & (body <= 0.5 * b1) & down2
    P['bearish-harami'] = valid & bull1 & (b1 > avg1) & (top <= c1) & (bot >= o1) & (body <= 0.5 * b1) & up2
    mid1 = (o1 + c1) / 2
    P['piercing-line'] = valid & bear1 & (b1 > avg1) & bull & (o < c1) & (c > mid1) & (c < o1) & down2
    P['dark-cloud-cover'] = valid & bull1 & (b1 > avg1) & bear & (o > c1) & (c < mid1) & (c > o1) & up2
    o2, c2, b2 = sh(o, 2), sh(c, 2), sh(body, 2)
    avg2 = sh(avg_body, 2)
    top1, bot1 = sh(top, 1), sh(bot, 1)
    P['morning-star'] = valid & (c2 < o2) & (b2 > avg2) & (b1 <= 0.3 * b2) & (top1 <= c2 + 0.1 * b2) & bull & (c > (o2 + c2) / 2) & down3
    P['evening-star'] = valid & (c2 > o2) & (b2 > avg2) & (b1 <= 0.3 * b2) & (bot1 >= c2 - 0.1 * b2) & bear & (c < (o2 + c2) / 2) & up3
    rng1, rng2 = sh(rng, 1), sh(rng, 2)
    s0 = bull & (body >= 0.5 * rng)
    s1 = (c1 > o1) & (b1 >= 0.5 * rng1)
    s2 = (c2 > o2) & (b2 >= 0.5 * rng2)
    P['three-white-soldiers'] = valid & s0 & s1 & s2 & (c > c1) & (c1 > c2) & (o > o1) & (o <= c1) & (o1 > o2) & (o1 <= c2) & down3
    k0 = bear & (body >= 0.5 * rng)
    k1 = (c1 < o1) & (b1 >= 0.5 * rng1)
    k2 = (c2 < o2) & (b2 >= 0.5 * rng2)
    P['three-black-crows'] = valid & k0 & k1 & k2 & (c < c1) & (c1 < c2) & (o < o1) & (o >= c1) & (o1 < o2) & (o1 >= c2) & up3
    return P, {'down1': down1, 'up1': up1, 'down2': down2, 'up2': up2, 'down3': down3, 'up3': up3}


def main():
    files = sorted(glob.glob(os.path.join(DATA_DIR, '*.csv')))
    occ = []          # one row per pattern occurrence
    conf = []         # confirmed occurrences, measured from the confirmation close
    base = []         # baseline stats per (ticker, context)
    total_bars = 0
    tickers = []
    for f in files:
        t = os.path.basename(f)[:-4]
        d = pd.read_csv(f, parse_dates=['date']).sort_values('date').reset_index(drop=True)
        d = d[(d.date >= START) & (d.date < END)].reset_index(drop=True)
        if len(d) < 300:
            continue
        tickers.append({'ticker': t, 'from': str(d.date.iloc[0].date()), 'to': str(d.date.iloc[-1].date()), 'bars': int(len(d))})
        total_bars += len(d)
        P, C = detect(d)
        c = d.close.to_numpy(float)
        fwd = {k: np.concatenate([c[k:] / c[:-k] - 1, np.full(k, np.nan)]) for k in HORIZONS}
        pattern_len = {'bullish-engulfing': 2, 'bearish-engulfing': 2, 'bullish-harami': 2, 'bearish-harami': 2,
                       'piercing-line': 2, 'dark-cloud-cover': 2, 'morning-star': 3, 'evening-star': 3,
                       'three-white-soldiers': 3, 'three-black-crows': 3}
        # Baselines: every bar, and bars in each trend context, per ticker
        ok = ~np.isnan(fwd[10])
        for name, mask in [('all', np.ones(len(c), bool))] + [(k, np.nan_to_num(v, nan=0).astype(bool)) for k, v in C.items()]:
            m = mask & ok
            row = {'ticker': t, 'ctx': name, 'n': int(m.sum())}
            for k in HORIZONS:
                r = fwd[k][m]
                row[f'up{k}'] = float((r > 0).mean())
                row[f'mean{k}'] = float(r.mean())
                row[f'abs{k}'] = float(np.abs(r).mean())
            base.append(row)
        h_, l_ = d.high.to_numpy(float), d.low.to_numpy(float)
        nxt_up = np.zeros(len(c), bool); nxt_up[:-1] = c[1:] > h_[:-1]     # next session closes above this bar's high
        nxt_dn = np.zeros(len(c), bool); nxt_dn[:-1] = c[1:] < l_[:-1]     # next session closes below this bar's low
        fwdc = {k: np.concatenate([fwd[k][1:], [np.nan]]) for k in HORIZONS}  # returns measured from the next close
        okc = ~np.isnan(fwdc[10])
        d1 = np.nan_to_num(C['down1'], nan=0).astype(bool); u1 = np.nan_to_num(C['up1'], nan=0).astype(bool)
        for cname, cm in [('ctl_up', d1 & nxt_up), ('ctl_dn', u1 & nxt_dn)]:
            m = cm & okc
            row = {'ticker': t, 'ctx': cname, 'n': int(m.sum())}
            for k in HORIZONS:
                r = fwdc[k][m]
                row[f'up{k}'] = float((r > 0).mean()); row[f'mean{k}'] = float(r.mean()); row[f'abs{k}'] = float(np.abs(r).mean())
            base.append(row)
        for slug, name, bias, need in PATTERNS:
            if bias in ('bullish', 'bearish') and need:
                cm = np.nan_to_num(P[slug], nan=0).astype(bool) & (nxt_up if bias == 'bullish' else nxt_dn) & okc
                for i in np.nonzero(cm)[0]:
                    conf.append({'ticker': t, 'pattern': slug, 'ctx': 'ctl_up' if bias == 'bullish' else 'ctl_dn', **{f'r{k}': float(fwdc[k][i]) for k in HORIZONS}})
            m = np.nan_to_num(P[slug], nan=0).astype(bool) & ok
            idx = np.nonzero(m)[0]
            L = pattern_len.get(slug, 1)
            ctx = 'all' if need is None else f'{need}{L}'
            for i in idx:
                occ.append({'ticker': t, 'pattern': slug, 'ctx': ctx, 'date': str(d.date.iloc[i].date()),
                            **{f'r{k}': float(fwd[k][i]) for k in HORIZONS}})
    occ = pd.DataFrame(occ)
    conf = pd.DataFrame(conf)
    base = pd.DataFrame(base).set_index(['ticker', 'ctx'])
    results = []
    for slug, name, bias, need in PATTERNS:
        g = occ[occ.pattern == slug]
        n = len(g)
        res = {'slug': slug, 'name': name, 'bias': bias, 'n': n, 'tickers': int(g.ticker.nunique()) if n else 0}
        if n == 0:
            results.append(res); continue
        res['per_year'] = round(n / (total_bars / 252) * 1, 2)  # occurrences per 1 stock-year
        for k in HORIZONS:
            r = g[f'r{k}'].to_numpy()
            b_ctx = np.array([base.loc[(t, c), f'up{k}'] for t, c in zip(g.ticker, g.ctx)])
            b_all = np.array([base.loc[(t, 'all'), f'up{k}'] for t in g.ticker])
            m_ctx = np.array([base.loc[(t, c), f'mean{k}'] for t, c in zip(g.ticker, g.ctx)])
            a_ctx = np.array([base.loc[(t, c), f'abs{k}'] for t, c in zip(g.ticker, g.ctx)])
            up = float((r > 0).mean())
            if bias == 'bearish':
                hit, exp_ctx, exp_all = float((r < 0).mean()), float((1 - b_ctx).mean()), float((1 - b_all).mean())
            else:
                hit, exp_ctx, exp_all = up, float(b_ctx.mean()), float(b_all.mean())
            # z-test of the hit rate against the matched expected rate (variance from expected proportions)
            var = float((b_ctx * (1 - b_ctx)).sum()) / n ** 2
            z = (hit - exp_ctx) / math.sqrt(var) if var > 0 else 0.0
            se = math.sqrt(hit * (1 - hit) / n)
            res[f'h{k}'] = {
                'hit': round(hit, 4), 'hit_lo': round(hit - 1.96 * se, 4), 'hit_hi': round(hit + 1.96 * se, 4),
                'expected_same_context': round(exp_ctx, 4), 'expected_all_days': round(exp_all, 4),
                'edge_pp': round((hit - exp_ctx) * 100, 2), 'z': round(z, 2),
                'mean_ret': round(float(r.mean()) * 100, 3), 'mean_ret_baseline': round(float(m_ctx.mean()) * 100, 3),
                'excess_ret': round(float((r - m_ctx).mean()) * 100, 3),
                'abs_move': round(float(np.abs(r).mean()) * 100, 3), 'abs_move_baseline': round(float(a_ctx.mean()) * 100, 3),
            }
        gc = conf[conf.pattern == slug] if len(conf) else conf
        if bias in ('bullish', 'bearish') and need and len(gc):
            r = gc['r5'].to_numpy()
            b = np.array([base.loc[(t, c), 'up5'] for t, c in zip(gc.ticker, gc.ctx)])
            hit = float((r > 0).mean()) if bias == 'bullish' else float((r < 0).mean())
            exp = float(b.mean()) if bias == 'bullish' else float((1 - b).mean())
            var = float((b * (1 - b)).sum()) / len(gc) ** 2
            res['confirmed_h5'] = {'n': int(len(gc)), 'hit': round(hit, 4), 'expected_control': round(exp, 4), 'edge_pp': round((hit - exp) * 100, 2), 'z': round((hit - exp) / math.sqrt(var), 2) if var > 0 else 0.0}
        results.append(res)
    out = {'start': START, 'tickers': tickers, 'total_bars': int(total_bars), 'horizons': HORIZONS,
           'trend_rule': f'Down context: the close before the pattern is below the close {TREND_LOOKBACK} sessions earlier and below its {SMA_LEN}-day simple moving average (up context mirrored).',
           'results': results}
    with open(OUT, 'w') as fh:
        json.dump(out, fh, indent=1)
    occ.to_csv(OUT.replace('.json', '-occurrences.csv'), index=False)
    print(f'{len(tickers)} tickers, {total_bars} bars, {len(occ)} occurrences')
    print(f"{'pattern':24s} {'n':>6s} {'hit5':>6s} {'exp5':>6s} {'edge':>6s} {'z':>6s} {'hit10':>6s} {'exp10':>6s} {'xret5':>7s}")
    for r in results:
        if not r['n']:
            print(f"{r['name']:24s} {0:6d}"); continue
        a, b = r['h5'], r['h10']
        cf = r.get('confirmed_h5')
        cs = f" | conf n={cf['n']} hit={cf['hit']*100:.1f} ctl={cf['expected_control']*100:.1f} edge={cf['edge_pp']:.1f} z={cf['z']}" if cf else ''
        print(f"{r['name']:24s} {r['n']:6d} {a['hit']*100:6.1f} {a['expected_same_context']*100:6.1f} {a['edge_pp']:6.1f} {a['z']:6.2f} {b['hit']*100:6.1f} {b['expected_same_context']*100:6.1f} {a['excess_ret']:7.3f}{cs}")


main()
