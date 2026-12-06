/* ============================================================
   LEARN BY TYPING — guided topics typed line by line, with a
   narrator, score bar (time, WPM, accuracy) and "Show me".
   ============================================================ */
(function () {
  const esc = Lab.esc, C = Lab.content, WS = Lab.ws;
  const P = () => Lab.progress.get();
  const topicState = id => ((P().typing || {})[id]) || null;
  const author = () => Lab.site.author || 'Your tutor';

  function view(el) {
    const list = C.typing; const done = list.filter(t => (topicState(t.id) || {}).done).length;
    const nextT = list.find(t => !(topicState(t.id) || {}).done) || list[0];
    const greet = `Hi, I am ${author()}. Learn Playwright by typing real tests — one line at a time.`;
    el.innerHTML = `<div class="lbt-hello">${Lab.avatar(40)}<div><b>${esc(author())}</b><p id="lbt-greet" aria-label="${esc(greet)}"></p></div></div>
<button class="lbt-start" data-open="typing:${nextT.id}"><span class="li-ic">${nextT.icon}</span><span><b>${done ? 'Continue the learning path' : 'Start the learning path'}</b><small>${esc(nextT.title)}</small></span><span>→</span></button>
<p class="muted small center">${done} of ${list.length} topics done</p>
<div class="sec-h">Topics</div>
${list.map(t => { const s = topicState(t.id); const lines = t.steps.reduce((a, s2) => a + s2[2].split('\n').length, 0); const status = s && s.done ? '<span class="pill ok">Done</span>' : s && s.line ? '<span class="pill">In progress</span>' : t === nextT ? '<span class="pill acc">Next</span>' : ''; return `<button class="topic ${t === nextT ? 'next' : ''}" data-open="typing:${t.id}"><span class="t-ic">${t.icon}</span><span class="t-b"><b>${esc(t.title)}</b>${status}<span>${esc(t.summary)}</span><span class="t-meta">≡ ${lines} lines · ◷ about 5 min${s && s.done ? ` · ${s.wpm} wpm · ${s.acc}%` : ''}</span><span class="pill">${esc(t.level)}</span></span><span>›</span></button>`; }).join('')}
<p class="sb-note">Picking a topic opens its own file in tests/practice/. Your typed test is saved there, ready to run.</p>`;
    const g = el.querySelector('#lbt-greet'); let k = 0; const iv = setInterval(() => { if (!g.isConnected || k > greet.length) return clearInterval(iv); g.textContent = greet.slice(0, k++); }, 28);
  }
  Lab.registerView({ id: 'learn', title: 'Learn by typing', icon: '<path d="M3 9l9-5 9 5-9 5z"/><path d="M7 11v5c3 2 7 2 10 0v-5"/><path d="M21 9v5"/>', order: 50, render: view });
  Lab.on('progress', e => { if (e && e.area === 'typing') Lab.ide.refreshView('learn'); });

  // expand steps into typed lines: [{narr, comment, code, stepIndex, first}]
  function linesOf(t) {
    const out = [];
    t.steps.forEach((s, si) => s[2].split('\n').forEach((code, j) => out.push({ narr: s[0], comment: j === 0 ? s[1] : null, why: s[3] || null, code, si, first: j === 0 })));
    return out;
  }
  const qn = c => (c === '"' || c === '`' ? "'" : c);           // quotes are interchangeable
  const normChar = (a, b) => qn(a) === qn(b);
  const whyOf = l => l.why || (l.comment ? l.comment.replace(/^\s*\/\/\s*/, '') : (l.narr || '').replace(/\s+/g, ' ').trim());

  function typingTab(el, id, tab) {
    const t = C.typing.find(x => x.id === id); if (!t) return;
    const L = linesOf(t);
    const saved = topicState(id) || {};
    let cur = saved.done ? 0 : (saved.line || 0), errors = 0, keys = 0, correct = 0, started = null, hints = 0, timerIv = null;
    const S = () => Lab.settings();
    let advancing = false, lastBad = false, carry = '';
    // Keep typing working wherever focus is: if a key arrives while a button (or the page) has focus,
    // send it to the hidden typing input instead of letting Space press "Show me" or scroll the page.
    const redirect = e => {
      if (!el.isConnected) { document.removeEventListener('keydown', redirect, true); return; }
      const inp = el.querySelector('#ty-in'); if (!inp || e.target === inp || el.offsetParent === null) return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented || document.body.classList.contains('on-landing')) return;
      const t = e.target, tag = t && t.tagName;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (t && t.isContentEditable) || (t && t.closest && t.closest('.confirm'))) return;
      if (t !== document.body && !(t && el.contains(t))) return;
      if (!(e.key === ' ' || e.key === 'Backspace' || e.key.length === 1)) return;
      e.preventDefault(); inp.focus({ preventScroll: true });
      inp.value = e.key === 'Backspace' ? inp.value.slice(0, -1) : inp.value + e.key;
      inp.dispatchEvent(new Event('input'));
    };
    document.addEventListener('keydown', redirect, true);
    const setState = (txt, cls) => { const h = el.querySelector('#ty-hint'); if (h) { h.textContent = txt; h.className = 'ty-state ' + (cls || ''); } };
    function build() {
      el.innerHTML = `<div class="typing">
<div class="score" ${S().scoreBar === false ? 'hidden' : ''}><span>⏱ <b id="ty-time">0:00</b></span><span>⚡ <b id="ty-wpm">–</b> wpm</span><span>◎ <b id="ty-acc">–</b> accuracy</span><span>Line <b id="ty-line">1</b> of ${L.length}</span><span class="ty-state muted" id="ty-hint">Starts at your first key</span><span class="sp"></span><label class="tgl"><input type="checkbox" id="ty-full" ${S().showFull ? 'checked' : ''}> Show full code</label><button class="btn sm" id="ty-restart">↺ Restart</button></div>
<div class="ty-path muted small">workspace › ${esc(t.file.split('/').join(' › '))}</div>
<div class="step-card"><div class="sc-av">${Lab.avatar(36)}<button class="ib sm" id="ty-voice" title="Voice on/off" aria-label="Voice on or off">${S().voice === false ? '🔇' : '🔊'}</button></div><div class="sc-b"><div class="sc-h"><b>${esc(t.title.toUpperCase())} · STEP <span id="ty-step">1</span> OF ${t.steps.length}</b><span class="sp"></span><button class="link" id="ty-show">Show me</button><button class="link" id="ty-pause">Pause (Esc)</button><button class="link" id="ty-finish">Finish the test for me</button></div><p id="ty-narr"></p><p class="sc-why muted small" id="ty-why" hidden></p><p class="muted small" id="ty-tip">⌨ Just start typing this line. It checks each character; quotes can be ' or ". Wrong key? Press Backspace.</p></div></div>
<div class="ty-code" id="ty-code" tabindex="-1"></div>
<div id="ty-done" hidden></div></div>`;
      el.querySelector('#ty-full').onchange = e => { Lab.setSetting('showFull', e.target.checked); paint(); };
      el.querySelector('#ty-restart').onclick = () => { cur = 0; errors = keys = correct = hints = 0; started = null; save(); build(); };
      el.querySelector('#ty-show').onclick = () => { const inp = el.querySelector('#ty-in'); if (inp) { inp.value = L[cur].code.trim(); hints++; onType(); } };
      el.querySelector('#ty-pause').onclick = () => { Lab.speech.stop(); setState('Paused', 'warn'); };
      el.querySelector('#ty-finish').onclick = () => Lab.confirmInline(el.querySelector('#ty-finish'), 'Fill in the rest of the test for you?', () => { for (; cur < L.length; cur++) {} finish(); });
      el.querySelector('#ty-voice').onclick = e => { Lab.setSetting('voice', S().voice === false); e.target.textContent = S().voice === false ? '🔇' : '🔊'; if (S().voice === false) Lab.speech.stop(); };
      paint();
    }
    function paint() {
      const box = el.querySelector('#ty-code'); if (!box) return;
      if (cur >= L.length) return finish();
      advancing = false; lastBad = false;
      let n = 0, h = '';
      const row = (txt, cls, inner) => `<div class="ty-row ${cls}"><span class="ln">${++n}</span>${inner || `<code>${esc(txt)}</code>`}</div>`;
      L.forEach((l, i) => {
        if (i < cur) { if (l.comment) h += row(l.comment, 'cmt'); h += row(l.code, 'ok'); }
        else if (i === cur) {
          if (l.comment) h += row(l.comment, 'cmt');
          const ind = (/^\s*/.exec(l.code) || [''])[0];
          h += row('', 'cur', `<span class="ty-ind">${ind.replace(/ /g, '&nbsp;')}</span><code class="ty-type" id="ty-type"></code><input id="ty-in" class="ty-in-hidden" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Type: ${esc(l.code.trim())}">`);
        } else if (S().showFull) { if (l.comment) h += row(l.comment, 'ghost cmt'); h += row(l.code, 'ghost'); }
      });
      box.innerHTML = h;
      box.onclick = () => { const i = el.querySelector('#ty-in'); if (i) i.focus(); };
      const L0 = L[cur];
      el.querySelector('#ty-step').textContent = L0.si + 1; el.querySelector('#ty-line').textContent = cur + 1;
      const why = el.querySelector('#ty-why'); if (why) { why.hidden = true; why.textContent = ''; }
      if (started) setState('Typing…', '');
      const narr = el.querySelector('#ty-narr');
      if (L0.first) { narr.textContent = ''; const txt = L0.narr; let k = 0; const iv = setInterval(() => { if (!narr.isConnected || k > txt.length) return clearInterval(iv); narr.textContent = txt.slice(0, k++); }, 14); Lab.speech.speak(txt); }
      else narr.textContent = L0.narr;
      const inp = el.querySelector('#ty-in');
      inp.value = carry; carry = '';
      inp.oninput = onType;
      inp.onkeydown = e => { if (e.key === 'Escape') { Lab.speech.stop(); setState('Paused', 'warn'); } if (e.key === 'Enter') { e.preventDefault(); onType(); } if (e.key === 'Tab') e.preventDefault(); };
      if (inp.value) onType(); else renderType();
      inp.focus({ preventScroll: true }); setTimeout(() => inp.focus({ preventScroll: true }), 30);
      box.querySelector('.ty-row.cur').scrollIntoView({ block: 'nearest' });
    }
    // Build the character overlay from the hidden input value.
    function renderType() {
      const L0 = L[cur]; if (!L0) return;
      const T = L0.code.trim(), V = (el.querySelector('#ty-in') || {}).value || '';
      let k = 0; while (k < V.length && k < T.length && normChar(V[k], T[k])) k++;
      const wrong = V.length > k;                 // a key beyond the matched prefix is wrong/extra
      lastBad = wrong;
      const slot = document.getElementById('ty-type'); if (!slot) return;
      let html = '';
      for (let i = 0; i < T.length; i++) {
        const ch = T[i] === ' ' ? '&nbsp;' : esc(T[i]);
        const cls = i < k ? 'c-ok' : i === k ? (wrong ? 'c-next c-bad' : 'c-next') : 'c-todo';
        if (i === k && !wrong) html += '<span class="c-caret"></span>';
        html += `<span class="${cls}">${ch}</span>`;
      }
      if (k >= T.length && !wrong) html += '<span class="c-caret"></span>';
      slot.innerHTML = html;
      const why = el.querySelector('#ty-why');
      if (wrong) { setState('✗ Not quite — press Backspace', 'bad'); if (why) why.hidden = true; }
      else if (k < T.length) setState(`Typing…  next: “${T[k] === ' ' ? '␣' : T[k]}”`, '');
      return { T, V, k, wrong, done: k >= T.length && !wrong && V.length === T.length };
    }
    function onType() {
      const inp = el.querySelector('#ty-in'); if (!inp) return;
      if (advancing) { carry = inp.value.slice(L[cur].code.trim().length); return; }
      if (!started) { started = Date.now(); timerIv = setInterval(stats, 500); }
      keys++;
      const r = renderType();
      if (!r) return;
      if (r.wrong) errors++; else correct++;
      stats();
      if (r.done) lineDone();
    }
    function lineDone() {
      advancing = true;
      const L0 = L[cur];
      const row = el.querySelector('.ty-row.cur'); if (row) row.classList.add('just-done');
      setState('✓ Line done', 'ok');
      const why = el.querySelector('#ty-why'); const w = whyOf(L0);
      if (why && w) { why.hidden = false; why.textContent = '✓ ' + w; }
      const last = cur >= L.length - 1;
      setTimeout(() => { setState(last ? 'Finishing…' : 'Clock waiting…', 'muted'); }, 350);
      setTimeout(() => { cur++; save(); paint(); }, 820);        // a natural pause between lines
    }
    function stats() {
      if (!started) return;
      const s = Math.round((Date.now() - started) / 1000);
      const q = id2 => el.querySelector(id2); if (!q('#ty-time')) return clearInterval(timerIv);
      q('#ty-time').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      q('#ty-wpm').textContent = s > 3 ? Math.round(correct / 5 / (s / 60)) : '–';
      q('#ty-acc').textContent = keys ? Math.max(0, Math.round((keys - errors) / keys * 100)) + '%' : '–';
    }
    function code() { return L.map(l => (l.comment ? l.comment + '\n' : '') + l.code).join('\n').replace(/\n(?=\/\/ )/g, '\n\n').replace(/^\n+/, '') + '\n'; }
    function save(done) {
      const p = Lab.progress.get(); p.typing = p.typing || {};
      const s = started ? Math.round((Date.now() - started) / 1000) : 0;
      p.typing[id] = Object.assign({}, p.typing[id], { line: cur, at: Date.now() }, done ? { done: true, wpm: s ? Math.round(correct / 5 / (s / 60)) : 0, acc: keys ? Math.round((keys - errors) / keys * 100) : 100, secs: s, hints } : {});
      Lab.store.set('progress', p); Lab.emit('progress', { area: 'typing', id });
    }
    function finish() {
      clearInterval(timerIv);
      WS.write(t.file, code());
      save(true);
      const s = topicState(id);
      const nx = C.typing[C.typing.indexOf(t) + 1];
      Lab.speech.speak(`Well done! You typed the whole test. Now run it.`);
      el.querySelector('#ty-code').innerHTML = `<pre class="cb-pre">${esc(code())}</pre>`; Lab.colorize(el);
      const d = el.querySelector('#ty-done'); d.hidden = false;
      d.innerHTML = `<div class="ty-fin"><h2>🎉 Topic complete</h2><p>${s.wpm} words per minute · ${s.acc}% accuracy · ${Math.floor(s.secs / 60)}:${String(s.secs % 60).padStart(2, '0')}${s.hints ? ` · ${s.hints} hint${s.hints > 1 ? 's' : ''}` : ''}</p><p>Saved to <code>${esc(t.file)}</code>.</p><div class="row"><button class="btn pri" id="ty-run">▶ Run this test</button>${nx ? `<button class="btn" data-open="typing:${nx.id}">Next topic: ${esc(nx.title)} →</button>` : ''}<button class="btn ghost" id="ty-again">↺ Type it again</button></div></div>`;
      d.querySelector('#ty-run').onclick = () => { Lab.ide.open('file', t.file); WS.run(t.file); };
      d.querySelector('#ty-again').onclick = () => { cur = 0; errors = keys = correct = hints = 0; started = null; build(); };
    }
    build();
  }
  Lab.registerTabType('typing', { title: id => (C.typing.find(x => x.id === id) || {}).title || 'Typing', icon: '⌨️', render: typingTab, onClose: () => Lab.speech.stop() });
})();
