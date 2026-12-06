(() => {
  // ----- "Use this diagram" embed boxes: copy the snippet -----
  document.querySelectorAll('.embed-copy').forEach((button) => button.addEventListener('click', async () => {
    const area = button.parentElement.querySelector('textarea');
    try { await navigator.clipboard.writeText(area.value); }
    catch { area.select(); document.execCommand('copy'); }
    button.textContent = 'Copied';
    window.ctTrack?.('embed_code_copied', { location: location.pathname });
    setTimeout(() => { button.textContent = 'Copy embed code'; }, 2000);
  }));
  // ----- Cheat sheet: print / save as PDF -----
  const printButton = document.querySelector('#print-sheet');
  if (printButton) printButton.addEventListener('click', () => window.print());

  // ----- Pattern quiz -----
  const quiz = document.querySelector('#pattern-quiz');
  if (quiz) {
    let patterns = [];
    try { patterns = JSON.parse(quiz.dataset.patterns || '[]'); } catch { patterns = []; }
    const progress = quiz.querySelector('#pq-progress');
    const figure = quiz.querySelector('#pq-figure');
    const options = quiz.querySelector('#pq-options');
    const feedback = quiz.querySelector('#pq-feedback');
    const nextButton = quiz.querySelector('#pq-next');
    const restartButton = quiz.querySelector('#pq-restart');
    const best = quiz.querySelector('#pq-best');
    const ROUND = Math.min(10, patterns.length);
    let mode = 'shape';
    let order = [];
    let position = 0;
    let score = 0;
    let answered = false;

    const shuffle = (list) => {
      const copy = list.slice();
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };
    const readBest = () => { try { return Number(localStorage.getItem('ct-pattern-quiz-best') || 0); } catch { return 0; } };
    const writeBest = (value) => { try { localStorage.setItem('ct-pattern-quiz-best', String(value)); } catch { /* storage unavailable */ } };
    const showBest = () => { const value = readBest(); best.textContent = value ? `Your best score: ${value} / ${ROUND}` : ''; };

    // Pairs with an identical shape: only the prior trend tells them apart, so in "Shape only" mode
    // they must never appear as each other's distractors.
    const TWINS = { hammer: 'hanging-man', 'hanging-man': 'hammer', 'inverted-hammer': 'shooting-star', 'shooting-star': 'inverted-hammer' };
    function choicesFor(answer) {
      // Prefer distractors with the same bias, so the question is not trivial.
      const allowed = (p) => p.slug !== answer.slug && !(mode === 'shape' && TWINS[answer.slug] === p.slug);
      const sameBias = shuffle(patterns.filter((p) => allowed(p) && p.bias === answer.bias));
      const others = shuffle(patterns.filter((p) => allowed(p) && p.bias !== answer.bias));
      return shuffle([answer, ...sameBias.slice(0, 2), ...others].slice(0, 4));
    }

    function render() {
      answered = false;
      const answer = order[position];
      progress.textContent = `${String(position + 1).padStart(2, '0')} / ${String(ROUND).padStart(2, '0')} · Score ${score}`;
      const src = mode === 'shape' ? `/patterns/img/${answer.slug}-shape.svg` : `/patterns/img/${answer.slug}.svg`;
      figure.innerHTML = '';
      const img = document.createElement('img');
      img.src = src;
      img.alt = 'Candlestick pattern to identify';
      figure.append(img);
      if (mode === 'context') {
        const hint = document.createElement('p');
        hint.className = 'pq-hint';
        hint.textContent = 'The pattern is the highlighted area. Look at the move before it.';
        figure.append(hint);
      }
      options.innerHTML = '';
      choicesFor(answer).forEach((choice, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.slug = choice.slug;
        button.textContent = `${String.fromCharCode(65 + index)}. ${choice.name}`;
        button.addEventListener('click', () => choose(button, answer));
        options.append(button);
      });
      feedback.textContent = '';
      nextButton.hidden = true;
      restartButton.hidden = true;
    }

    function choose(button, answer) {
      if (answered) return;
      answered = true;
      const correct = button.dataset.slug === answer.slug;
      if (correct) score += 1;
      options.querySelectorAll('button').forEach((item) => {
        item.disabled = true;
        if (item.dataset.slug === answer.slug) item.classList.add('correct');
        else if (item === button) item.classList.add('incorrect');
      });
      feedback.innerHTML = '';
      const strong = document.createElement('strong');
      strong.textContent = correct ? 'Correct. ' : `Not quite — this is a ${answer.name}. `;
      const text = document.createTextNode(`${answer.short} `);
      const link = document.createElement('a');
      link.href = `/patterns/${answer.slug}`;
      link.textContent = `Read about the ${answer.name.toLowerCase()} →`;
      feedback.append(strong, text, link);
      progress.textContent = `${String(position + 1).padStart(2, '0')} / ${String(ROUND).padStart(2, '0')} · Score ${score}`;
      if (position + 1 < ROUND) nextButton.hidden = false;
      else finish();
    }

    function finish() {
      const previous = readBest();
      if (score > previous) writeBest(score);
      const message = document.createElement('p');
      message.className = 'pq-result';
      message.textContent = `Round complete: ${score} / ${ROUND}. ${score === ROUND ? 'Perfect round!' : score >= ROUND * 0.7 ? 'Strong result — try “In context” mode next.' : 'Review the cheat sheet and try again.'}`;
      const next = document.createElement('p');
      next.className = 'pq-next-step';
      next.innerHTML = 'Next step: <a href="/#analyzer">analyze a real chart for free</a> or study the <a href="/lessons">structured lessons</a>.';
      feedback.append(message, next);
      restartButton.hidden = false;
      showBest();
    }

    function start() {
      order = shuffle(patterns).slice(0, ROUND);
      position = 0;
      score = 0;
      render();
    }

    nextButton.addEventListener('click', () => { position += 1; render(); });
    restartButton.addEventListener('click', start);
    quiz.querySelectorAll('.pq-mode button').forEach((button) => button.addEventListener('click', () => {
      mode = button.dataset.mode;
      quiz.querySelectorAll('.pq-mode button').forEach((item) => item.classList.toggle('active', item === button));
      start();
    }));
    showBest();
    if (patterns.length >= 4) start();
  }

  // ----- Risk/reward calculator -----
  const rr = document.querySelector('#rr-form');
  if (rr) {
    const fields = ['rr-entry', 'rr-stop', 'rr-target', 'rr-account', 'rr-risk'].map((id) => rr.querySelector(`#${id}`));
    const out = document.querySelector('#rr-result');
    const number = (input) => { const value = Number(String(input.value).replace(',', '.')); return Number.isFinite(value) ? value : NaN; };
    const money = (value) => value.toLocaleString('en-US', { maximumFractionDigits: 2 });
    function calculate() {
      const [entry, stop, target, account, riskPercent] = fields.map(number);
      out.innerHTML = '';
      const add = (label, value, note) => {
        const row = document.createElement('div');
        row.className = 'rr-out-row';
        const name = document.createElement('span');
        name.textContent = label;
        const strong = document.createElement('strong');
        strong.textContent = value;
        row.append(name, strong);
        if (note) { const small = document.createElement('small'); small.textContent = note; row.append(small); }
        out.append(row);
      };
      if (![entry, stop, target].every((v) => v > 0)) { add('Result', 'Enter entry, stop and target prices'); return; }
      if (entry === stop) { add('Result', 'The stop cannot equal the entry'); return; }
      const long = target > entry;
      if ((long && stop >= entry) || (!long && stop <= entry)) { add('Check your levels', long ? 'For a long idea the stop must be below entry' : 'For a short idea the stop must be above entry'); return; }
      const risk = Math.abs(entry - stop);
      const reward = Math.abs(target - entry);
      const ratio = reward / risk;
      const breakEven = 1 / (1 + ratio);
      add('Direction', long ? 'Long (target above entry)' : 'Short (target below entry)');
      add('Risk per unit', `${money(risk)} (${money((risk / entry) * 100)}%)`);
      add('Reward per unit', `${money(reward)} (${money((reward / entry) * 100)}%)`);
      add('Reward-to-risk', `${money(ratio)} : 1`, ratio < 1 ? 'The potential loss is larger than the potential gain.' : '');
      add('Break-even win rate', `${money(breakEven * 100)}%`, 'Before fees and slippage: the share of trades that must reach the target for this setup to break even.');
      if (account > 0 && riskPercent > 0) {
        const cash = account * (riskPercent / 100);
        const units = cash / risk;
        add('Amount at risk', money(cash));
        add('Position size', `${money(units)} units`, `Position value ≈ ${money(units * entry)}. Check that this fits your account and leverage limits.`);
      }
    }
    rr.addEventListener('input', calculate);
    rr.addEventListener('submit', (event) => { event.preventDefault(); calculate(); });
    calculate();
  }
})();
