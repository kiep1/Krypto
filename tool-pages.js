'use strict';

const { SITE_ORIGIN, CONTACT_EMAIL, OPERATOR_NAME, breadcrumbSchema, breadcrumbs, renderPage } = require('./site-layout');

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
      <div class="contact-box"><span>Email</span><a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a><small>CandleTutor is run by ${OPERATOR_NAME}, Poland. See the <a href="/terms">terms of service</a>.</small></div>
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
    scripts: ['/patterns-tools.min.js?v=20261206d'],
    body
  });
}

function termsPage() {
  const path = '/terms';
  const url = SITE_ORIGIN + path;
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Terms of service', path }];
  const toc = [['operator', 'Who provides CandleTutor'], ['service', 'The service'], ['accounts', 'Accounts'], ['premium', 'Premium, trial and billing'], ['cancel', 'Cancelling'], ['withdrawal', 'Right of withdrawal and refunds'], ['use', 'Acceptable use'], ['content', 'Content and uploads'], ['advice', 'No investment advice'], ['availability', 'Availability and changes'], ['liability', 'Liability'], ['complaints', 'Complaints'], ['law', 'Governing law and disputes'], ['contact', 'Contact']];
  const body = `<div class="page-wrap">
    ${breadcrumbs(crumbs)}
    <header class="page-hero">
      <p class="page-label">LEGAL</p>
      <h1>Terms of service</h1>
      <p class="lede">These terms apply to everyone who uses candletutor.com, including free accounts and the Premium subscription. Please read them before creating an account or starting a trial.</p>
      <p class="article-meta">Effective December 6, 2026</p>
    </header>
    <div class="page-layout">
      <article class="prose">
        <h2 id="operator">1. Who provides CandleTutor</h2>
        <p>CandleTutor (www.candletutor.com) is provided by ${OPERATOR_NAME}, a private individual based in Poland, who runs it as a small-scale business activity under Polish law (“we”, “us”). Contact: <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>.</p>
        <h2 id="service">2. The service</h2>
        <p>CandleTutor is an educational service about reading trading charts. It includes free learning guides, a candlestick pattern library, indicator explanations and calculators, structured lessons, an AI chart analyzer that explains an uploaded chart screenshot, a lesson tutor, and a private journal for saved analyses.</p>
        <p>To use the service you need a current web browser with JavaScript and cookies enabled and an internet connection. Account features use a session cookie; see the <a href="/privacy">privacy page</a>.</p>
        <h2 id="accounts">3. Accounts</h2>
        <ul>
          <li>You must be at least 18 years old to create an account.</li>
          <li>You can sign up with an email and password or with Google. Keep your login details secure; you are responsible for activity on your account.</li>
          <li>You can delete your account at any time from the <a href="/account">account page</a>. Deleting an account with an active subscription cancels the subscription first.</li>
        </ul>
        <h2 id="premium">4. Premium, free trial and billing</h2>
        <ul>
          <li><strong>Price:</strong> Premium costs $9.99 USD per month. The plan features and daily limits are described on the <a href="/pricing">pricing page</a>.</li>
          <li><strong>Free trial:</strong> new subscriptions start with a 7-day free trial. A payment method is required to start it. Unless you cancel before the trial ends, the first $9.99 payment is taken when the trial ends.</li>
          <li><strong>Renewal:</strong> the subscription renews automatically every month and is charged to your payment method until you cancel.</li>
          <li><strong>Payments</strong> are processed by Stripe. We do not see or store your full card details. Your bank or card issuer may charge currency conversion fees.</li>
          <li><strong>Contract:</strong> the subscription contract is concluded when you confirm the checkout on the Stripe payment page. Before you confirm, Stripe shows the trial, the first payment date and the recurring price.</li>
          <li><strong>Price changes:</strong> if the price changes, we will email active subscribers at least 30 days before the new price applies. You can cancel before then.</li>
        </ul>
        <h2 id="cancel">5. Cancelling</h2>
        <p>You can cancel at any time from your account page, which opens Stripe’s billing settings. If you cancel during the free trial, you will not be charged. If you cancel after a paid renewal, no further payments are taken and Premium remains available until the end of the period you have already paid for.</p>
        <h2 id="withdrawal">6. Right of withdrawal and refunds</h2>
        <p>If you are a consumer, you may withdraw from the Premium contract within 14 days of concluding it, without giving a reason. To withdraw, email <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> from the address linked to your account with a clear statement that you are withdrawing (for example: “I withdraw from my CandleTutor Premium contract”). You do not have to use a form.</p>
        <p>If you withdraw within those 14 days, we cancel the subscription and refund every payment you made under it, in full, within 14 days of receiving your statement, to the original payment method. We do not deduct anything for the period you already used.</p>
        <p>Outside the withdrawal period, payments for periods that have already started are not refunded, except where the law requires it or the service was not provided as described.</p>
        <h2 id="use">7. Acceptable use</h2>
        <ul>
          <li>Do not upload illegal content, content you have no right to share, or images containing other people’s personal data, passwords, private keys or account numbers.</li>
          <li>Do not attempt to get around usage limits, access other users’ data, overload the service, or use automated tools to scrape or query the service.</li>
          <li>Do not resell or redistribute Premium lessons or analyses.</li>
        </ul>
        <p>We may suspend or close an account that seriously or repeatedly breaks these rules. Before doing so we will contact you by email, unless the breach requires immediate action, and we will refund any unused prepaid period if we close a paid account.</p>
        <h2 id="content">8. Content and uploads</h2>
        <p>The guides, lessons, diagrams and other content on CandleTutor are protected by copyright. You may read and print them for your own learning and link to them freely, but not republish them without permission.</p>
        <p>You keep the rights to the screenshots and questions you submit. You allow us to process them, including by sending them to our AI provider (OpenAI), only to produce the analysis or answer you asked for and, if you choose to save them, to store them in your private journal. Details are on the <a href="/privacy">privacy page</a>.</p>
        <h2 id="advice">9. No investment advice</h2>
        <p>CandleTutor is educational. Nothing on the site, in the lessons or in any AI-generated analysis is investment advice, a personal recommendation, or an offer to buy or sell any financial instrument. AI analyses are generated automatically from an image, may be incomplete or wrong, and do not use live market data. Trading involves risk, and you can lose money. Decisions you make are your own.</p>
        <h2 id="availability">10. Availability and changes</h2>
        <p>We aim to keep the service available but cannot guarantee uninterrupted access; maintenance, outages of our providers or technical problems can make features temporarily unavailable. We may improve or change features. If we change these terms in a way that affects paid subscribers, we will email them at least 14 days before the change applies; you can cancel before then.</p>
        <h2 id="liability">11. Liability</h2>
        <p>We are not responsible for trading or investment losses resulting from decisions you make using information from CandleTutor. Nothing in these terms limits liability that cannot be limited by law, or your statutory rights as a consumer, including your rights if the digital service does not conform to the contract.</p>
        <h2 id="complaints">12. Complaints</h2>
        <p>If something does not work as described, email <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> with your account email and a short description of the problem. We will reply within 14 days. If the service is not in conformity with the contract, you have the remedies provided by consumer law, such as having it brought into conformity, a price reduction or ending the contract.</p>
        <h2 id="law">13. Governing law and disputes</h2>
        <p>These terms are governed by Polish law. If you are a consumer living in another EU country, you also keep the protection of the mandatory consumer laws of your country of residence. Consumers can get free help from consumer advisers: in Poland, the municipal or district consumer ombudsman (rzecznik konsumentów) and the Office of Competition and Consumer Protection (UOKiK); in other EU countries, the European Consumer Centres network. You may also bring a claim before the competent court.</p>
        <h2 id="contact">14. Contact</h2>
        <p>${OPERATOR_NAME} · <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> · <a href="/contact">contact page</a></p>
      </article>
      <aside class="page-aside">
        <h2>On this page</h2>
        <nav aria-label="On this page">${toc.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</nav>
        <a class="aside-cta" href="/pricing">Pricing</a>
      </aside>
    </div>
  </div>`;
  return renderPage({
    path,
    title: 'Terms of Service | CandleTutor',
    description: 'CandleTutor terms of service: who provides the service, Premium subscription and free trial, cancellation, 14-day withdrawal and refunds, acceptable use and complaints.',
    ogType: 'website',
    robots: 'index,follow',
    schema: [
      { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: 'Terms of service', inLanguage: 'en', isPartOf: { '@id': `${SITE_ORIGIN}/#website` }, breadcrumb: { '@id': `${url}#breadcrumb` } },
      breadcrumbSchema(url, crumbs)
    ],
    body
  });
}

const cache = new Map();
function registerToolRoutes(app) {
  const pages = { '/contact': contactPage, '/terms': termsPage, '/learn/risk-reward-calculator': riskRewardPage };
  for (const [route, build] of Object.entries(pages)) {
    app.get(route, (_req, res) => {
      if (!cache.has(route)) cache.set(route, build());
      res.set('Cache-Control', 'public, max-age=300');
      res.type('html').send(cache.get(route));
    });
  }
}

module.exports = { registerToolRoutes, toolPaths: ['/contact', '/terms', '/learn/risk-reward-calculator'] };
