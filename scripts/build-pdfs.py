"""Builds the printable cheat sheet PDFs and their preview images.

Output:
  downloads/candlestick-patterns-cheat-sheet.pdf
  downloads/chart-patterns-cheat-sheet.pdf
  img/candlestick-patterns-pdf-preview.jpg
  img/chart-patterns-pdf-preview.jpg
  downloads/pdfs.json (page counts and preview sizes read by site-layout.js)

Usage: python3 scripts/build-pdfs.py
Needs node, Python Playwright with Chromium, pdftoppm and Pillow. Run it again after changing
pattern data or diagrams, and commit the results.
"""
import html
import json
import subprocess
import tempfile
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://www.candletutor.com"
UPDATED = "December 2026"

DUMP = """
const fs = require('node:fs');
const { patternSvg, PATTERNS, SHORT, BIAS_LABEL, CATEGORY_HEADING } = require('./pattern-pages');
const { chartPatternSvg, CHART_PATTERNS, TYPE_LABEL, BIAS_LABEL: CHART_BIAS } = require('./chart-pattern-pages');
process.stdout.write(JSON.stringify({
  anatomy: fs.readFileSync('img/candlestick-anatomy.svg', 'utf8'),
  categories: CATEGORY_HEADING,
  candles: PATTERNS.map((p) => ({ slug: p.slug, name: p.name, category: p.category, bias: p.bias, biasLabel: BIAS_LABEL[p.bias],
    short: SHORT[p.slug], rules: p.rules, confirmation: p.confirmation, invalidation: p.invalidation,
    shape: patternSvg(p.slug, 'shape'), context: patternSvg(p.slug, 'context') })),
  charts: CHART_PATTERNS.map((p) => ({ slug: p.slug, name: p.name, type: p.type, typeLabel: TYPE_LABEL[p.type], bias: p.bias,
    biasLabel: CHART_BIAS[p.bias], rules: p.rules, confirmation: p.confirmation, invalidation: p.invalidation, svg: chartPatternSvg(p.slug) }))
}));
"""

# Dark site palette -> print palette.
PRINT_COLORS = {
    "#0d1322": "#f6f7fb", "#1c2538": "#e2e6ee", "#98a3b9": "#5d6678", "#70f0c0": "#0f9d6e",
    "#ff718b": "#d93a55", "rgba(169,155,255,0.13)": "rgba(91,72,201,0.10)", "#a99bff": "#5b48c9",
    "#4d5a76": "#9aa2b3", "#ffd166": "#c48a00", "#e8edf7": "#1b2230", "#c9c1ff": "#4a3ab0",
    "#5f6b83": "#9aa2b3", "#dce2ef": "#2a3344", "#8f9bb5": "#5d6678",
}


def light(svg):
    for dark, printed in PRINT_COLORS.items():
        svg = svg.replace(dark, printed).replace(dark.upper(), printed)
    return svg


def esc(text):
    return html.escape(text, quote=True)


def fit(svg):
    """Let an inline SVG scale to its box."""
    return svg.replace("<svg ", '<svg preserveAspectRatio="xMidYMid meet" ', 1)


CSS = """
@font-face { font-family: 'DM Sans'; src: url('../fonts/dm-sans-latin-wght-normal.woff2') format('woff2'); font-weight: 100 1000; }
@font-face { font-family: 'Space Grotesk'; src: url('../fonts/space-grotesk-latin-wght-normal.woff2') format('woff2'); font-weight: 300 700; }
@page { size: A4; margin: 13mm 13mm 15mm; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font: 9.2pt/1.42 'DM Sans', Arial, sans-serif; color: #1b2230; }
a { color: #4a3ab0; text-decoration: none; }
h1, h2, h3 { font-family: 'Space Grotesk', Arial, sans-serif; margin: 0; }
.page { break-after: page; }
.page:last-child { break-after: auto; }
.brand { display: flex; align-items: center; gap: 8px; font: 700 11pt 'Space Grotesk', sans-serif; color: #1b2230; }
.brand i { width: 18px; height: 18px; border-radius: 5px; background: #0f9d6e; display: inline-block; }
.cover h1 { font-size: 27pt; line-height: 1.1; margin: 14mm 0 4mm; letter-spacing: -0.5px; }
.cover .lede { font-size: 11.5pt; color: #3d4657; max-width: 150mm; margin: 0 0 8mm; }
.meta { color: #5d6678; font-size: 8.6pt; }
.cover h2 { font-size: 13pt; margin: 7mm 0 3mm; }
.anatomy { display: flex; gap: 7mm; align-items: center; }
.anatomy svg { width: 92mm; height: auto; border-radius: 8px; flex: none; }
.anatomy ul, .steps { margin: 0; padding-left: 4.5mm; }
.anatomy li, .steps li { margin-bottom: 1.6mm; }
.legend { display: flex; flex-wrap: wrap; gap: 2mm 4mm; margin-top: 2mm; }
.bias { display: inline-block; padding: 0.6mm 2.2mm; border-radius: 99px; font-size: 7.6pt; font-weight: 700; white-space: nowrap; }
.bias.bullish { background: #e2f6ee; color: #0b7a55; }
.bias.bearish { background: #fbe5e9; color: #b42a43; }
.bias.indecision, .bias.neutral { background: #ecebfb; color: #4a3ab0; }
.bias.continuation { background: #fff3d6; color: #8a6100; }
.contents { margin-top: 7mm; border-top: 1px solid #e2e6ee; padding-top: 4mm; color: #3d4657; }
.summary h1 { font-size: 17pt; margin: 0 0 1.5mm; }
.summary .sub { color: #5d6678; margin: 0 0 4mm; }
.grid { display: grid; gap: 2.6mm; }
.grid.c4 { grid-template-columns: repeat(4, 1fr); }
.grid.c3h { grid-template-columns: repeat(3, 1fr); gap: 2.2mm; }
.grid.c3h .cell { display: flex; gap: 2.4mm; align-items: center; padding: 1.8mm; }
.grid.c3h .cell svg { width: 18mm; height: 22mm; flex: none; }
.grid.c3h .cell strong { margin-top: 0; }
.short-links { margin-top: 3mm; padding: 3mm 4mm; border: 1px solid #e2e6ee; border-radius: 8px; font-size: 8.4pt; color: #3d4657; }
.grid.c3 { grid-template-columns: repeat(3, 1fr); }
.cell { border: 1px solid #e2e6ee; border-radius: 7px; padding: 2mm; break-inside: avoid; }
.cell svg { width: 100%; height: 25mm; display: block; border-radius: 5px; }
.grid.c3 .cell svg { height: 37mm; }
.grid.c4 .cell svg.chart { height: 27mm; }
.cover-grid { margin-bottom: 4mm; }
.cell strong { display: block; font: 700 9.4pt 'Space Grotesk', sans-serif; margin: 1.4mm 0 0.8mm; }
.cell small { display: block; color: #3d4657; font-size: 7.6pt; line-height: 1.35; margin-top: 1mm; }
.group-title { font: 700 8pt 'DM Sans', sans-serif; letter-spacing: 1.2px; text-transform: uppercase; color: #5d6678; margin: 3.4mm 0 1.6mm; }
.group-title:first-of-type { margin-top: 0; }
.card { height: 131mm; border: 1px solid #e2e6ee; border-radius: 9px; padding: 4.5mm 5mm; margin-bottom: 4mm; break-inside: avoid; display: flex; flex-direction: column; overflow: hidden; }
.card:last-child { margin-bottom: 0; }
.card header { display: flex; align-items: center; gap: 3mm; margin-bottom: 3mm; }
.card header h2 { font-size: 15pt; }
.card .kind { margin-left: auto; color: #5d6678; font-size: 8pt; }
.figs { display: flex; gap: 3mm; margin-bottom: 3.4mm; }
.figs figure { margin: 0; }
.figs svg { width: 100%; height: 100%; display: block; border-radius: 6px; }
.figs figcaption { color: #5d6678; font-size: 7.4pt; margin-top: 0.8mm; }
.f-shape { width: 46mm; height: 42mm; }
.f-context { flex: 1; height: 42mm; }
.cols { display: grid; grid-template-columns: 1.08fr 1fr; gap: 5mm; flex: 1; }
.cols h3 { font-size: 9.4pt; margin: 0 0 1.2mm; }
.cols h3 + p, .cols ul { margin: 0 0 2.6mm; }
.cols ul { padding-left: 4mm; }
.cols li { margin-bottom: 0.9mm; }
.more { margin: 2mm 0 0; padding-top: 2mm; border-top: 1px solid #eef0f5; font-size: 8pt; color: #5d6678; }
.chart-card .figs { gap: 5mm; }
.chart-card .f-chart { width: 84mm; height: 56mm; flex: none; }
.chart-card .side { flex: 1; }
.chart-card .side ul { padding-left: 4mm; margin: 0; }
.chart-card .side li { margin-bottom: 1mm; }
.chart-card .cols { grid-template-columns: 1fr 1fr; }
.closing { border: 1px solid #e2e6ee; border-radius: 9px; padding: 5mm; }
.closing h2 { font-size: 13pt; margin-bottom: 2mm; }
.closing ul { margin: 2mm 0 3mm; padding-left: 4.5mm; }
.closing li { margin-bottom: 1.4mm; }
.disclaimer { color: #5d6678; font-size: 7.8pt; margin-top: 3mm; }
"""

FOOTER = """<div style="font: 7pt Arial, sans-serif; color: #8a93a6; width: 100%; padding: 0 13mm; display: flex; justify-content: space-between;">
<span>{label} · Free from candletutor.com · Educational, not investment advice</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>"""


def bias_tag(cls, label):
    return f'<span class="bias {esc(cls)}">{esc(label)}</span>'


def link(path):
    return f'<a href="{SITE}{path}">candletutor.com{path}</a>'


def candle_card(p, kind):
    rules = "".join(f"<li>{esc(r)}</li>" for r in p["rules"])
    return f"""<article class="card">
  <header><h2>{esc(p['name'])}</h2>{bias_tag(p['bias'], p['biasLabel'])}<span class="kind">{esc(kind)}</span></header>
  <div class="figs"><figure class="f-shape">{fit(light(p['shape']))}<figcaption>The shape</figcaption></figure><figure class="f-context">{fit(light(p['context']))}<figcaption>On a chart, after the move that came before it (illustration, not market data)</figcaption></figure></div>
  <div class="cols"><div><h3>How to spot it</h3><ul>{rules}</ul></div><div><h3>What confirms it</h3><p>{esc(p['confirmation'])}</p><h3>When it fails</h3><p>{esc(p['invalidation'])}</p></div></div>
  <p class="more">Full guide with an example and common mistakes: {link('/patterns/' + p['slug'])}</p>
</article>"""


def chart_card(p):
    rules = "".join(f"<li>{esc(r)}</li>" for r in p["rules"])
    return f"""<article class="card chart-card">
  <header><h2>{esc(p['name'])}</h2>{bias_tag(p['bias'], p['biasLabel'])}<span class="kind">{esc(p['typeLabel'])}</span></header>
  <div class="figs"><figure class="f-chart">{fit(light(p['svg']))}</figure><div class="side"><h3>How to spot it</h3><ul>{rules}</ul></div></div>
  <div class="cols"><div><h3>What confirms it</h3><p>{esc(p['confirmation'])}</p></div><div><h3>When it fails</h3><p>{esc(p['invalidation'])}</p></div></div>
  <p class="more">Full guide with the measured target and common mistakes: {link('/chart-patterns/' + p['slug'])}</p>
</article>"""


def pages_of(cards, per_page=2):
    return "".join(f'<section class="page">{"".join(cards[i:i + per_page])}</section>' for i in range(0, len(cards), per_page))


def closing(other_pdf):
    return f"""<div class="closing">
  <h2>Keep practicing</h2>
  <p>Recognizing a shape in a diagram is the first step. On a real chart, the trend before the pattern, the level it forms at and the candles after it decide what it means.</p>
  <ul>
    <li><strong>Test yourself:</strong> the free candlestick pattern quiz, {link('/patterns/quiz')}</li>
    <li><strong>{esc(other_pdf[0])}:</strong> {link(other_pdf[1])}</li>
    <li><strong>Use these diagrams</strong> in your notes, course or blog post: {link('/free-resources')}</li>
    <li><strong>Check a real chart:</strong> upload a screenshot to the CandleTutor analyzer, {link('/')}</li>
  </ul>
  <p class="disclaimer">This PDF is educational and is not investment advice. Patterns describe past price behavior and can fail; nothing in it predicts what a market will do next. Diagrams are illustrations, not real market data. Free to share unchanged. © CandleTutor, {UPDATED}.</p>
</div>"""


def candlestick_html(data):
    candles = data["candles"]
    order = ["single", "double", "triple"]
    kind = {"single": "One candle", "double": "Two candles", "triple": "Three candles"}
    groups = "".join(
        f'<div class="group-title">{esc(data["categories"][c])}</div><div class="grid c3h">'
        + "".join(f'<div class="cell">{fit(light(p["shape"]))}<div><strong>{esc(p["name"])}</strong>{bias_tag(p["bias"], p["biasLabel"])}<small>{esc(p["short"])}</small></div></div>' for p in candles if p["category"] == c)
        + "</div>"
        for c in order
    )
    cards = [candle_card(p, kind[p["category"]]) for c in order for p in candles if p["category"] == c]
    if len(cards) % 2:
        cards.append(closing(("Chart patterns PDF", "/chart-patterns/cheat-sheet")))
        tail = ""
    else:
        tail = f'<section class="page">{closing(("Chart patterns PDF", "/chart-patterns/cheat-sheet"))}</section>'
    return f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Candlestick Patterns Cheat Sheet (PDF) – CandleTutor</title><style>{CSS}</style></head><body>
<section class="page cover">
  <div class="brand"><i></i>CandleTutor</div>
  <h1>Candlestick Patterns<br>Cheat Sheet</h1>
  <p class="lede">{len(candles)} common candlestick patterns with diagrams, the rules to spot each one, what confirms it and what proves it wrong.</p>
  <p class="meta">Free PDF · {UPDATED} · {link('/patterns/cheat-sheet')}</p>
  <h2>How to read a candle</h2>
  <div class="anatomy">{fit(light(data['anatomy']))}<ul>
    <li><strong>Body:</strong> the range between the open and the close.</li>
    <li><strong>Green</strong> candles closed above their open, <strong>red</strong> ones closed below it.</li>
    <li><strong>Wicks</strong> show the highest and lowest prices of the period.</li>
    <li>Each candle can be a minute, an hour, a day or a week. The rules are the same.</li>
  </ul></div>
  <h2>Before you trust a pattern</h2>
  <ol class="steps">
    <li><strong>Describe the context first.</strong> Is price rising, falling or moving sideways? A reversal pattern needs a move to reverse.</li>
    <li><strong>Check the location.</strong> Patterns at levels price has respected before carry more information.</li>
    <li><strong>Wait for the candle to close.</strong> Wicks and bodies can change until the period ends.</li>
    <li><strong>Decide what proves you wrong</strong> before acting, not after.</li>
  </ol>
  <div class="legend">{bias_tag('bullish', 'Bullish reversal')}{bias_tag('bearish', 'Bearish reversal')}{bias_tag('indecision', 'Indecision')}{bias_tag('continuation', 'Strength / continuation')}</div>
  <p class="contents"><strong>Inside:</strong> page 2 has all {len(candles)} patterns on one page. From page 3, each pattern has its own card: one-candle, two-candle and three-candle patterns, with a link to the full guide.</p>
</section>
<section class="page summary">
  <h1>All {len(candles)} candlestick patterns on one page</h1>
  <p class="sub">The shape of each pattern and its key rule. Details on the following pages.</p>
  {groups}
</section>
{pages_of(cards)}{tail}
</body></html>"""


def chart_html(data):
    charts = data["charts"]
    cells = "".join(f'<div class="cell">{fit(light(p["svg"])).replace("<svg ", '<svg class="chart" ', 1)}<strong>{esc(p["name"])}</strong>{bias_tag(p["bias"], p["biasLabel"])} <span class="meta">{esc(p["typeLabel"])}</span><small>{esc(p["rules"][1] if len(p["rules"]) > 1 else p["rules"][0])}</small></div>' for p in charts)
    cards = [chart_card(p) for t in ("reversal", "continuation") for p in charts if p["type"] == t]
    end = closing(("Candlestick patterns PDF", "/patterns/cheat-sheet"))
    on_cover = ""
    if len(cards) % 2:
        cards.append(end)
    else:
        on_cover = (f'<p class="short-links"><strong>Keep practicing:</strong> the free quiz at {link("/patterns/quiz")}, the candlestick patterns PDF at {link("/patterns/cheat-sheet")} and free diagrams at {link("/free-resources")}. '
                    'This PDF is educational and is not investment advice; patterns can fail, and the diagrams are illustrations, not market data. Free to share unchanged.</p>')
    return f"""<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Chart Patterns Cheat Sheet (PDF) – CandleTutor</title><style>{CSS}</style></head><body>
<section class="page cover summary">
  <div class="brand"><i></i>CandleTutor</div>
  <h1 style="font-size:23pt;margin:8mm 0 2mm">Chart Patterns Cheat Sheet</h1>
  <p class="sub">{len(charts)} classic chart patterns with the lines to draw, what confirms each one and what proves it wrong. Free PDF · {UPDATED} · {link('/chart-patterns/cheat-sheet')}</p>
  <p class="sub">The yellow circle marks confirmation: a close beyond the line. The dotted yellow line is the measured target that many traders use as a rough guide, not a promise.</p>
  <div class="grid c4 cover-grid">{cells}</div>
  {on_cover}
</section>
{pages_of(cards)}
</body></html>"""


def render(page, html_text, out, label, tmp):
    src = ROOT / "scripts" / f".{out.stem}.html"  # next to ../fonts, so the font URLs resolve
    src.write_text(html_text, encoding="utf-8")
    try:
        page.goto(src.as_uri())
        page.wait_for_timeout(400)
        page.pdf(path=str(out), format="A4", print_background=True, prefer_css_page_size=True,
                 display_header_footer=True, header_template="<span></span>", footer_template=FOOTER.format(label=label))
    finally:
        src.unlink()
    # Preview image: the one-page summary next to a pattern card.
    subprocess.run(["pdftoppm", "-f", "2", "-l", "3", "-r", "70", "-jpeg", str(out), str(tmp / out.stem)], check=True)
    if out.stem.startswith("chart"):
        subprocess.run(["pdftoppm", "-f", "1", "-l", "1", "-r", "70", "-jpeg", str(out), str(tmp / (out.stem + "-cover"))], check=True)
        shots = sorted(tmp.glob(out.stem + "-cover*.jpg")) + sorted(tmp.glob(out.stem + "-[0-9]*.jpg"))[:1]
    else:
        shots = sorted(tmp.glob(out.stem + "-[0-9]*.jpg"))[:2]
    images = [Image.open(s).convert("RGB") for s in shots]
    gap = 24
    canvas = Image.new("RGB", (sum(i.width for i in images) + gap * (len(images) + 1), max(i.height for i in images) + gap * 2), (16, 22, 38))
    x = gap
    for image in images:
        canvas.paste(image, (x, gap))
        x += image.width + gap
    preview = ROOT / "img" / out.name.replace("-cheat-sheet.pdf", "-pdf-preview.jpg")
    canvas.save(preview, quality=78, optimize=True)
    return preview


def main():
    data = json.loads(subprocess.run(["node", "-e", DUMP], cwd=ROOT, check=True, capture_output=True, text=True).stdout)
    jobs = [
        (candlestick_html(data), ROOT / "downloads" / "candlestick-patterns-cheat-sheet.pdf", "Candlestick patterns cheat sheet"),
        (chart_html(data), ROOT / "downloads" / "chart-patterns-cheat-sheet.pdf", "Chart patterns cheat sheet"),
    ]
    info = {}
    with sync_playwright() as p, tempfile.TemporaryDirectory() as tmp:
        browser = p.chromium.launch()
        page = browser.new_page()
        for html_text, out, label in jobs:
            preview = render(page, html_text, out, label, Path(tmp))
            pages = subprocess.run(["qpdf", "--show-npages", str(out)], capture_output=True, text=True).stdout.strip()
            print(f"{out.name}: {pages} pages, {out.stat().st_size // 1024} KB; {preview.name}: {preview.stat().st_size // 1024} KB")
            with Image.open(preview) as image:
                info[out.name] = {"pages": int(pages), "kb": out.stat().st_size // 1024, "preview": preview.name, "width": image.width, "height": image.height}
        browser.close()
    (ROOT / "downloads" / "pdfs.json").write_text(json.dumps(info, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
