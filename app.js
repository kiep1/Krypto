(() => {
  const $ = (selector) => document.querySelector(selector);
  const form = $('#analysis-form');
  const fileInput = $('#chart-file');
  const dropzone = $('#dropzone');
  const preview = $('#image-preview');
  const fileName = $('#file-name');
  const analyzeButton = $('#analyze-button');
  const empty = $('#result-empty');
  const loading = $('#result-loading');
  const content = $('#result-content');
  const errorBox = $('#result-error');
  const status = $('#result-status');
  let lastFile = null;
  let previewUrl = null;
  let currentAnalysis = null;
  const savePanel = $('#analysis-save-panel');
  const saveButton = $('#save-analysis-button');
  const saveSignIn = $('#save-analysis-signin');
  const saveHelp = $('#analysis-save-help');
  const saveStatus = $('#save-analysis-status');
  // Where the visitor came from (e.g. /start?ref=tiktok). Kept in the URL and links only, not stored on the device.
  const acqRef = (new URLSearchParams(location.search).get('ref') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24)
    || (document.body.classList.contains('start-mode') ? 'start' : '');
  if (acqRef) {
    const refInput = $('#ref'); if (refInput) refInput.value = acqRef;
    document.querySelectorAll('a[href^="/account"]').forEach((link) => {
      const url = new URL(link.getAttribute('href'), location.origin);
      url.searchParams.set('ref', acqRef);
      link.setAttribute('href', url.pathname + url.search);
    });
  }

  const setView = (view) => {
    empty.hidden = view !== 'empty';
    loading.hidden = view !== 'loading';
    content.hidden = view !== 'content';
    errorBox.hidden = view !== 'error';
  };
  const setStatus = (text, type = '') => {
    status.textContent = text;
    status.className = `status-badge ${type}`.trim();
  };
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // Minimal Markdown renderer; raw HTML is escaped before formatting.
  function renderMarkdown(text) {
    const safe = escapeHtml(text);
    return safe.split(/\n{2,}/).map((block) => {
      const trimmed = block.trim();
      if (!trimmed) return '';
      if (/^###\s/.test(trimmed)) return `<h4>${trimmed.replace(/^###\s/, '')}</h4>`;
      if (/^##\s/.test(trimmed)) return `<h3>${trimmed.replace(/^##\s/, '')}</h3>`;
      if (/^#\s/.test(trimmed)) return `<h2>${trimmed.replace(/^#\s/, '')}</h2>`;
      if (/^(\- |\* )/m.test(trimmed)) return `<ul>${trimmed.split('\n').map(line => line.match(/^(\- |\* )(.*)/) ? `<li>${line.replace(/^(\- |\* )/, '')}</li>` : `<li>${line}</li>`).join('')}</ul>`;
      const formatted = trimmed.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
      return `<p>${formatted}</p>`;
    }).join('');
  }
  function setFile(file) {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      showError('Choose a PNG, JPG, or WEBP image.'); fileInput.value = ''; return;
    }
    if (file.size > 8 * 1024 * 1024) {
      showError('File is larger than 8 MB. Choose a smaller image.'); fileInput.value = ''; return;
    }
    lastFile = file;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(file);
    preview.src = previewUrl;
    preview.hidden = false;
    fileName.textContent = file.name;
    if (content.hidden === false || errorBox.hidden === false) setView('empty');
    setStatus('READY');
  }
  function showError(message, code) {
    $('#error-message').textContent = message || 'Please try again shortly.';
    const cta = $('#error-cta');
    const needsAccount = code === 'GUEST_LIMIT' || code === 'AUTH_REQUIRED';
    if (cta) cta.hidden = !needsAccount;
    if (needsAccount) window.ctTrack?.('analysis_limit_reached', { code: code || '' });
    $('#retry-button').hidden = needsAccount;
    const title = document.querySelector('#result-error h4');
    if (title) title.textContent = needsAccount ? 'Daily free analysis used' : 'Analysis failed';
    setView('error'); setStatus(needsAccount ? 'LIMIT REACHED' : 'ERROR', 'error');
  }
  fileInput.addEventListener('change', () => setFile(fileInput.files?.[0]));
  const cameraInput = $('#chart-camera');
  cameraInput?.addEventListener('change', () => { setFile(cameraInput.files?.[0]); window.ctTrack?.('camera_photo'); });
  ['dragenter','dragover'].forEach(type => dropzone.addEventListener(type, (event) => { event.preventDefault(); dropzone.classList.add('dragover'); }));
  ['dragleave','drop'].forEach(type => dropzone.addEventListener(type, (event) => { event.preventDefault(); dropzone.classList.remove('dragover'); }));
  dropzone.addEventListener('drop', (event) => setFile(event.dataTransfer?.files?.[0]));

  const SCENARIOS = {
    BUY: { css: 'buy', label: 'BUY' },
    SELL: { css: 'sell', label: 'SELL' },
    WAIT: { css: 'wait', label: 'WAIT — chart not readable' }
  };
  function renderResult(data) {
    const scenario = SCENARIOS[data.scenario] ? data.scenario : 'WAIT';
    const card = $('#signal-card');
    card.className = `signal-card ${SCENARIOS[scenario].css}`;
    $('#signal-word').textContent = SCENARIOS[scenario].label;
    $('#score-value').textContent = Number.isFinite(Number(data.score)) ? Math.max(0, Math.min(100, Number(data.score))) : '—';
    $('#signal-rationale').textContent = data.rationale || 'Insufficient rationale provided.';
    const riskLabels = {LOW:'Low',MODERATE:'Moderate',HIGH:'High',UNKNOWN:'Unknown'};
    $('#risk-value').textContent = riskLabels[data.risk] || 'Unknown';
    $('#risk-reason').textContent = data.risk_reason || 'No rationale provided for the risk assessment.';
    $('#support-value').textContent = data.support || 'Not legible in this image';
    $('#resistance-value').textContent = data.resistance || 'Not legible in this image';
    $('#confirmation-value').textContent = data.confirmation || 'Not described';
    $('#invalidation-level-value').textContent = data.invalidation_level || 'Not described';
    $('#patterns-value').textContent = data.patterns || 'None clearly visible';
    $('#invalidation-value').textContent = data.invalidation || 'No invalidation conditions provided.';
    $('#analysis-body').innerHTML = renderMarkdown(data.analysis || 'No detailed analysis provided.');
    renderTradePlan(data.trade_plan);
    const shareStatus = $('#share-status'); if (shareStatus) shareStatus.textContent = '';
    setView('content'); setStatus('ANALYSIS READY');
  }
  const formatPrice = (value) => Number(value).toLocaleString('en-US', { maximumFractionDigits: value < 1 ? 6 : value < 100 ? 4 : 2 });
  function renderTradePlan(plan) {
    const box = $('#trade-plan');
    const missing = $('#plan-missing');
    if (!box || !missing) return;
    const ok = plan && plan.levels_readable && plan.entry && plan.stop_loss && plan.take_profit_1;
    box.hidden = !ok;
    missing.hidden = Boolean(ok);
    if (!ok) { missing.textContent = plan?.plan_note || 'No price plan: the price scale is not readable in this image.'; return; }
    $('#plan-entry').textContent = formatPrice(plan.entry);
    $('#plan-entry-note').textContent = plan.entry_note || '';
    $('#plan-stop').textContent = formatPrice(plan.stop_loss);
    $('#plan-tp1').textContent = formatPrice(plan.take_profit_1);
    $('#plan-rr1').textContent = plan.rr_1 ? `Reward/risk ${plan.rr_1} : 1` : '';
    $('#plan-tp2').textContent = plan.take_profit_2 ? formatPrice(plan.take_profit_2) : 'No second level visible';
    $('#plan-rr2').textContent = plan.rr_2 ? `Reward/risk ${plan.rr_2} : 1` : '';
    $('#plan-note').textContent = plan.plan_note || '';
  }
  // Share the call: native share sheet on phones, copy to clipboard elsewhere.
  $('#share-button')?.addEventListener('click', async () => {
    const result = currentAnalysis?.result;
    const status = $('#share-status');
    if (!result) return;
    const label = SCENARIOS[result.scenario]?.label?.split(' ')[0] || 'WAIT';
    const instrument = currentAnalysis.fields.instrument ? ` on ${currentAnalysis.fields.instrument}` : '';
    const text = `CandleTutor AI says ${label}${instrument} (score ${result.score}/100). Check your own chart:`;
    const url = `${location.origin}/start?ref=share`;
    window.ctTrack?.('share_click', { scenario: result.scenario || '' });
    try {
      if (navigator.share) { await navigator.share({ title: 'CandleTutor AI call', text, url }); return; }
      await navigator.clipboard.writeText(`${text} ${url}`);
      if (status) status.textContent = 'Link copied';
    } catch (error) { if (error?.name !== 'AbortError' && status) status.textContent = 'Could not share. Copy the address bar instead.'; }
  });
  async function analyze() {
    const file = lastFile || fileInput.files?.[0];
    if (!file) { showError('Upload a chart image first.'); $('#chart-file').focus(); return; }
    const data = new FormData(form);
    data.set('chart', file);
    currentAnalysis = null;
    if (savePanel) savePanel.hidden = true;
    savePanel?.querySelector('a[href="/journal"]')?.remove();
    if (saveButton) { saveButton.hidden = true; saveButton.disabled = false; }
    analyzeButton.disabled = true;
    setView('loading'); setStatus('ANALYZING', 'busy');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 100000);
    try {
      const response = await fetch('/api/analyze', { method: 'POST', body: data, signal: controller.signal });
      let payload;
      try { payload = await response.json(); } catch { throw new Error('The server returned an invalid response.'); }
      if (!response.ok) throw Object.assign(new Error(payload.error || `Server error (${response.status}).`), { code: payload.code });
      const guestCta = $('#guest-cta');
      if (guestCta) guestCta.hidden = !payload.usage?.guest;
      if (payload.usage && !payload.usage.guest) {
        const memberStatus = $('#membership-status');
        if (memberStatus) {
          memberStatus.textContent = `${payload.usage.remaining} of ${payload.usage.limit} analyses left today. Limit resets at ${payload.usage.resetsAt}.`;
          memberStatus.hidden = false;
        }
        window.dispatchEvent(new Event('membership:refresh'));
      }
      // Compatibility fallback if an older server returns only { analysis: "..." }.
      if (!payload.scenario && payload.analysis) {
        payload = { scenario:'WAIT', score:0, risk:'UNKNOWN', risk_reason:'The server did not return a structured assessment.', rationale:'The detailed explanation is shown below.', invalidation:'No structured data available.', analysis:payload.analysis };
      }
      currentAnalysis = {
        file,
        fields: {
          instrument: String(data.get('instrument') || ''),
          timeframe: String(data.get('timeframe') || ''),
          question: String(data.get('question') || '')
        },
        result: Object.fromEntries(Object.entries(payload).filter(([key]) => key !== 'usage'))
      };
      renderResult(payload);
      window.ctTrack?.('chart_analysis', { guest: Boolean(payload.usage?.guest), scenario: payload.scenario || '' });
      await updateSaveOption();
    } catch (error) {
      showError(error.name === 'AbortError' ? 'The analysis took too long and was stopped. Try again with a smaller, clearer image.' : error.message || 'Could not connect to the server.', error.code);
    } finally {
      clearTimeout(timeout); analyzeButton.disabled = false;
    }
  }
  async function updateSaveOption() {
    if (!savePanel || !currentAnalysis) return;
    savePanel.hidden = false;
    saveStatus.textContent = '';
    saveButton.hidden = true;
    saveSignIn.hidden = true;
    saveHelp.textContent = 'Your chart and report stay in this browser unless you choose to save them to your private journal.';
    try {
      const response = await fetch('/api/me', { credentials: 'same-origin', headers: { Accept: 'application/json' } });
      const state = await response.json();
      if (!state.enabled) {
        saveHelp.textContent = 'Saving is temporarily unavailable. This analysis has not been saved.';
      } else if (state.authenticated) {
        saveButton.hidden = false;
      } else {
        saveHelp.textContent = 'Create a free account or sign in to save reports to your private journal. This report is not saved.';
        saveSignIn.hidden = false;
      }
    } catch {
      saveHelp.textContent = 'We could not check your sign-in status. This analysis has not been saved.';
    }
  }
  async function saveCurrentAnalysis() {
    if (!currentAnalysis || !saveButton) return;
    saveButton.disabled = true;
    saveStatus.textContent = 'Saving your chart and report…';
    try {
      const data = new FormData();
      data.append('chart', currentAnalysis.file, currentAnalysis.file.name || 'chart.png');
      data.append('instrument', currentAnalysis.fields.instrument);
      data.append('timeframe', currentAnalysis.fields.timeframe);
      data.append('question', currentAnalysis.fields.question);
      data.append('result', JSON.stringify(currentAnalysis.result));
      const response = await fetch('/api/journal', { method: 'POST', body: data, credentials: 'same-origin', headers: { Accept: 'application/json' } });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Could not save this analysis.');
      saveStatus.textContent = 'Saved to your private journal.';
      saveButton.hidden = true;
      const journalLink = document.createElement('a');
      journalLink.className = 'text-link';
      journalLink.href = '/journal';
      journalLink.textContent = 'Open saved analyses';
      savePanel.append(journalLink);
    } catch (error) {
      saveStatus.textContent = error.message || 'Could not save this analysis.';
      saveButton.disabled = false;
    }
  }
  form.addEventListener('submit', (event) => { event.preventDefault(); analyze(); });
  $('#retry-button').addEventListener('click', analyze);
  saveButton?.addEventListener('click', saveCurrentAnalysis);
  $('#reset-button').addEventListener('click', () => {
    form.reset(); lastFile = null;
    currentAnalysis = null;
    if (savePanel) savePanel.hidden = true;
    saveStatus.textContent = '';
    savePanel?.querySelector('a[href="/journal"]')?.remove();
    if (saveButton) { saveButton.hidden = true; saveButton.disabled = false; }
    if (saveSignIn) saveSignIn.hidden = true;
    const guestCta = $('#guest-cta'); if (guestCta) guestCta.hidden = true;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null; preview.removeAttribute('src'); preview.hidden = true;
    fileName.textContent = 'No file selected'; setView('empty'); setStatus('READY');
    $('#analyzer').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  document.querySelectorAll('.quiz-options button').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.quiz-options button').forEach(b => b.classList.remove('correct','incorrect'));
    if (button.dataset.answer === 'b') { button.classList.add('correct'); $('#quiz-feedback').textContent = 'That’s right. This rates the quality of evidence in the image, not the probability of profit.'; }
    else { button.classList.add('incorrect'); $('#quiz-feedback').textContent = 'Not quite. The score does not predict profit; it describes the quality of the available evidence.'; }
  }));
  $('#quiz-reset').addEventListener('click', () => { document.querySelectorAll('.quiz-options button').forEach(b => b.classList.remove('correct','incorrect')); $('#quiz-feedback').textContent = ''; });
  setView('empty');
})();
