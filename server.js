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
const { registerToolRoutes } = require('./tool-pages');
const { registerIndicatorRoutes } = require('./indicator-pages');
const { registerResearchRoutes } = require('./research-pages');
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
// The candlestick overview now lives in the pattern library.
app.get(['/learn/candlestick-patterns', '/learn/candlestick-patterns/'], (_req, res) => res.redirect(301, '/patterns'));
// Homepage: inject today's "pattern of the day" into the static template.
const HOME_TEMPLATE = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
app.get('/', (_req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  res.type('html').send(HOME_TEMPLATE.replace('<!--PATTERN_OF_THE_DAY-->', patternOfTheDaySection(new Date())));
});
registerPatternRoutes(app);
registerChartPatternRoutes(app);
registerToolRoutes(app);
registerIndicatorRoutes(app);
registerResearchRoutes(app);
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
  if (!/^[a-z0-9-]+\.svg$/.test(req.params.file)) return next();
  res.sendFile(path.join(__dirname, 'img', req.params.file), { maxAge: '7d' }, (err) => { if (err) next(); });
});
app.get('/downloads/:file', (req, res, next) => {
  if (!/^[a-z0-9-]+\.xlsx$/.test(req.params.file)) return next();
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
    scenario: { type: 'string', enum: ['BULLISH', 'BEARISH', 'NO_CLEAR_EDGE'] },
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
    analysis: { type: 'string' }
  },
  required: ['scenario','score','risk','risk_reason','support','resistance','confirmation','invalidation_level','patterns','rationale','invalidation','analysis']
};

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
      const dataUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
      const prompt = `You are CandleTutor, an educational technical analysis tutor. Respond in English. Analyze only information visible in the uploaded image. Do not invent prices, indicators, timeframes, or patterns. You explain what a chart shows; you never tell anyone to buy, sell, enter, exit, or where to place orders.

Instrument: ${instrument}
Timeframe: ${timeframe}
User question: ${question || 'None'}

Return data matching the JSON schema.
- scenario: BULLISH if the visible evidence leans toward a bullish interpretation, BEARISH if it leans bearish, NO_CLEAR_EDGE when the evidence is mixed, the chart is unreadable, or the image is insufficient. This describes how the visible structure can be read; it is not a forecast or an instruction.
- score rates the quality and completeness of the visible evidence from 0-100; it is NEVER a probability of profit.
- risk rates interpretive uncertainty, not market risk calculated from data. risk_reason explains it in 1-2 sentences.
- support and resistance: describe the visible areas where price has reacted, with approximate levels only when the price scale is legible; otherwise exactly "Not legible in this image".
- confirmation: what visible price behaviour would support the scenario (for example a close above a described area). invalidation_level: the visible area or behaviour that would contradict it. Use descriptive wording, not order instructions; never use the words entry, stop loss, take profit, or target.
- patterns: candlestick or chart patterns that are clearly visible, or "None clearly visible".
- rationale: 2-4 sentences explaining the reading. invalidation: what would weaken or invalidate the interpretation.
- analysis: a clear, detailed English explanation with headings: What the chart shows; Trend and structure; Possible patterns; Support and resistance; Bullish reading; Bearish reading; A lesson for beginners; Image limitations; A review question. Clearly distinguish observations from hypotheses. State that this is educational material, not investment advice, and that you have no access to live market data.`;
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
      if (!['BULLISH', 'BEARISH', 'NO_CLEAR_EDGE'].includes(result.scenario)) result.scenario = 'NO_CLEAR_EDGE';
      if (!Number.isInteger(result.score)) result.score = 0;
      const normalizedResult = { ...result, analysis: result.analysis || 'No detailed analysis provided.' };
      const usage = reservation ? { used: reservation.used, limit: reservation.limit, remaining: Math.max(0, reservation.limit - reservation.used), resetsAt: '00:00 UTC', guest: Boolean(reservation.guest) } : null;
      membership.trackEvent(reservation?.guest ? 'guest_analysis' : 'member_analysis');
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

