'use strict';

// IndexNow: tells Bing (and other participating search engines) about new or changed pages.
// On start-up in production, URLs whose <lastmod> in sitemap.xml changed since the last successful
// submission are sent in one batch. Submitted versions are remembered in the database.
const fs = require('node:fs');
const path = require('node:path');

const INDEXNOW_KEY = '693fa6d1a44907552543dacf661f35af';
const HOST = 'www.candletutor.com';

function registerIndexNowKey(app) {
  app.get(`/${INDEXNOW_KEY}.txt`, (_req, res) => res.type('text/plain').send(INDEXNOW_KEY));
}

async function submitChangedUrls(pool) {
  if (!pool || process.env.NODE_ENV !== 'production' || process.env.INDEXNOW_DISABLED === '1') return;
  const xml = fs.readFileSync(path.join(__dirname, 'sitemap.xml'), 'utf8');
  const entries = [...xml.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].map((m) => ({ url: m[1], lastmod: m[2] }));
  await pool.query('CREATE TABLE IF NOT EXISTS indexnow_submissions (url TEXT PRIMARY KEY, lastmod TEXT NOT NULL, submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW())');
  const { rows } = await pool.query('SELECT url, lastmod FROM indexnow_submissions');
  const known = new Map(rows.map((row) => [row.url, row.lastmod]));
  const changed = entries.filter((entry) => known.get(entry.url) !== entry.lastmod);
  if (!changed.length) return;
  const response = await fetch(process.env.INDEXNOW_ENDPOINT || 'https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: INDEXNOW_KEY, keyLocation: `https://${HOST}/${INDEXNOW_KEY}.txt`, urlList: changed.map((entry) => entry.url) }),
    signal: AbortSignal.timeout(15000)
  });
  if (![200, 202].includes(response.status)) {
    console.error(`IndexNow submission failed: HTTP ${response.status}`);
    return;
  }
  for (const entry of changed) {
    await pool.query(`INSERT INTO indexnow_submissions (url, lastmod) VALUES ($1, $2)
      ON CONFLICT (url) DO UPDATE SET lastmod = EXCLUDED.lastmod, submitted_at = NOW()`, [entry.url, entry.lastmod]);
  }
  console.log(`IndexNow: submitted ${changed.length} URL(s), HTTP ${response.status}`);
}

module.exports = { INDEXNOW_KEY, registerIndexNowKey, submitChangedUrls };
