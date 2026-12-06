'use strict';

const { SITE_ORIGIN, CONTACT_EMAIL, breadcrumbSchema, breadcrumbs, renderPage } = require('./site-layout');

function contactPage() {
  const path = '/contact';
  const url = SITE_ORIGIN + path;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Contact', path }];
  const body = `<div class="page-wrap">
    ${breadcrumbs(crumbs)}
    <header class="page-hero">
      <p class="page-label">CONTACT</p>
      <h1>Contact CandleTutor</h1>
      <p class="lede">Questions about your account, billing, privacy or something on the site? Write to us by email.</p>
    </header>
    <div class="prose contact-page">
      <div class="contact-box"><span>Email</span><a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></div>
      <h2>What to include</h2>
      <ul>
        <li><strong>Account or billing:</strong> the email address you use to sign in, and what you need help with. Never send passwords or card numbers.</li>
        <li><strong>Privacy and data requests:</strong> say whether you want a copy of your data, a correction or deletion. You can also delete saved analyses and your account yourself from the <a href="/account">account page</a>.</li>
        <li><strong>Corrections:</strong> if you spot an error in a guide or lesson, send the page address and what looks wrong. We review reported errors and update the page.</li>
      </ul>
      <h2>What we cannot help with</h2>
      <p>CandleTutor is an educational service. We cannot give personal investment advice, tell you whether to buy or sell, or review your trades as a financial adviser would. Read <a href="/about">how CandleTutor works and what it does not claim</a>.</p>
      <p>Cancelling Premium: you can cancel from your <a href="/account">account page</a> at any time. Details are on the <a href="/pricing">pricing page</a>.</p>
    </div>
  </div>`;
  return renderPage({
    path,
    title: 'Contact CandleTutor',
    description: `Contact CandleTutor about accounts, billing, privacy requests or corrections. Email ${CONTACT_EMAIL}.`,
    ogType: 'website',
    schema: [
      { '@type': 'ContactPage', '@id': `${url}#webpage`, url, name: 'Contact CandleTutor', inLanguage: 'en', isPartOf: { '@id': `${SITE_ORIGIN}/#website` }, breadcrumb: { '@id': `${url}#breadcrumb` } },
      breadcrumbSchema(url, crumbs)
    ],
    body
  });
}

function riskRewardPage() {
  const path = '/learn/risk-reward-calculator';
  const url = SITE_ORIGIN + path;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Learn', path: '/learn' }, { name: 'Risk/reward calculator', path }];
  const body = `<div class="page-wrap">
    ${breadcrumbs(crumbs)}
    <header class="page-hero">
      <p class="page-label">RISK TOOL</p>
      <h1>Risk/reward ratio calculator</h1>
      <p class="lede">Enter an entry, a stop and a target to see the reward-to-risk ratio, the break-even win rate, and — optionally — a position size based on how much of your account you are willing to risk.</p>
      <p class="article-meta">Educational tool · Calculations run in your browser · Updated December 6, 2026</p>
    </header>
    <div class="rr-tool">
      <form id="rr-form" class="rr-form" novalidate>
        <label>Entry price<input id="rr-entry" inputmode="decimal" value="100"></label>
        <label>Stop price<input id="rr-stop" inputmode="decimal" value="95"></label>
        <label>Target price<input id="rr-target" inputmode="decimal" value="112"></label>
        <label>Account size <small>optional</small><input id="rr-account" inputmode="decimal" value="10000"></label>
        <label>Risk per trade, % <small>optional</small><input id="rr-risk" inputmode="decimal" value="1"></label>
      </form>
      <div class="rr-result" id="rr-result" aria-live="polite"><noscript><p>The calculator needs JavaScript. The formulas are explained below.</p></noscript></div>
    </div>
    <div class="page-layout">
      <article class="prose">
        <h2 id="what">What the risk/reward ratio means</h2>
        <p>The reward-to-risk ratio compares the distance from your entry to your target with the distance from your entry to your stop. With an entry at 100, a stop at 95 and a target at 112, you risk 5 per unit to potentially gain 12, a ratio of 2.4 : 1.</p>
        <p>The ratio says nothing about how <em>likely</em> the target is. A distant target produces an attractive ratio on paper but may rarely be reached. That is why the ratio is only useful together with an honest view of the probability.</p>
        <h2 id="formula">The formulas</h2>
        <ul>
          <li><strong>Risk per unit</strong> = |entry − stop|</li>
          <li><strong>Reward per unit</strong> = |target − entry|</li>
          <li><strong>Reward-to-risk</strong> = reward ÷ risk</li>
          <li><strong>Break-even win rate</strong> = 1 ÷ (1 + reward-to-risk)</li>
          <li><strong>Position size</strong> = (account × risk %) ÷ risk per unit</li>
        </ul>
        <h2 id="breakeven">Why the break-even win rate matters</h2>
        <p>At 1 : 1 you need to be right more than half the time to make money before costs. At 2 : 1 the break-even rate falls to about 33%, and at 3 : 1 to 25%. Fees, spreads and slippage raise these numbers, so the real requirement is always a little higher than the calculator shows.</p>
        <h2 id="stops">Where the stop should come from</h2>
        <p>A stop should sit where your idea is proven wrong on the chart, not at a distance chosen to make the ratio look good. Each page in the <a href="/patterns">candlestick pattern library</a> describes what would invalidate the pattern — that is usually the level to start from. Then use the position size to fit the trade to your risk limit, as explained in <a href="/learn/risk-management">risk management basics</a> and the <a href="/learn/position-size-calculator">position size calculator</a>.</p>
        <h2 id="faq">Frequently asked questions</h2>
        <h3>What is a good risk/reward ratio?</h3>
        <p>There is no universal number. Many traders look for at least 1.5 : 1 or 2 : 1, but a lower ratio can be reasonable if the target is very likely, and a higher ratio is meaningless if the target is unrealistic.</p>
        <h3>Does the calculator include fees?</h3>
        <p>No. Subtract expected fees and spread from the reward and add them to the risk for a more realistic picture.</p>
        <h3>Does it work for short trades?</h3>
        <p>Yes. If the target is below the entry, the calculator treats the idea as short and expects the stop above the entry.</p>
        <div class="callout warning"><p>This calculator is an educational tool and is not investment advice. Any trade can lose money, including more than planned when prices gap through a stop.</p></div>
      </article>
      <aside class="page-aside">
        <h2>On this page</h2>
        <nav aria-label="On this page"><a href="#what">What the ratio means</a><a href="#formula">The formulas</a><a href="#breakeven">Break-even win rate</a><a href="#stops">Where the stop comes from</a><a href="#faq">FAQ</a></nav>
        <a class="aside-cta" href="/patterns">Candlestick patterns</a>
      </aside>
    </div>
  </div>`;
  return renderPage({
    path,
    title: 'Risk/Reward Ratio Calculator with Break-Even Win Rate | CandleTutor',
    description: 'Free risk/reward ratio calculator for trading: enter entry, stop and target to get the reward-to-risk ratio, break-even win rate and position size.',
    schema: [
      { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: 'Risk/reward ratio calculator', inLanguage: 'en', isPartOf: { '@id': `${SITE_ORIGIN}/#website` }, breadcrumb: { '@id': `${url}#breadcrumb` } },
      breadcrumbSchema(url, crumbs),
      { '@type': 'WebApplication', name: 'Risk/reward ratio calculator', url, applicationCategory: 'FinanceApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } }
    ],
    scripts: ['/patterns-tools.min.js?v=20261206'],
    body
  });
}

const cache = new Map();
function registerToolRoutes(app) {
  const pages = { '/contact': contactPage, '/learn/risk-reward-calculator': riskRewardPage };
  for (const [route, build] of Object.entries(pages)) {
    app.get(route, (_req, res) => {
      if (!cache.has(route)) cache.set(route, build());
      res.set('Cache-Control', 'public, max-age=300');
      res.type('html').send(cache.get(route));
    });
  }
}

module.exports = { registerToolRoutes, toolPaths: ['/contact', '/learn/risk-reward-calculator'] };
