"""Builds downloads/candletutor-chart-diagrams.zip: every pattern diagram as a PNG (2x size).

Usage: python3 scripts/build-diagrams.py   (needs node and `pip install cairosvg`)
"""
import json
import subprocess
import zipfile
from pathlib import Path

import cairosvg

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "downloads" / "candletutor-chart-diagrams.zip"
DUMP = """
const { patternSvg, PATTERNS } = require('./pattern-pages');
const { chartPatternSvg, CHART_PATTERNS } = require('./chart-pattern-pages');
const out = {};
for (const p of PATTERNS) {
  out[`candlestick-patterns/${p.slug}.png`] = patternSvg(p.slug, 'shape');
  out[`candlestick-patterns-on-a-chart/${p.slug}-on-a-chart.png`] = patternSvg(p.slug, 'context');
}
for (const p of CHART_PATTERNS) out[`chart-patterns/${p.slug}.png`] = chartPatternSvg(p.slug);
process.stdout.write(JSON.stringify(out));
"""
README = """CandleTutor chart diagrams
https://www.candletutor.com/free-resources

You are welcome to use these diagrams for free, including on your blog, course or
forum post, as long as you credit CandleTutor with a link. You can mark the link
as nofollow.

Example credit:
Diagram: <a href="https://www.candletutor.com/patterns">CandleTutor</a>

The candles are illustrations, not real market data. Educational material, not
investment advice.
"""


def main():
    svgs = json.loads(subprocess.run(["node", "-e", DUMP], cwd=ROOT, check=True, capture_output=True, text=True).stdout)
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as archive:
        archive.writestr("README.txt", README)
        for name, svg in svgs.items():
            archive.writestr(name, cairosvg.svg2png(bytestring=svg.encode("utf-8"), scale=2))
    print(f"{OUT.name}: {len(svgs)} diagrams, {OUT.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
