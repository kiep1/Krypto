(() => {
  // Google Analytics 4, loaded only after the visitor accepts analytics cookies (basic consent mode).
  const GA_ID = 'G-E4XWY9LY1B';
  const KEY = 'ct-analytics-consent';
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const write = (value) => { try { localStorage.setItem(KEY, value); } catch { /* storage unavailable */ } };
  let loaded = false;
  const queue = [];

  function loadAnalytics() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { anonymize_ip: true });
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.append(script);
    queue.splice(0).forEach(([name, params]) => window.gtag('event', name, params));
  }

  // Site-wide helper: records an event if analytics is allowed; otherwise does nothing.
  window.ctTrack = (name, params = {}) => {
    if (read() !== 'granted') return;
    if (!loaded) { queue.push([name, params]); return; }
    window.gtag('event', name, params);
  };

  function removeGaCookies() {
    document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => n === '_ga' || n.startsWith('_ga_')).forEach((name) => {
      const host = location.hostname.replace(/^www\./, '');
      [`; domain=.${host}`, `; domain=${location.hostname}`, ''].forEach((domain) => { document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`; });
    });
  }

  function banner() {
    if (document.querySelector('.consent-banner')) return;
    const box = document.createElement('div');
    box.className = 'consent-banner';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Cookie preferences');
    const text = document.createElement('p');
    text.innerHTML = 'We use Google Analytics cookies to understand which pages help people learn, so we can improve the site. They are only set if you accept. <a href="/privacy#analytics">Privacy details</a>';
    const actions = document.createElement('div');
    actions.className = 'consent-actions';
    const decline = document.createElement('button');
    decline.type = 'button';
    decline.className = 'button secondary';
    decline.textContent = 'Decline';
    const accept = document.createElement('button');
    accept.type = 'button';
    accept.className = 'button primary';
    accept.textContent = 'Accept analytics';
    decline.addEventListener('click', () => { write('denied'); removeGaCookies(); box.remove(); });
    accept.addEventListener('click', () => { write('granted'); box.remove(); loadAnalytics(); });
    actions.append(decline, accept);
    box.append(text, actions);
    document.body.append(box);
  }

  // Footer link "Cookie settings" reopens the banner.
  document.addEventListener('click', (event) => {
    const settings = event.target.closest('[data-cookie-settings]');
    if (settings) { event.preventDefault(); if (read() === 'granted') { write(''); removeGaCookies(); location.reload(); return; } banner(); return; }
    const tracked = event.target.closest('[data-track]');
    if (tracked) window.ctTrack(tracked.dataset.track, { location: location.pathname });
  });

  const choice = read();
  if (choice === 'granted') loadAnalytics();
  else if (choice !== 'denied') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', banner);
    else banner();
  }
})();
