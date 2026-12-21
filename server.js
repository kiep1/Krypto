require('dotenv').config();
const express = require('express');
const multer = require('multer');
const rateLimit = require('express-rate-limit');
const OpenAI = require('openai');
const path = require('path');
const fs = require('node:fs');
const { LESSON_BY_SLUG, LESSONS } = require('./lessons');
const membership = require('./membership');
const { registerPatternRoutes, patternOfTheDaySection } = require('./pattern-pages');
const { registerChartPatternRoutes } = require('./chart-pattern-pages');
const { registerFreeResourcesRoute } = require('./free-resources-page');
const { registerToolRoutes } = require('./tool-pages');
const { registerIndicatorRoutes } = require('./indicator-pages');
const { registerIndexNowKey, submitChangedUrls } = require('./indexnow');

const app = express();
const PORT = process.env.PORT || 3000;
app.disable('x-powered-by');

// --- Crawl-critical routes: registered BEFORE sessions/database middleware so a slow or
// unavailable database can never turn robots.txt or the sitemap into a 5xx/timeout.
// (Google treats an unreachable robots.txt as "crawling not allowed" for the whole site.)
const SITE_ORIGIN = 'https://www.candletutor.com';
// Security headers (including HSTS) come first, so EVERY response carries them: pages, static files,
// robots/sitemap and the candletutor.com -> www redirect. Preload requires HSTS on the redirect too.
app.use((req, res, next) => {
  res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});
// Send the bare domain and the onrender.com service address to the canonical www host, so search engines
// see one copy of every page. /api/health stays reachable on any host for Render's health checks.
app.use((req, res, next) => {
  const host = (req.headers.host || '').toLowerCase().split(':')[0];
  if ((host === 'candletutor.com' || host.endsWith('.onrender.com')) && req.path !== '/api/health') {
    return res.redirect(301, SITE_ORIGIN + req.originalUrl);
  }
  next();
});
const ROBOTS_TXT = ['User-agent: *', 'Allow: /', 'Disallow: /api/', '', `Sitemap: ${SITE_ORIGIN}/sitemap.xml`, ''].join('\n');
app.get('/robots.txt', (_req, res) => {
  res.status(200).set({ 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }).send(ROBOTS_TXT);
});
app.get('/sitemap.xml', (_req, res) => {
  res.set({ 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
  res.sendFile(path.join(__dirname, 'sitemap.xml'));
});
registerIndexNowKey(app);
app.get('/llms.txt', (_req, res) => {
  res.set({ 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
  res.sendFile(path.join(__dirname, 'llms.txt'));
});
app.get('/og-image.png', (_req, res) => res.sendFile(path.join(__dirname, 'og-image.png'), { maxAge: '7d' }));

membership.registerWebhook(app);
membership.configureAuthentication(app);
app.use(express.json({ limit: '1mb' }));
app.use('/api/', rateLimit({ windowMs: 60 * 1000, limit: 12, standardHeaders: true, legacyHeaders: false }));
app.use('/api/', (_req, res, next) => { res.setHeader('Cache-Control', 'private, no-store'); next(); });

// Keep the public route allowlist explicit so server code and environment files stay private.
const pageRoutes = new Map([
  ['/', 'index.html'],
  ['/about', 'about.html'],
  ['/how-it-works', 'how-it-works.html'],
  ['/learn', 'learn.html'],
  ['/lessons', 'lessons.html'],
  ['/account', 'account.html'],
  ['/journal', 'journal.html'],
  ['/privacy', 'privacy.html'],
  ['/learn/technical-analysis', 'technical-analysis.html'],
  ['/learn/risk-management', 'risk-management.html'],
  ['/learn/support-and-resistance', 'support-and-resistance.html'],
  ['/learn/how-to-read-candlestick-charts', 'how-to-read-candlestick-charts.html'],
  ['/learn/moving-averages', 'moving-averages.html'],
  ['/learn/rsi-indicator', 'rsi-indicator.html'],
  ['/learn/rsi-divergence-explained', 'rsi-divergence-explained.html'],
  ['/learn/paper-trading-for-beginners', 'paper-trading-for-beginners.html'],
  ['/learn/trading-journal-template', 'trading-journal-template.html'],
  ['/learn/ai-chart-analysis', 'ai-chart-analysis-guide.html'],
  ['/learn/order-types-explained', 'order-types-explained.html'],
  ['/learn/crypto-custody-risks', 'crypto-custody-risks.html'],
  ['/learn/position-size-calculator', 'position-size-calculator.html'],
  ['/faq', 'faq.html'],
  ['/pricing', 'pricing.html'],
  ['/premium', 'premium.html']
]);
app.use((req, res, next) => {
  const normalizedPath = req.path.replace(/\/+$/, '') || '/';
  if (normalizedPath !== req.path && pageRoutes.has(normalizedPath)) {
    return res.redirect(301, normalizedPath + req.originalUrl.slice(req.path.length));
  }
  next();
});
// Page files live in the project root.
function resolvePageFile(file) {
  const candidates = [path.join(__dirname, path.basename(file)), path.join(__dirname, file)];
  return candidates.find((candidate) => fs.existsSync(candidate));
}
app.get('/index.html', (_req, res) => res.redirect(301, '/'));
// Count landings from tracked links such as /start?ref=tiktok. Nothing is stored on the visitor's device.
app.use((req, res, next) => {
  const ref = cleanRef(req.query.ref);
  if (ref && req.method === 'GET' && !req.path.startsWith('/api/') && !/\.[a-z0-9]+$/i.test(req.path) && req.accepts('html')) membership.trackEvent(`visit_ref_${ref}`);
  next();
});
// The candlestick overview now lives in the pattern library.
app.get(['/learn/candlestick-patterns', '/learn/candlestick-patterns/'], (_req, res) => res.redirect(301, '/patterns'));
// Homepage: inject today's "pattern of the day" into the static template.
const HOME_TEMPLATE = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
app.get('/', (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  res.type('html').send(HOME_TEMPLATE.replace('<!--PATTERN_OF_THE_DAY-->', patternOfTheDaySection(new Date())));
});
// Phone-first landing for short-video traffic: the analyzer is the first thing on the page.
const START_TEMPLATE = HOME_TEMPLATE
  .replace('<body>', '<body class="start-mode">')
  .replace('<meta name="viewport" content="width=device-width, initial-scale=1">', '<meta name="viewport" content="width=device-width, initial-scale=1">\n  <meta name="robots" content="noindex, follow">')
  .replace('<h2>Your chart.<br><span>Deeper understanding.</span></h2>', '<h1 class="start-title">Drop a chart.<br><span>Get BUY or SELL in seconds.</span></h1>')
  .replace('<!--PATTERN_OF_THE_DAY-->', '');
app.get('/start', (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  res.type('html').send(START_TEMPLATE);
});
registerPatternRoutes(app);
registerChartPatternRoutes(app);
registerFreeResourcesRoute(app);
registerToolRoutes(app);
registerIndicatorRoutes(app);
app.get([...pageRoutes.keys()], (req, res, next) => {
  const route = req.path.replace(/\/+$/, '') || '/';
  const file = pageRoutes.get(route);
  if (!file) return next();
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  const resolved = resolvePageFile(file);
  if (!resolved) return next();
  res.sendFile(resolved, (err) => { if (err) next(err); });
});
// Keep existing asset URLs working for cached pages and bookmarks.
app.get('/styles.css', (_req, res) => res.sendFile(path.join(__dirname, 'styles.css'), { maxAge: '1d' }));
app.get('/app.js', (_req, res) => res.sendFile(path.join(__dirname, 'app.js'), { maxAge: '1d' }));
app.get('/member.js', (_req, res) => res.sendFile(path.join(__dirname, 'member.js'), { maxAge: '1d' }));
app.get('/lessons-page.js', (_req, res) => res.sendFile(path.join(__dirname, 'lessons-page.js'), { maxAge: '1d' }));
app.get('/lesson-page.js', (_req, res) => res.sendFile(path.join(__dirname, 'lesson-page.js'), { maxAge: '1d' }));
app.get('/account.js', (_req, res) => res.sendFile(path.join(__dirname, 'account.js'), { maxAge: '1d' }));
app.get('/journal.js', (_req, res) => res.sendFile(path.join(__dirname, 'journal.js'), { maxAge: '1d' }));
app.get('/styles.min.css', (_req, res) => res.sendFile(path.join(__dirname, 'styles.min.css'), { maxAge: '1y', immutable: true }));
app.get('/app.min.js', (_req, res) => res.sendFile(path.join(__dirname, 'app.min.js'), { maxAge: '1y', immutable: true }));
app.get('/member.min.js', (_req, res) => res.sendFile(path.join(__dirname, 'member.min.js'), { maxAge: '1y', immutable: true }));
app.get('/lessons-page.min.js', (_req, res) => res.sendFile(path.join(__dirname, 'lessons-page.min.js'), { maxAge: '1y', immutable: true }));
app.get('/lesson-page.min.js', (_req, res) => res.sendFile(path.join(__dirname, 'lesson-page.min.js'), { maxAge: '1y', immutable: true }));
app.get('/account.min.js', (_req, res) => res.sendFile(path.join(__dirname, 'account.min.js'), { maxAge: '1y', immutable: true }));
app.get('/journal.min.js', (_req, res) => res.sendFile(path.join(__dirname, 'journal.min.js'), { maxAge: '1y', immutable: true }));
const FONT_FILES = new Set(['dm-sans-latin-wght-normal.woff2', 'dm-sans-latin-ext-wght-normal.woff2', 'space-grotesk-latin-wght-normal.woff2', 'space-grotesk-latin-ext-wght-normal.woff2']);
app.get('/fonts/:file', (req, res, next) => {
  if (!FONT_FILES.has(req.params.file)) return next();
  res.set('Access-Control-Allow-Origin', '*');
  res.sendFile(path.join(__dirname, 'fonts', req.params.file), { maxAge: '1y', immutable: true });
});
// Diagrams and short videos used in the guides and on pattern pages.
app.get('/img/:file', (req, res, next) => {
  if (!/^[a-z0-9-]+\.(svg|jpg)$/.test(req.params.file)) return next();
  res.sendFile(path.join(__dirname, 'img', req.params.file), { maxAge: '7d' }, (err) => { if (err) next(); });
});
app.get('/downloads/:file', (req, res, next) => {
  if (!/^[a-z0-9-]+\.(xlsx|zip|pdf)$/.test(req.params.file)) return next();
  // PDFs open in the browser (and can be indexed); other files download.
  if (req.params.file.endsWith('.pdf')) {
    return res.sendFile(path.join(__dirname, 'downloads', req.params.file), { maxAge: '1d', headers: { 'Content-Disposition': `inline; filename="${req.params.file}"` } }, (err) => { if (err && !res.headersSent) next(); });
  }
  res.download(path.join(__dirname, 'downloads', req.params.file), { maxAge: '1d' }, (err) => { if (err && !res.headersSent) next(); });
});
app.get('/videos/:file', (req, res, next) => {
  if (!/^[a-z0-9-]+\.(mp4|jpg)$/.test(req.params.file)) return next();
  res.sendFile(path.join(__dirname, 'videos', req.params.file), { maxAge: '30d' }, (err) => { if (err && !res.headersSent) next(); });
});
app.get('/consent.min.js', (_req, res) => res.sendFile(path.join(__dirname, 'consent.min.js'), { maxAge: '1y', immutable: true }));
app.get('/patterns-tools.min.js', (_req, res) => res.sendFile(path.join(__dirname, 'patterns-tools.min.js'), { maxAge: '1y', immutable: true }));
app.get('/favicon.svg', (_req, res) => res.sendFile(path.join(__dirname, 'favicon.svg'), { maxAge: '7d' }));
app.get('/favicon.png', (_req, res) => res.sendFile(path.join(__dirname, 'favicon.png'), { maxAge: '1y', immutable: true }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(png|jpeg|webp)$/i.test(file.mimetype)) cb(null, true);
    else cb(new Error('Upload a PNG, JPG, or WEBP file.'));
  }
});

app.get('/api/health', (_req, res) => res.json({
  ok: true,
  aiConfigured: Boolean(process.env.OPENAI_API_KEY),
  accountsEnabled: membership.isEnabled(),
  paymentsEnabled: membership.hasPayments(),
  databaseReady: membership.isDatabaseReady()
}));

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
}

function renderLessonMarkdown(markdown) {
  // Blocks are separated by blank lines. A heading can be followed directly by text or a list in the
  // same block, so render the heading and then the rest of the block (previously the rest was dropped).
  const renderBlock = (block) => {
    const lines = block.split('\n').filter((line) => line.trim() !== '');
    if (!lines.length) return '';
    const heading = lines[0].match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      const level = Math.min(4, heading[1].length + 1);
      return `<h${level}>${escapeHtml(heading[2])}</h${level}>` + (lines.length > 1 ? renderBlock(lines.slice(1).join('\n')) : '');
    }
    if (lines.every((line) => /^\d+\.\s/.test(line))) return `<ol>${lines.map((line) => `<li>${escapeHtml(line.replace(/^\d+\.\s/, ''))}</li>`).join('')}</ol>`;
    if (lines.every((line) => /^-\s/.test(line))) return `<ul>${lines.map((line) => `<li>${escapeHtml(line.replace(/^-\s/, ''))}</li>`).join('')}</ul>`;
    // A lead-in sentence followed by list items ("Keep three notes distinct:" + "1. ...").
    const firstItem = lines.findIndex((line) => /^(\d+\.|-)\s/.test(line));
    if (firstItem > 0 && lines.slice(firstItem).every((line) => /^(\d+\.|-)\s/.test(line))) {
      return `<p>${lines.slice(0, firstItem).map(escapeHtml).join('<br>')}</p>` + renderBlock(lines.slice(firstItem).join('\n'));
    }
    return `<p>${lines.map(escapeHtml).join('<br>')}</p>`;
  };
  return String(markdown || '').trim().split(/\n{2,}/).map(renderBlock).join('\n');
}


// Related free guides per lesson, plus previous/next links, so every lesson is linked from several pages.
const LESSON_GUIDES = {
  'chart-basics': [['/learn/how-to-read-candlestick-charts', 'How to read candlestick charts'], ['/learn/technical-analysis', 'Technical analysis for beginners']],
  'candlesticks-timeframes': [['/patterns', 'Candlestick pattern library'], ['/patterns/cheat-sheet', 'Candlestick patterns cheat sheet']],
  'market-structure': [['/chart-patterns', 'Chart pattern library'], ['/chart-patterns/head-and-shoulders', 'Head and shoulders pattern'], ['/indicators/adx', 'ADX: measuring trend strength']],
  'support-resistance-zones': [['/learn/support-and-resistance', 'Support and resistance zones'], ['/indicators/fibonacci-retracement', 'Fibonacci retracement']],
  'order-types-execution': [['/learn/order-types-explained', 'Order types explained'], ['/learn/risk-reward-calculator', 'Risk/reward calculator']],
  'indicators-in-context': [['/indicators', 'Technical indicators explained'], ['/learn/rsi-indicator', 'RSI indicator'], ['/indicators/macd', 'MACD']],
  'risk-and-position-sizing': [['/learn/position-size-calculator', 'Position size calculator'], ['/indicators/atr', 'ATR for stop distance'], ['/learn/risk-management', 'Risk management basics']],
  'backtesting-and-paper-trading': [['/learn/paper-trading-for-beginners', 'Paper trading for beginners'], ['/learn/trading-journal-template', 'Trading journal template']],
  'trading-journal': [['/learn/trading-journal-template', 'Trading journal template'], ['/learn/paper-trading-for-beginners', 'Paper trading for beginners']],
  'crypto-market-risks': [['/learn/crypto-custody-risks', 'Crypto custody risks'], ['/indicators/vwap', 'VWAP in 24/7 markets']],
  'trading-psychology': [['/learn/trading-journal-template', 'Trading journal template'], ['/learn/risk-management', 'Risk management basics']]
};
function lessonNavigation(lesson) {
  const index = LESSONS.findIndex((item) => item.slug === lesson.slug);
  const prev = LESSONS[index - 1];
  const next = LESSONS[index + 1];
  const guides = (LESSON_GUIDES[lesson.slug] || []).map(([href, text]) => `<li><a href="${href}">${escapeHtml(text)}</a></li>`).join('');
  const premiumNote = lesson.access === 'premium' ? '<p>See <a href="/premium">what Premium includes</a> or compare <a href="/pricing">plans and pricing</a>.</p>' : '';
  return `<section class="lesson-related"><h2>Related free guides</h2><ul>${guides}</ul>${premiumNote}</section>`
    + `<nav class="pattern-pager" aria-label="Lesson navigation">${prev ? `<a href="/lessons/${prev.slug}">← Lesson ${prev.number}: ${escapeHtml(prev.title)}</a>` : '<span></span>'}<a href="/lessons">All lessons</a>${next ? `<a href="/lessons/${next.slug}">Lesson ${next.number}: ${escapeHtml(next.title)} →</a>` : '<span></span>'}</nav>`;
}

function injectTemplate(template, values) {
  return template.replace(/\{\{([a-zA-Z]+)\}\}/g, (_match, key) => values[key] ?? '');
}

app.get('/lessons/:slug', async (req, res, next) => {
  const lesson = LESSON_BY_SLUG.get(req.params.slug);
  if (!lesson) return next();
  try {
    let visibleLesson = lesson;
    const activePremium = membership.premiumEnabled(req.user);
    const locked = lesson.access === 'premium' && !activePremium;
    const memberContentUnavailable = lesson.access === 'premium' && activePremium && !membership.getPrivateLesson(lesson.slug);
    if (lesson.access === 'premium' && activePremium && !memberContentUnavailable) {
      visibleLesson = membership.getPrivateLesson(lesson.slug);
    }
    const body = memberContentUnavailable
      ? '<div class="lesson-lock"><p class="page-label">PREMIUM CONTENT</p><h2>Lesson content is temporarily unavailable</h2><p>Please contact support before continuing your subscription.</p></div>'
      : locked
      ? `<section class="lesson-preview"><p class="page-label">FREE PREVIEW</p>${renderLessonMarkdown(lesson.preview || lesson.summary)}</section><div class="lesson-lock"><p class="page-label">PREMIUM LESSON</p><h2>Unlock the complete lesson</h2><p>Read the free preview above first. Premium unlocks the complete lesson and its lesson tutor.</p><p><strong>7-day free trial:</strong> $0 for the first 7 days. A payment method is required. Unless you cancel before the trial ends, Stripe charges $9.99 USD/month and renews monthly until canceled. <a href="/pricing">Read the full billing terms.</a></p><a class="button primary" href="/account?checkout=1">Start the 7-day free trial</a><p><small>The preview above is free. The complete lesson and its lesson tutor require Premium.</small></p></div>`
      : renderLessonMarkdown(visibleLesson.content);
    const tutor = locked || memberContentUnavailable ? '' : `<section class="tutor-panel"><p class="page-label">LESSON TUTOR</p><h2>Ask a question about this lesson</h2><p>Get an explanation of the lesson concepts. The tutor does not give personal trading advice.</p><form id="tutor-form"><label class="field-label" for="tutor-question">Your question</label><textarea id="tutor-question" rows="3" maxlength="1200" required placeholder="Ask about a term or idea from this lesson"></textarea><button class="button secondary" type="submit">Ask the lesson tutor</button></form><p id="tutor-status" aria-live="polite"></p><div id="tutor-answer" class="analysis-body"></div></section>`;
    const template = fs.readFileSync(path.join(__dirname, 'lesson.html'), 'utf8');
    const canonical = `https://www.candletutor.com/lessons/${lesson.slug}`;
    const page = injectTemplate(template, {
      title: escapeHtml(`${lesson.title} | CandleTutor`),
      description: escapeHtml(lesson.metaDescription || lesson.summary),
      canonical,
      robots: memberContentUnavailable ? 'noindex,follow' : 'index,follow,max-image-preview:large',
      lessonTitle: escapeHtml(lesson.title),
      lessonSlug: lesson.slug,
      summary: escapeHtml(lesson.summary),
      lessonBody: body,
      tutor,
      lessonNav: lessonNavigation(lesson),
      schema: JSON.stringify({ '@context': 'https://schema.org', '@type': 'LearningResource', name: lesson.title, description: lesson.metaDescription || lesson.summary, inLanguage: 'en', isAccessibleForFree: lesson.access === 'free', url: canonical, provider: { '@type': 'Organization', name: 'CandleTutor', url: 'https://www.candletutor.com/' } }).replace(/</g, '\\u003c')
    });
    if (memberContentUnavailable) { res.status(503); res.setHeader('Retry-After', '300'); }
    res.setHeader('Cache-Control', lesson.access === 'premium' && !locked ? 'private, no-store' : 'public, max-age=0, must-revalidate');
    res.type('html').send(page);
  } catch (error) { next(error); }
});

const resultSchema = {
  type: 'object', additionalProperties: false,
  properties: {
    scenario: { type: 'string', enum: ['BUY', 'SELL', 'WAIT'] },
    score: { type: 'integer', minimum: 0, maximum: 100 },
    risk: { type: 'string', enum: ['LOW', 'MODERATE', 'HIGH', 'UNKNOWN'] },
    risk_reason: { type: 'string' },
    support: { type: 'string' },
    resistance: { type: 'string' },
    confirmation: { type: 'string' },
    invalidation_level: { type: 'string' },
    patterns: { type: 'string' },
    rationale: { type: 'string' },
    invalidation: { type: 'string' },
    trade_plan: {
      type: 'object', additionalProperties: false,
      properties: {
        levels_readable: { type: 'boolean' },
        entry: { type: ['number', 'null'] },
        entry_note: { type: 'string' },
        stop_loss: { type: ['number', 'null'] },
        take_profit_1: { type: ['number', 'null'] },
        take_profit_2: { type: ['number', 'null'] },
        plan_note: { type: 'string' }
      },
      required: ['levels_readable', 'entry', 'entry_note', 'stop_loss', 'take_profit_1', 'take_profit_2', 'plan_note']
    },
    analysis: { type: 'string' }
  },
  required: ['scenario','score','risk','risk_reason','support','resistance','confirmation','invalidation_level','patterns','rationale','invalidation','trade_plan','analysis']
};

const cleanRef = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
const STYLES = new Set(['Day trade (minutes to hours)', 'Swing (days to weeks)', 'Long-term (weeks to months)']);

// Keep only a price plan whose numbers are consistent with the call; add risk-to-reward ratios.
function normalizeTradePlan(result) {
  const plan = result.trade_plan && typeof result.trade_plan === 'object' ? result.trade_plan : {};
  const num = (v) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null);
  const out = {
    levels_readable: Boolean(plan.levels_readable),
    entry: num(plan.entry), stop_loss: num(plan.stop_loss), take_profit_1: num(plan.take_profit_1), take_profit_2: num(plan.take_profit_2),
    entry_note: String(plan.entry_note || '').slice(0, 300), plan_note: String(plan.plan_note || '').slice(0, 400),
    rr_1: null, rr_2: null
  };
  const clear = (note) => Object.assign(out, { levels_readable: false, entry: null, stop_loss: null, take_profit_1: null, take_profit_2: null, entry_note: '', plan_note: note });
  if (result.scenario === 'WAIT') return clear(out.plan_note || 'No plan: the image is not a readable price chart.');
  if (!out.levels_readable || !out.entry || !out.stop_loss || !out.take_profit_1) return clear(out.plan_note || 'No price plan: the price scale is not readable in this image.');
  const up = result.scenario === 'BUY';
  const ordered = up
    ? out.stop_loss < out.entry && out.entry < out.take_profit_1 && (!out.take_profit_2 || out.take_profit_1 < out.take_profit_2)
    : out.stop_loss > out.entry && out.entry > out.take_profit_1 && (!out.take_profit_2 || out.take_profit_1 > out.take_profit_2);
  if (!ordered) return clear('No price plan: the levels read from the image were not consistent with the call.');
  const risk = Math.abs(out.entry - out.stop_loss);
  out.rr_1 = Math.round((Math.abs(out.take_profit_1 - out.entry) / risk) * 10) / 10;
  out.rr_2 = out.take_profit_2 ? Math.round((Math.abs(out.take_profit_2 - out.entry) / risk) * 10) / 10 : null;
  if (out.rr_1 < 1) out.plan_note = `${out.plan_note ? `${out.plan_note} ` : ''}Note: target 1 is closer than the stop loss (reward/risk below 1:1).`.slice(0, 460);
  return out;
}

app.post('/api/analyze', (req, res) => {
  upload.single('chart')(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message || 'Could not upload the file.' });
    let reservation = null;
    try {
      membership.assertSameOrigin(req);
      reservation = req.user ? await membership.reserveAnalysis(req) : await membership.reserveGuestAnalysis(req);
      if (!process.env.OPENAI_API_KEY) throw Object.assign(new Error('AI is not configured. Add OPENAI_API_KEY in the Render environment settings.'), { status: 503 });
      if (!req.file) throw Object.assign(new Error('Upload a chart image.'), { status: 400 });
      const instrument = String(req.body.instrument || 'Not provided').slice(0, 100);
      const timeframe = String(req.body.timeframe || 'Not provided').slice(0, 50);
      const question = String(req.body.question || '').slice(0, 1200);
      const style = STYLES.has(String(req.body.style)) ? String(req.body.style) : 'Not provided';
      const ref = cleanRef(req.body.ref);
      const dataUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
      const prompt = `You are CandleTutor, an AI chart analyst. Respond in English. Analyze only information visible in the uploaded image. Do not invent prices, indicators, timeframes, or patterns. Give a clear BUY or SELL call for the chart, based only on what is visible.

Instrument: ${instrument}
Timeframe: ${timeframe}
Trading style: ${style}
User question: ${question || 'None'}

Return data matching the JSON schema.
- scenario: BUY if the visible evidence favours price going up, SELL if it favours price going down. Always choose BUY or SELL for a readable price chart, even when the edge is small; show how strong it is in score. Use WAIT only when the image is not a readable price chart (unreadable, cropped, not a chart).
- Decide the call from structure first, not from the last few candles. Identify the dominant trend across the whole chart: a series of lower highs and lower lows is a downtrend, higher highs and higher lows an uptrend. In a downtrend the call is SELL unless the chart shows a confirmed reversal (a higher low followed by a close above the last lower high); a bounce or a few strong candles inside a downtrend are not a reversal, so call SELL with a lower score and name the bounce as the risk. Apply the mirror rule in an uptrend. In a sideways range, call the direction of the most recent break, or towards the side the price is moving away from. Before answering, check that the call agrees with the trend you described; if it goes against it, the reversal evidence must be stated explicitly in rationale.
- score rates how strong and clear the visible evidence for the call is, from 0-100; it is NEVER a probability of profit.
- risk rates interpretive uncertainty, not market risk calculated from data. risk_reason explains it in 1-2 sentences.
- support and resistance: describe the visible areas where price has reacted, with approximate levels only when the price scale is legible; otherwise exactly "Not legible in this image".
- confirmation: what visible price behaviour would confirm the call (for example a close above a described area). invalidation_level: the visible area or behaviour where the call is wrong.
- patterns: candlestick or chart patterns that are clearly visible, or "None clearly visible".
- rationale: 2-4 sentences explaining why the call is BUY or SELL. invalidation: what would make the call wrong.
- trade_plan: a price plan for the call. levels_readable is true only when the numbers on the price axis are legible and you can read the levels from them. When true: entry = the price near the last candle, or the confirmation level if the call needs confirmation first; stop_loss = just beyond the NEAREST visible level where the call is wrong (below the nearest support for BUY, above the nearest resistance for SELL) — not a distant major low or high; take_profit_1 = the next visible level in the direction of the call; take_profit_2 = the following visible level, or null if none is visible. Aim for take_profit_1 to be at least as far from entry as the stop is (reward/risk of 1:1 or better); if the nearest invalidation level is far, use the confirmation level as entry so the stop can be tighter. If no sensible plan reaches 1:1, keep the honest levels, lower the score and say so in plan_note. Use prices exactly as read from the axis, as plain numbers. Fit the distances to the trading style: day trade = nearest levels, swing = next significant levels, long-term = major structure; if the style is not provided, fit them to the timeframe. entry_note: one sentence on how to enter (for example "on a close above 64,200"). plan_note: one sentence on what to watch. When the price axis is not legible or scenario is WAIT: levels_readable false, all prices null, entry_note "" and plan_note says why there is no price plan.
- analysis: a clear, detailed English explanation with headings: The call; What the chart shows; Trend and structure; Possible patterns; Support and resistance; What would make the call wrong; A lesson for beginners; Image limitations. Clearly distinguish observations from hypotheses. State that the call is based only on the screenshot, without live market data, and is not personalized investment advice.`;
      const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      const response = await client.responses.create({
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        input: [{ role: 'user', content: [
          { type: 'input_text', text: prompt },
          { type: 'input_image', image_url: dataUrl, detail: 'high' }
        ] }],
        text: { format: { type: 'json_schema', name: 'candletutor_reading', strict: true, schema: resultSchema } },
        max_output_tokens: 2200
      });
      let result;
      try { result = JSON.parse(response.output_text || '{}'); }
      catch { throw Object.assign(new Error('AI returned an invalid analysis format. Please try again.'), { status: 502 }); }
      if (!['BUY', 'SELL', 'WAIT'].includes(result.scenario)) result.scenario = 'WAIT';
      if (!Number.isInteger(result.score)) result.score = 0;
      const normalizedResult = { ...result, trade_plan: normalizeTradePlan(result), analysis: result.analysis || 'No detailed analysis provided.' };
      const usage = reservation ? { used: reservation.used, limit: reservation.limit, remaining: Math.max(0, reservation.limit - reservation.used), resetsAt: '00:00 UTC', guest: Boolean(reservation.guest) } : null;
      membership.trackEvent(reservation?.guest ? 'guest_analysis' : 'member_analysis');
      if (ref) membership.trackEvent(`analysis_ref_${ref}`);
      reservation = null;
      res.setHeader('Cache-Control', 'private, no-store');
      res.json({ ...normalizedResult, usage });
    } catch (e) {
      if (reservation) await membership.releaseAnalysis(reservation);
      console.error('Analysis request failed:', e?.status || '', e?.message || 'unknown error');
      if (['AUTH_REQUIRED', 'DAILY_LIMIT', 'GUEST_LIMIT', 'FEATURES_UNAVAILABLE'].includes(e?.code)) return res.status(e.status).json({ error: e.message, code: e.code });
      if (e?.status === 403) return res.status(403).json({ error: e.message });
      if (e?.status === 503) return res.status(503).json({ error: e.message });
      if (e?.status === 401) return res.status(502).json({ error: 'The API key was rejected. Check OPENAI_API_KEY in the Render settings.' });
      if (e?.status === 429) return res.status(429).json({ error: 'API limit reached. Check your OpenAI API billing and limits.' });
      if (e?.status === 400) return res.status(400).json({ error: 'Could not process the image. Try uploading a clearer PNG, JPG, or WEBP file.' });
      if (e?.status === 502) return res.status(502).json({ error: e.message });
      res.status(500).json({ error: 'A problem occurred during analysis. Please try again shortly.' });
    }
  });
});

membership.registerRoutes(app);
app.get('/auth/google', (_req, res) => res.status(503).send('Google sign-in is being configured.'));
app.get('/auth/google/callback', (_req, res) => res.status(503).send('Google sign-in is being configured.'));

app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'API route not found.' });
  res.status(404).sendFile(path.join(__dirname, '404.html'), (err) => { if (err) next(err); });
});

app.use((err, _req, res, next) => {
  if (res.headersSent) return next(err);
  const candidateStatus = Number(err.status || err.statusCode || 500);
  const status = candidateStatus >= 400 && candidateStatus < 600 ? candidateStatus : 500;
  const message = status >= 500
    ? 'A server error occurred. Please try again shortly.'
    : (err.message || 'Invalid request.');
  if (status >= 500) console.error('Request error:', err?.message || 'unknown error');
  res.status(status).json({ error: message });
});

// Listen immediately so crawlers and health checks never wait on database start-up.
app.listen(PORT, () => console.log(`CandleTutor is running on port ${PORT}`));
membership.initializeDatabase()
  .then(() => {
    console.log('Database ready');
    // Tell IndexNow search engines about new or changed pages a minute after start-up.
    setTimeout(() => submitChangedUrls(membership.getPool()).catch((error) => console.error('IndexNow error:', error.message)), 60 * 1000).unref();
  })
  .catch((error) => console.error('Database initialization failed; member features remain disabled:', error.message));

// Free-tier hosts spin the app down after ~15 min without traffic; a cold start can make Googlebot time out.
// Opt-in stop-gap (KEEP_ALIVE=1). The proper fix is a paid always-on instance.
if (process.env.KEEP_ALIVE === '1') {
  const keepAliveUrl = `${process.env.APP_ORIGIN || SITE_ORIGIN}/api/health`;
  setInterval(() => { fetch(keepAliveUrl).catch(() => {}); }, 10 * 60 * 1000).unref();
}

