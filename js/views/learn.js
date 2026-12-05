/* ============================================================
   LESSONS & SAMPLES — sidebar view + lesson, roadmap, code
   explainer, live coding and flashcard pages.
   ============================================================ */
(function () {
  const esc = Lab.esc, C = Lab.content, WS = Lab.ws;
  const P = () => Lab.progress.get();
  const isDone = n => !!(P().read || {})[n];
  const chap = n => C.book && C.book.chapters.find(c => c.n === +n);
  const author = () => Lab.site.author || 'Your tutor';
  const initials = n => n.split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase();
  Lab.avatar = (size = 34) => `<span class="avatar" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.4)}px" aria-hidden="true">${esc(initials(author()))}</span>`;

  // ---------- where a chapter lives ----------
  function locate(n) {
    n = +n;
    const m = C.modules.find(x => x.chapters.includes(n));
    if (m) return { group: 'Playwright roadmap', mod: m, modIndex: C.modules.indexOf(m) + 1, list: m.chapters, i: m.chapters.indexOf(n) };
    return { group: C.basics.title, mod: null, list: C.basics.chapters, i: C.basics.chapters.indexOf(n) };
  }
  const order = () => [...C.basics.chapters, ...C.modules.flatMap(m => m.chapters)];
  Lab.nextLesson = () => { const o = order(); const roadmapFirst = C.modules.flatMap(m => m.chapters); return roadmapFirst.find(n => !isDone(n)) || o.find(n => !isDone(n)) || o[0]; };

  // ---------- speech (audio tutor / narrator) ----------
  const synth = window.speechSynthesis;
  if (!Lab.speech) Lab.speech = {
    ok: !!synth,
    speak(text, onend, rate) {
      if (!synth || Lab.settings().voice === false) { if (onend) setTimeout(onend, Math.min(6000, 400 + text.length * 45 / (rate || 1))); return; }
      try { synth.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = (rate || 1) * (Lab.settings().voiceRate || 1); u.lang = 'en-US'; if (onend) { u.onend = onend; u.onerror = onend; } synth.speak(u); } catch (e) { if (onend) onend(); }
    },
    stop() { try { synth && synth.cancel(); } catch (e) {} },
  };
  Lab.on('tab-activated', () => Lab.speech.stop());

  // ---------- linkify bare URLs inside rendered text ----------
  Lab.linkify = root => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('a,pre,button,code.no-link') ? NodeFilter.FILTER_REJECT : /https?:\/\//.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
    const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(n => {
      const frag = document.createDocumentFragment(); let last = 0; const s = n.nodeValue;
      s.replace(/https?:\/\/[^\s<>"')\]]+[^\s<>"')\].,;:]/g, (m, i) => { frag.appendChild(document.createTextNode(s.slice(last, i))); const a = document.createElement('a'); a.href = m; a.textContent = m; a.target = '_blank'; a.rel = 'noopener noreferrer'; frag.appendChild(a); last = i + m.length; return m; });
      frag.appendChild(document.createTextNode(s.slice(last))); n.replaceWith(frag);
    });
    root.querySelectorAll('a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener noreferrer'; });
  };

  // ---------- code block helper ----------
  let codeId = 0; const codeStore = {};
  Lab.codeBlock = (code, label, opts = {}) => {
    const id = 'cb' + (++codeId); codeStore[id] = code;
    return `<div class="codeblk"><div class="cb-h"><span>${esc(label || 'TYPESCRIPT')}</span><span class="cb-a">${opts.open !== false ? `<button class="btn sm ghost" data-cb-open="${id}" title="Open in the editor">▶ Open as test file</button>` : ''}<button class="btn sm" data-cb-copy="${id}">Copy</button></span></div><pre class="cb-pre" data-lang="typescript">${esc(code)}</pre></div>`;
  };
  Lab.colorize = root => {
    if (!Lab.monaco) { Lab.on('monaco-ready', () => Lab.colorize(root)); return; }
    root.querySelectorAll('pre.cb-pre:not(.colored)').forEach(pre => { pre.classList.add('colored'); Lab.monaco.editor.colorize(pre.textContent, 'typescript', { tabSize: 2 }).then(h => { pre.innerHTML = h; }); });
  };
  function wrapAsTest(code, name) {
    if (/\btest\s*\(/.test(code) && /@playwright\/test/.test(code)) return code;
    if (/\btest\s*\(/.test(code)) return `import { test, expect } from '@playwright/test';\n\n${code}\n`;
    const body = code.split('\n').map(l => '  ' + l).join('\n');
    return `import { test, expect } from '@playwright/test';\n\n// Snippet from: ${name}\n// It may use example URLs — the sandbox opens https://practice.qa only.\ntest('${name.replace(/'/g, '')}', async ({ page, request, context }) => {\n${body}\n});\n`;
  }
  Lab.openCodeAsFile = (code, base, title) => {
    let p = `scratch/${base}.spec.ts`, i = 2; while (WS.exists(p) && WS.read(p) !== wrapAsTest(code, title)) p = `scratch/${base}-${i++}.spec.ts`;
    if (!WS.exists(p)) WS.write(p, wrapAsTest(code, title));
    Lab.ide.open('file', p);
  };
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-cb-copy]'); if (c) { Lab.copy(codeStore[c.dataset.cbCopy]); return; }
    const o = e.target.closest('[data-cb-open]'); if (o) { const t = Lab.ide.active(); Lab.openCodeAsFile(codeStore[o.dataset.cbOpen], (t ? t.kind + '-' + t.id : 'snippet').replace(/[^\w-]/g, ''), t ? (Lab.tabTypes[t.kind] ? Lab.tabTypes[t.kind].title(t.id) : 'snippet') : 'snippet'); }
  });

  // ======================= sidebar view =======================
  const sec = (id, title, count, body, badge) => { const col = (Lab.store.get('lsCollapsed', {}))[id]; return `<div class="ls-sec"><button class="ls-h" data-ls="${id}" aria-expanded="${!col}"><span class="chev">${col ? '▸' : '▾'}</span>${esc(title)}${badge ? ' <span class="pill new">NEW</span>' : ''}<span class="cnt">${count}</span></button>${col ? '' : `<div class="ls-b">${body}</div>`}</div>`; };
  function view(el) {
    const q = (Lab.store.get('lsQuery', '') || '').toLowerCase();
    const book = C.book;
    const match = t => !q || t.toLowerCase().includes(q);
    const chText = n => { const c = chap(n); return c ? c.title + ' ' + c.blocks.map(b => b.h || b.code || '').join(' ') : ''; };
    const last = Lab.store.get('lastLesson', null);
    let h = `<input class="sb-input" id="ls-q" placeholder="Search lessons, samples, snippets" value="${esc(Lab.store.get('lsQuery', ''))}" aria-label="Search lessons">
<p class="sb-intro">Every lesson and sample opens as a page: listen or read, run the code, then try it yourself.</p>`;
    if (last && chap(last.n) && !q) h += `<button class="continue" data-open="lesson:${last.n}"><span>Continue where you left off</span><b>Ch ${last.n} · ${esc(chap(last.n).title)}</b><em>${last.pct || 0}% read</em></button>`;
    const live = C.liveCoding.filter(x => match(x.title + ' ' + x.summary));
    if (live.length) h += sec('live', 'Live coding', '', live.map(x => `<button class="ls-i" data-open="live:${x.id}"><span class="li-ic">🎬</span><span>${esc(x.title)}</span>${(P().live || {})[x.id] ? '<span class="ok">✓</span>' : ''}</button>`).join(''), true);
    const ex = C.explainers.filter(x => match(x.title + ' ' + x.summary + ' ' + x.code));
    if (ex.length) h += sec('explain', 'Code explainer samples', '', ex.map(x => `<button class="ls-i" data-open="explainer:${x.id}"><span class="li-ic">${x.icon}</span><span>${esc(x.title)}</span>${(P().explain || {})[x.id] ? '<span class="ok">✓</span>' : ''}</button>`).join(''));
    if (book) {
      const total = C.modules.reduce((a, m) => a + m.chapters.length, 0), done = C.modules.reduce((a, m) => a + m.chapters.filter(isDone).length, 0);
      const mods = C.modules.map((m, i) => {
        const ls = m.chapters.filter(n => match(chText(n)));
        if (!ls.length) return '';
        const open = q || (Lab.store.get('modOpen', {}))[m.id];
        return `<div class="mod"><button class="mod-h" data-mod="${m.id}" aria-expanded="${!!open}"><span class="chev">${open ? '▾' : '▸'}</span><span class="li-ic">${m.icon}</span><span>Module ${i + 1} · ${esc(m.title)}</span><span class="cnt">${m.chapters.filter(isDone).length}/${m.chapters.length}</span></button>${open ? ls.map((n, j) => `<button class="ls-i les" data-open="lesson:${n}"><span class="num">${m.chapters.indexOf(n) + 1}.</span><span>${esc(chap(n).title)}</span>${isDone(n) ? '<span class="ok">✓</span>' : ''}</button>`).join('') : ''}</div>`;
      }).join('');
      if (mods) h += sec('roadmap', 'Playwright roadmap', `${done}/${total}`, mods + `<button class="ls-i more" data-open="roadmap:home"><span class="li-ic">🗺️</span><span>Open the full roadmap</span></button>`);
      const bs = C.basics.chapters.filter(n => match(chText(n)));
      if (bs.length) h += sec('basics', C.basics.title, `${C.basics.chapters.length} lessons`, bs.map(n => `<button class="ls-i les" data-open="lesson:${n}"><span class="num">${C.basics.chapters.indexOf(n) + 1}.</span><span>${esc(chap(n).title)}</span>${isDone(n) ? '<span class="ok">✓</span>' : ''}</button>`).join(''));
      if (Lab.site.features.flashcards) {
        const decks = Lab.decks().filter(d => match(d.title));
        if (decks.length) h += sec('cards', 'Interview flashcards', '', decks.map(d => { const k = Object.keys((P().cards || {})[d.id] || {}).length; return `<button class="ls-i" data-open="cards:${d.id}"><span class="li-ic">🃏</span><span>${esc(d.title)}</span><span class="cnt">${k}/${d.cards.length}</span></button>`; }).join(''), true);
      }
    } else h += '<p class="muted pad">Loading lessons…</p>';
    el.innerHTML = h;
    const inp = el.querySelector('#ls-q');
    inp.oninput = Lab.debounce(() => { Lab.store.set('lsQuery', inp.value); Lab.ide.refreshView('lessons'); setTimeout(() => { const i = document.getElementById('ls-q'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 0); }, 250);
    el.onclick = e => {
      const s = e.target.closest('[data-ls]'); if (s) { const c = Lab.store.get('lsCollapsed', {}); c[s.dataset.ls] = !c[s.dataset.ls]; Lab.store.set('lsCollapsed', c); Lab.ide.refreshView('lessons'); return; }
      const m = e.target.closest('[data-mod]'); if (m) { const o = Lab.store.get('modOpen', {}); o[m.dataset.mod] = !o[m.dataset.mod]; Lab.store.set('modOpen', o); Lab.ide.refreshView('lessons'); }
    };
  }
  Lab.registerView({ id: 'lessons', title: 'Lessons & samples', icon: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/><path d="M8 7h6M8 11h6"/>', order: 40, feature: 'lessons', render: view });
  Lab.on('book-loaded', () => Lab.ide && Lab.ide.refreshView('lessons'));
  Lab.on('progress', () => Lab.ide.refreshView('lessons'));
  Lab.on('book-loaded', () => { const t = Lab.ide.active(); if (t && ['lesson', 'roadmap', 'cards', 'welcome'].includes(t.kind)) Lab.ide.open(t.kind, t.id); });

  // ======================= lesson page =======================
  const CALL_GROUP = { warn: 'mistake', avoid: 'mistake', interview: 'interview', tip: 'tip', note: 'tip', new: 'tip' };
  function renderBlock(b) {
    switch (b.t) {
      case 'h2': return `<h2 class="l-h2">${b.h}</h2>`;
      case 'h3': return `<h3 class="l-h3">${b.h}</h3>`;
      case 'p': return `<p>${b.h}</p>`;
      case 'quote': return `<blockquote>${b.h}</blockquote>`;
      case 'ul': return `<ul>${b.items.map(i => `<li>${i}</li>`).join('')}</ul>`;
      case 'ol': return `<ol>${b.items.map(i => `<li>${i}</li>`).join('')}</ol>`;
      case 'code': return Lab.codeBlock(b.code, b.file || 'TYPESCRIPT');
      case 'table': return `<div class="scroll"><table class="l-tbl stack"><thead><tr>${b.head.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      case 'call': return `<div class="call call-${b.k}"><b>${esc(b.label)}</b><div>${b.h}</div></div>`;
    }
    return '';
  }
  function lesson(el, id, tab) {
    const c = chap(id);
    if (!c) { el.innerHTML = '<p class="pad muted">Loading lesson…</p>'; return; }
    const loc = locate(c.n), part = C.book.parts[c.part - 1];
    const blocks = c.blocks;
    const firstH = blocks.findIndex(b => b.t === 'h2');
    const intro = blocks.slice(0, firstH < 0 ? 1 : firstH).filter(b => b.t === 'p' || b.t === 'quote');
    const rest = blocks.slice(firstH < 0 ? 1 : firstH);
    const groups = { mistake: [], tip: [], interview: [] };
    const body = rest.map(b => { if (b.t === 'call' && CALL_GROUP[b.k]) { groups[CALL_GROUP[b.k]].push(b); return ''; } return renderBlock(b); }).join('');
    const chal = C.challenges.filter(x => x.ch === c.n);
    const practiceFile = C.chapterPractice[c.n];
    const docs = (C.docs[c.n] || []);
    const prev = loc.list[loc.i - 1], next = loc.list[loc.i + 1];
    const crumb = loc.mod ? `<button class="link" data-open="roadmap:home">Playwright roadmap</button> › <span>Module ${loc.modIndex} · ${esc(loc.mod.title)}</span> › <span>Lesson ${loc.i + 1} of ${loc.list.length}</span>` : `<span>${esc(loc.group)}</span> › <span>Lesson ${loc.i + 1} of ${loc.list.length}</span>`;
    const tryBox = chal.length ? chal.map(ch => {
      const done = (P().challenges || {})[ch.id];
      return `<div class="try"><div class="try-h">✎ Try it yourself${done ? ' <span class="pill ok">Done</span>' : ''}</div><p><b>${esc(ch.title)}.</b> ${esc(ch.goal)}</p><p class="small"><b>Done when:</b> the test passes in the sandbox${ch.needs ? ' and uses ' + ch.needs.map(r => '<code>' + esc(String(r).replace(/^\/|\/$/g, '').replace(/\\/g, '').replace(/\(\?:?|\)|\|.*$/g, '').slice(0, 30)) + '</code>').join(', ') : ''}${ch.ban ? ' — without ' + ch.ban.map(r => '<code>' + esc(String(r).replace(/^\/|\/$/g, '').replace(/\\/g, '').slice(0, 20)) + '</code>').join(', ') : ''}.</p>
<details class="hint"><summary>💡 Show a hint</summary><code>${esc(ch.hint)}</code></details>
<div class="row"><button class="btn pri" data-start="${ch.id}">✎ Start a test for this</button><button class="btn" data-check="${ch.id}">✓ Check my solution</button><button class="btn ghost" data-pa="${esc(guessRoute(ch))}">Open the practice page ↗</button></div></div>`;
    }).join('') : `<div class="try"><div class="try-h">✎ Try it yourself</div><p>${practiceFile ? `Open <code>${esc(practiceFile)}</code>, change one step, and run it. Then break it on purpose and read the error.` : c.n <= 18 ? 'Click <b>Open as test file</b> on any code block above, run it, and read the output in the Terminal and Debug console. Change a value and run it again.' : 'Pick a code block above, open it as a test file and adapt it to the practice apps (https://practice.qa — /shop, /widgets, /todo, /users).'}</p><div class="row">${practiceFile ? `<button class="btn pri" data-open="file:${esc(practiceFile)}">Open ${esc(practiceFile.split('/').pop())}</button>` : ''}<button class="btn ghost" data-pa="/">Open the practice apps ↗</button></div></div>`;
    const coll = (key, icon, title, list) => list.length ? `<details class="coll"><summary>${icon} ${title}${list.length > 1 ? ` <span class="cnt">${list.length}</span>` : ''}</summary>${list.map(b => `<div class="call call-${b.k}"><b>${esc(b.label)}</b><div>${b.h}</div></div>`).join('')}</details>` : '';
    el.innerHTML = `<article class="lesson">
<nav class="crumbs">${crumb}</nav>
<h1>${esc(c.title)}</h1>
<p class="l-meta">Part ${c.part} · ${esc(part ? part.title : '')} · ${c.page ? `Chapter ${c.n} · from the notes, page ${c.page}` : `Lesson by ${esc(author())}`}</p>
<div class="tutor" id="tutor"><button class="tut-play" aria-label="Play audio tutor">▶</button><div class="tut-b"><div><b>🎧 Audio tutor</b> <span class="pill">EXPERIMENTAL</span> <span class="muted">listen while you read</span></div><div class="tut-bar"><i style="width:0%"></i></div></div><span class="tut-t">0 / 0</span><select class="tut-rate" aria-label="Speed"><option value="0.85">0.85×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option></select></div>
<h4 class="l-lbl">Why you need it</h4>
${intro.map(renderBlock).join('') || `<p>${esc(part ? part.intro : '')}</p>`}
${body}
<section class="cc" id="cc" data-n="${c.n}"><h4 class="l-lbl">Complete code: everything in this lesson</h4><p class="muted small">Loading…</p></section>
${tryBox}
${coll('m', '⚠️', 'Common mistake', groups.mistake)}${coll('t', '🔍', 'Debugging tip', groups.tip)}${coll('i', '💼', 'Interview question', groups.interview)}
${docs.length ? `<div class="docs"><h4 class="l-lbl">Go deeper — official docs</h4><ul>${docs.map(d => `<li><a href="${esc(d.u)}" target="_blank" rel="noopener noreferrer">${esc(d.t)} ↗</a></li>`).join('')}</ul></div>` : ''}
<div class="done-row ${isDone(c.n) ? 'is-done' : ''}"><span class="ring">${isDone(c.n) ? '✓' : ''}</span><span>${isDone(c.n) ? 'You finished this lesson.' : 'Finished this lesson? Mark it as done to track your progress.'}</span><button class="btn" data-done="${c.n}">${isDone(c.n) ? 'Mark as not done' : '✓ Mark as done'}</button></div>
<nav class="pager">${prev ? `<button class="btn" data-open="lesson:${prev}">← Previous</button>` : '<span></span>'}<span>${loc.i + 1} of ${loc.list.length}</span>${next ? `<button class="btn pri" data-open="lesson:${next}">Next lesson →</button>` : (loc.mod && C.modules[loc.modIndex] ? `<button class="btn pri" data-open="lesson:${C.modules[loc.modIndex].chapters[0]}">Next module →</button>` : '<span></span>')}</nav>
</article>`;
    Lab.linkify(el); Lab.colorize(el);
    // progress & resume
    const save = Lab.debounce(() => { const max = el.scrollHeight - el.clientHeight; const pct = max > 0 ? Math.min(100, Math.round(el.scrollTop / max * 100)) : 100; tab.state.scroll = el.scrollTop; Lab.store.set('lastLesson', { n: c.n, pct, at: Date.now() }); Lab.ide.saveSession(); }, 400);
    el.onscroll = save; save();
    el.onclick = e => {
      const st = e.target.closest('[data-start]'); if (st) { Lab.startChallenge(st.dataset.start); return; }
      const ck = e.target.closest('[data-check]'); if (ck) { Lab.checkChallenge(ck.dataset.check); return; }
      const pa = e.target.closest('[data-pa]'); if (pa) { window.PA.navigate(pa.dataset.pa); Lab.ide.revealPractice(); }
    };
    completeCode(el, c);
    tutor(el, blocks);
  }

  // ---------- complete code for the whole lesson: fetch, show, run, print console ----------
  const ccCache = {};
  async function completeCode(el, c) {
    const box = el.querySelector('#cc'); if (!box) return;
    const nn = String(c.n).padStart(2, '0'), src = `data/lesson-code/ch${nn}.spec.ts`, wsPath = `lessons/ch${nn}.spec.ts`;
    let code = ccCache[c.n];
    if (code === undefined) { try { const r = await fetch(src); code = r.ok ? await r.text() : null; } catch (e) { code = null; } ccCache[c.n] = code; }
    if (!box.isConnected) return;
    const head = '<h4 class="l-lbl">Complete code: everything in this lesson</h4>';
    if (!code) { box.innerHTML = head + '<p class="muted">The complete runnable file for this lesson is coming soon. Meanwhile, use <b>Open as test file</b> on the code blocks above.</p>'; return; }
    const tests = (code.match(/\btest\(\s*'/g) || []).length;
    box.innerHTML = head + `<p class="small">One file that covers every topic above: <b>${tests} tests</b>, each printing what it does to the console. Run it and read the output below.</p>
      <div class="cc-bar"><button class="btn pri" data-ccrun>▶ Run it</button><button class="btn" data-ccopen>Open in editor</button><button class="btn ghost" data-cccopy>Copy</button><span class="cc-st muted small"></span></div>
      <pre class="cb-pre cc-code"></pre><div class="cc-out" hidden><div class="cc-out-h">Console output</div><pre></pre></div>`;
    box.querySelector(".cc-code").textContent = code; Lab.colorize(box);
    const st = box.querySelector('.cc-st'), out = box.querySelector('.cc-out'), pre = out.querySelector('pre');
    const ensure = () => { if (!WS.exists(wsPath) || WS.read(wsPath) !== code) WS.write(wsPath, code); };
    box.querySelector('[data-cccopy]').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(code).then(() => Lab.toast('Copied'), () => {}); };
    box.querySelector('[data-ccopen]').onclick = () => { ensure(); Lab.ide.open('file', wsPath); };
    box.querySelector('[data-ccrun]').onclick = async e => {
      const btn = e.currentTarget; ensure(); btn.disabled = true; out.hidden = false; pre.textContent = ''; st.textContent = 'Running…';
      const line = (t, cls) => { const d = document.createElement('div'); if (cls) d.className = cls; d.textContent = t; pre.appendChild(d); pre.scrollTop = pre.scrollHeight; };
      const fmtA = a => a.map(x => typeof x === 'string' ? x : (() => { try { return JSON.stringify(x); } catch (_) { return String(x); } })()).join(' ');
      const offs = [Lab.on('console', m => line(fmtA(m.args || []), m.kind === 'error' ? 'err' : m.kind === 'warn' ? 'warn' : '')),
        Lab.on('test-done', r => line(`${r.status === 'passed' ? '✓' : r.status === 'skipped' ? '−' : '✗'} ${r.title}${r.error ? '  — ' + String(r.error.message || r.error).split('\n')[0] : ''}`, 'tst ' + r.status))];
      try { await WS.run([wsPath]); } catch (err) { line(String(err.message || err), 'err'); }
      offs.forEach(f => f && f()); btn.disabled = false;
      const res = Object.values(WS.results || {}).filter(r => r.file === wsPath), pass = res.filter(r => r.status === 'passed').length;
      st.textContent = `${pass} of ${tests} passed`; Lab.progress.mark('cc', c.n);
    };
  }
  function guessRoute(ch) { const s = ch.code + ch.goal; const m = /goto\('([^']+)'\)/.exec(ch.code); if (m) return m[1]; if (/booking|api/i.test(s)) return '/users'; return '/shop'; }

  function tutor(el, blocks) {
    const box = el.querySelector('#tutor');
    const parts = [];
    const els = [...el.querySelectorAll('.lesson > p, .lesson > h2, .lesson > ul, .lesson > ol, .lesson > blockquote, .lesson > .call')];
    const N = Lab.narrate, title = (el.querySelector('.lesson h1') || {}).textContent || 'this lesson';
    if (N && els[0]) parts.push({ s: N.open(title), x: els[0] });
    els.forEach(x => {
      if (N && x.tagName === 'H2') { parts.push({ s: N.heading(x.textContent.trim()), x }); return; }
      const call = N && x.classList.contains('call') ? (/call-(\w+)/.exec(x.className) || [])[1] : null;
      let t = x.textContent.replace(/\s+/g, ' ').trim();
      if (call) { const b = x.querySelector('b'); if (b) t = t.slice(b.textContent.length).trim(); parts.push({ s: N.call(call), x }); }
      if (t) t.split(/(?<=[.!?])\s+(?=[A-Z])/).forEach(s => parts.push({ s, x }));
      const nx = x.nextElementSibling; if (N && nx && nx.querySelector && (nx.matches('pre,.code') || nx.querySelector(':scope > pre'))) parts.push({ s: N.code(), x: nx });
    });
    if (N && els.length) parts.push({ s: N.close(!!el.querySelector('#cc pre')), x: el.querySelector('#cc') || els[els.length - 1] });
    let i = 0, playing = false;
    const bar = box.querySelector('.tut-bar i'), tt = box.querySelector('.tut-t'), btn = box.querySelector('.tut-play'), rate = box.querySelector('.tut-rate');
    const upd = () => { bar.style.width = (parts.length ? i / parts.length * 100 : 0) + '%'; tt.textContent = `${i} / ${parts.length}`; btn.textContent = playing ? '❚❚' : '▶'; };
    const stepFn = () => {
      if (!playing) return;
      if (i >= parts.length) { playing = false; upd(); el.querySelectorAll('.reading').forEach(x => x.classList.remove('reading')); return; }
      const p = parts[i]; el.querySelectorAll('.reading').forEach(x => x.classList.remove('reading')); p.x.classList.add('reading'); p.x.scrollIntoView({ block: 'center', behavior: 'smooth' });
      Lab.speech.speak(p.s, () => { if (!playing) return; i++; upd(); stepFn(); }, +rate.value);
    };
    btn.onclick = () => { if (!Lab.speech.ok && Lab.settings().voice !== false) Lab.toast('Speech is not available in this browser — the tutor will highlight as it goes'); playing = !playing; upd(); if (playing) stepFn(); else Lab.speech.stop(); };
    box.querySelector('.tut-bar').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); i = Math.floor((e.clientX - r.left) / r.width * parts.length); upd(); if (playing) stepFn(); };
    upd();
  }
  Lab.registerTabType('lesson', { title: id => { const c = chap(id); return c ? c.title : 'Lesson ' + id; }, icon: '📖', render: lesson });

  // done toggle
  document.addEventListener('click', e => {
    const d = e.target.closest('[data-done]'); if (!d) return;
    const n = d.dataset.done; const p = Lab.progress.get(); p.read = p.read || {};
    if (p.read[n]) delete p.read[n]; else p.read[n] = Date.now();
    Lab.store.set('progress', p); Lab.emit('progress', { area: 'read', id: n });
    if (p.read[n]) Lab.toast('Lesson marked as done ✓');
    const t = Lab.ide.active(); if (t && t.kind === 'lesson') { const el = document.getElementById('tabview'); const st = el.scrollTop; Lab.tabTypes.lesson.render(el, t.id, t); el.scrollTop = st; }
  });

  // ======================= roadmap page =======================
  function roadmap(el) {
    if (!C.book) { el.innerHTML = '<p class="pad muted">Loading…</p>'; return; }
    const total = C.modules.reduce((a, m) => a + m.chapters.length, 0) + C.basics.chapters.length;
    const done = Object.keys(P().read || {}).length;
    const nxt = Lab.nextLesson();
    const open = Lab.store.get('rmOpen', { m1: true });
    el.innerHTML = `<div class="roadmap"><h1>Playwright Automation Roadmap</h1>
<p class="lead">Go from manual tester to framework builder. Every lesson is do-first: a short idea, real code, and a challenge you run on a real practice app.</p>
<p class="muted">${total} hands-on lessons · 🎧 audio tutor in every lesson · ${C.challenges.length} challenges · free</p>
<div class="prog-big"><div class="pb-bar"><i style="width:${Math.round(done / total * 100)}%"></i></div><span>${done} of ${total} lessons done</span></div>
<div class="row"><button class="btn pri" data-open="lesson:${nxt}">${done ? 'Continue' : 'Start'} in the IDE →</button><button class="btn" data-pa="/">Open the practice app ↗</button></div>
<h2>Modules</h2>
${C.modules.map((m, i) => { const d = m.chapters.filter(isDone).length; const o = open[m.id]; return `<div class="rm-mod ${o ? 'open' : ''}"><button class="rm-h" data-rm="${m.id}"><span class="rm-ic">${m.icon}</span><span class="rm-t"><small>MODULE ${i + 1}${m.extra ? ' · BONUS' : ''}</small><b>${esc(m.title)}</b><span>${esc(m.desc)}</span></span><span class="cnt">${d}/${m.chapters.length} ${o ? '▾' : '›'}</span></button>${o ? `<ol class="rm-ls">${m.chapters.map(n => `<li><button class="link" data-open="lesson:${n}">${isDone(n) ? '✓ ' : ''}${esc(chap(n).title)}</button></li>`).join('')}</ol>` : ''}</div>`; }).join('')}
<div class="rm-mod ${open.basics ? 'open' : ''}"><button class="rm-h" data-rm="basics"><span class="rm-ic">🔤</span><span class="rm-t"><small>FOUNDATION</small><b>${esc(C.basics.title)}</b><span>Only the JavaScript and TypeScript you need for automation — in full depth.</span></span><span class="cnt">${C.basics.chapters.filter(isDone).length}/${C.basics.chapters.length} ${open.basics ? '▾' : '›'}</span></button>${open.basics ? `<ol class="rm-ls">${C.basics.chapters.map(n => `<li><button class="link" data-open="lesson:${n}">${isDone(n) ? '✓ ' : ''}${esc(chap(n).title)}</button></li>`).join('')}</ol>` : ''}</div>
<h2>How it works</h2><ul class="how"><li><b>Learn in the IDE.</b> Lessons open next to a real code editor and the practice app. Run the code, break it, fix it.</li><li><b>Listen while you learn.</b> The audio tutor reads every lesson; code explainers walk through real tests line by line.</li><li><b>Start anywhere.</b> New to automation? Go in order. Experienced? Jump to the module you need.</li><li><b>Preparing for interviews?</b> Module 8 and the flashcards cover 150 questions.</li></ul>
${Lab.site.author ? `<p class="by">Course by ${Lab.site.authorLink ? `<a href="${esc(Lab.site.authorLink)}" target="_blank" rel="noopener">${esc(Lab.site.author)}</a>` : esc(Lab.site.author)}</p>` : ''}</div>`;
    el.onclick = e => {
      const r = e.target.closest('[data-rm]'); if (r) { const o = Lab.store.get('rmOpen', { m1: true }); o[r.dataset.rm] = !o[r.dataset.rm]; Lab.store.set('rmOpen', o); roadmap(el); return; }
      const pa = e.target.closest('[data-pa]'); if (pa) { window.PA.navigate(pa.dataset.pa); Lab.ide.revealPractice(); }
    };
  }
  Lab.registerTabType('roadmap', { title: () => 'Roadmap', icon: '🗺️', render: roadmap });
  Lab.registerView({ id: 'roadmap', title: 'Roadmap', icon: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>', order: 91, bottom: true, open: () => Lab.ide.open('roadmap', 'home') });

  // ======================= code explainer =======================
  function explainer(el, id) {
    const x = C.explainers.find(e => e.id === id); if (!x) return;
    const i = C.explainers.indexOf(x);
    const lines = x.code.split('\n');
    el.innerHTML = `<article class="lesson explainer"><nav class="crumbs"><span>Code explainer</span> › <span>Sample ${i + 1} of ${C.explainers.length}</span> <span class="pill">${esc(x.level)}</span></nav>
<div class="ex-head"><h1>${x.icon} ${esc(x.title)}</h1><button class="btn pri" data-exopen>▶ Open as a test file</button></div><p class="lead">${esc(x.summary)}</p>
<div class="row"><button class="btn" data-exlisten>🎧 Explain line by line</button><span class="muted small">Click any highlighted line to read its note.</span></div>
<div class="codeblk ex-code"><div class="cb-h"><span>TYPESCRIPT</span><span class="cb-a"><button class="btn sm" data-excopy>Copy</button></span></div><div class="ex-lines">${lines.map((l, n) => `<div class="ex-l${x.notes[n + 1] ? ' has' : ''}" data-ln="${n + 1}"><span class="ln">${n + 1}</span><code>${esc(l) || ' '}</code></div>`).join('')}</div></div>
<div class="ex-note" id="exnote"><p class="muted">Pick a highlighted line, or press “Explain line by line”.</p></div>
<h4 class="l-lbl">All notes</h4><ol class="ex-all">${Object.entries(x.notes).map(([ln, t]) => `<li><button class="link" data-ln="${ln}">Line ${ln}</button> — ${esc(t)}</li>`).join('')}</ol>
<nav class="pager">${i > 0 ? `<button class="btn" data-open="explainer:${C.explainers[i - 1].id}">← Previous</button>` : '<span></span>'}<span>${i + 1} of ${C.explainers.length}</span>${C.explainers[i + 1] ? `<button class="btn pri" data-open="explainer:${C.explainers[i + 1].id}">Next sample →</button>` : '<span></span>'}</nav></article>`;
    const show = ln => { el.querySelectorAll('.ex-l').forEach(r => r.classList.toggle('on', r.dataset.ln == ln)); const t = x.notes[ln]; el.querySelector('#exnote').innerHTML = t ? `<div class="narr">${Lab.avatar(30)}<div><b>Line ${ln}</b><p>${esc(t)}</p></div></div>` : ''; const r = el.querySelector(`.ex-l[data-ln="${ln}"]`); if (r) r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return t; };
    let playing = false;
    el.onclick = e => {
      const l = e.target.closest('[data-ln]'); if (l) { Lab.speech.stop(); playing = false; show(l.dataset.ln); return; }
      if (e.target.closest('[data-excopy]')) Lab.copy(x.code);
      if (e.target.closest('[data-exopen]')) { const p = x.file && WS.exists(x.file) ? x.file : `samples/${x.id}.spec.ts`; if (!WS.exists(p)) WS.write(p, x.code + '\n'); Lab.ide.open('file', p); Lab.progress.mark('explain', x.id); }
      if (e.target.closest('[data-exlisten]')) {
        if (playing) { playing = false; Lab.speech.stop(); return; }
        playing = true; const keys = Object.keys(x.notes); let k = 0;
        const next = () => { if (!playing || k >= keys.length) { playing = false; Lab.progress.mark('explain', x.id); return; } const t = show(keys[k]); Lab.speech.speak(`Line ${keys[k]}. ${t}`, () => { k++; next(); }); };
        next();
      }
    };
  }
  Lab.registerTabType('explainer', { title: id => (C.explainers.find(e => e.id === id) || {}).title || 'Sample', icon: '🎧', render: explainer });

  // ======================= live coding =======================
  function live(el, id, tab) {
    const x = C.liveCoding.find(e => e.id === id); if (!x) return;
    const full = x.parts.map(p => p[1]).join('');
    const mins = Math.max(1, Math.round(x.parts.reduce((a, p) => a + p[0].length + p[1].length, 0) / 900));
    const intro = () => {
      el.innerHTML = `<div class="live"><div class="live-top"><b>🎬 ${esc(x.title)}</b> <span class="muted">${x.parts.length} parts · live coding</span></div><div class="live-intro"><div><span class="pill">LIVE CODING</span><h1>${esc(x.title)}</h1><p class="lead">${esc(x.summary)}</p><h4 class="l-lbl">What you will learn</h4><ul class="checks">${x.learn.map(l => `<li>${esc(l)}</li>`).join('')}</ul><div class="narr-by">${Lab.avatar(36)}<span>Narrated by <b>${esc(author())}</b><br><span class="muted">About ${mins} min · ${x.parts.length} parts</span></span></div><button class="btn pri big" data-lstart>▶ Start the lesson</button></div><div><h4 class="l-lbl">The test you will write</h4>${Lab.codeBlock(full, 'TYPESCRIPT')}</div></div></div>`;
      Lab.colorize(el);
      el.querySelector('[data-lstart]').onclick = play;
    };
    let timer = null, paused = false, speed = 1, pi = 0, ci = 0, typed = '';
    function play() {
      pi = 0; ci = 0; typed = ''; paused = false;
      el.innerHTML = `<div class="live playing"><div class="live-top"><b>🎬 ${esc(x.title)}</b> <span class="muted" id="lpart">Part 1 of ${x.parts.length}</span><span class="sp"></span><button class="btn sm" data-lpause>❚❚ Pause</button><select class="btn sm" data-lspeed aria-label="Speed"><option value="0.75">0.75×</option><option value="1" selected>1×</option><option value="1.5">1.5×</option><option value="2">2×</option></select><button class="btn sm" data-lskip>Skip to end ⇥</button></div><pre class="live-code" id="lcode"></pre><div class="live-narr">${Lab.avatar(36)}<div><b>${esc(author())}</b><p id="ltext"></p></div></div></div>`;
      el.querySelector('[data-lpause]').onclick = e => { paused = !paused; e.target.textContent = paused ? '▶ Resume' : '❚❚ Pause'; if (paused) Lab.speech.stop(); else tick(); };
      el.querySelector('[data-lspeed]').onchange = e => { speed = +e.target.value; };
      el.querySelector('[data-lskip]').onclick = () => { clearTimeout(timer); Lab.speech.stop(); typed = full; pi = x.parts.length; render(); finish(); };
      startPart();
    }
    function render() { const pre = el.querySelector('#lcode'); if (pre) { pre.textContent = typed; pre.insertAdjacentHTML('beforeend', '<span class="caret">▍</span>'); pre.scrollTop = pre.scrollHeight; } }
    let speechDone = true;
    function startPart() {
      if (pi >= x.parts.length) return finish();
      ci = 0; speechDone = false;
      const lp = el.querySelector('#lpart'); if (lp) lp.textContent = `Part ${pi + 1} of ${x.parts.length}`;
      const lt = el.querySelector('#ltext'); if (lt) lt.textContent = x.parts[pi][0];
      Lab.speech.speak(x.parts[pi][0], () => { speechDone = true; maybeNext(); }, speed);
      tick();
    }
    function tick() {
      if (paused || !el.isConnected) return;
      const code = x.parts[pi] ? x.parts[pi][1] : '';
      if (ci < code.length) { const n = Math.max(1, Math.round(2 * speed)); typed += code.slice(ci, ci + n); ci += n; render(); timer = setTimeout(tick, 28); }
      else maybeNext();
    }
    function maybeNext() { const code = x.parts[pi] ? x.parts[pi][1] : ''; if (paused || ci < code.length || !speechDone) return; pi++; timer = setTimeout(startPart, 500 / speed); }
    function finish() {
      Lab.progress.mark('live', x.id);
      const n = el.querySelector('.live-narr'); if (!n) return;
      n.innerHTML = `${Lab.avatar(36)}<div><b>Lesson complete</b><p>Now run it yourself — open it as a test file and press ▶ Run.</p><div class="row"><button class="btn pri" data-lopen>▶ Open as a test file</button><button class="btn" data-lagain>↺ Watch again</button></div></div>`;
      n.querySelector('[data-lopen]').onclick = () => { const p = `samples/live-${x.id}.spec.ts`; WS.write(p, full); Lab.ide.open('file', p); };
      n.querySelector('[data-lagain]').onclick = play;
    }
    intro();
  }
  Lab.registerTabType('live', { title: id => (C.liveCoding.find(e => e.id === id) || {}).title || 'Live coding', icon: '🎬', render: live, onClose: () => Lab.speech.stop() });

  // ======================= flashcards =======================
  let deckCache = null;
  Lab.decks = () => {
    if (deckCache) return deckCache;
    if (!C.book) return [];
    const decks = [];
    const strip = h => h.replace(/<[^>]+>/g, '');
    [[63, 'JavaScript and TypeScript'], [64, 'Playwright core'], [65, 'Advanced, framework and CI'], [66, 'Scenario-based questions'], [67, 'Async, navigation, locators, Selenium']].forEach(([n, t]) => {
      const c = chap(n); if (!c) return; const cards = []; let cur = null;
      c.blocks.forEach(b => { if (b.t === 'h3' && /^Q\d+/.test(strip(b.h))) { cur = { q: strip(b.h).replace(/^Q\d+\.\s*/, ''), a: '' }; cards.push(cur); } else if (cur) cur.a += renderBlock(b); });
      decks.push({ id: 'ch' + n, title: t, ch: n, cards });
    });
    const boxes = [];
    C.book.chapters.forEach(c => c.blocks.forEach(b => { if (b.t === 'call' && b.k === 'interview') { const m = /^<b>(.*?)<\/b>\s*[—-]?\s*([\s\S]*)$/.exec(b.h); if (m) boxes.push({ q: strip(m[1]), a: `<p>${m[2]}</p><p class="muted small">From chapter ${c.n} · ${esc(c.title)}</p>` }); } }));
    decks.push({ id: 'boxes', title: 'Interview boxes from every chapter', cards: boxes });
    deckCache = decks.filter(d => d.cards.length);
    return deckCache;
  };
  function cards(el, id, tab) {
    const d = Lab.decks().find(x => x.id === id); if (!d) { el.innerHTML = '<p class="pad muted">Loading…</p>'; return; }
    const known = () => ((P().cards || {})[d.id]) || {};
    let order = tab.state.order || d.cards.map((_, i) => i); let i = tab.state.i || 0; let flipped = false;
    const draw = () => {
      tab.state.order = order; tab.state.i = i; Lab.ide.saveSession();
      const k = known(), c = d.cards[order[i]];
      el.innerHTML = `<div class="cards"><div class="cards-top"><h1>🃏 ${esc(d.title)}</h1><span class="muted">${Object.keys(k).length} of ${d.cards.length} known</span><span class="sp"></span><button class="btn sm" data-shuffle>⤮ Shuffle</button><button class="btn sm" data-unknown>Only unknown</button></div>
<div class="prog-big"><div class="pb-bar"><i style="width:${Object.keys(k).length / d.cards.length * 100}%"></i></div><span>Card ${i + 1} of ${order.length}</span></div>
<button class="card ${flipped ? 'flipped' : ''}" data-flip aria-label="Flip card"><span class="side">${flipped ? 'ANSWER' : 'QUESTION'}</span><div class="card-q">${esc(c.q)}</div>${flipped ? `<div class="card-a">${c.a}</div>` : '<span class="muted small">Click or press Space to see the answer</span>'}</button>
<div class="row center"><button class="btn" data-prev ${i ? '' : 'disabled'}>← Back</button><button class="btn" data-again>↺ Again</button><button class="btn pri" data-got>✓ Got it</button><button class="btn" data-next>Next →</button></div>
${d.ch ? `<p class="muted small center">From chapter ${d.ch}. <button class="link" data-open="lesson:${d.ch}">Read it as a lesson</button></p>` : ''}</div>`;
      Lab.linkify(el); Lab.colorize(el);
    };
    const mark = v => { const p = Lab.progress.get(); p.cards = p.cards || {}; p.cards[d.id] = p.cards[d.id] || {}; if (v) p.cards[d.id][order[i]] = 1; else delete p.cards[d.id][order[i]]; Lab.store.set('progress', p); Lab.emit('progress', { area: 'cards' }); };
    el.onclick = e => {
      if (e.target.closest('[data-flip]')) { flipped = !flipped; draw(); return; }
      if (e.target.closest('[data-got]')) { mark(true); i = Math.min(i + 1, order.length - 1); flipped = false; draw(); }
      if (e.target.closest('[data-again]')) { mark(false); i = Math.min(i + 1, order.length - 1); flipped = false; draw(); }
      if (e.target.closest('[data-next]')) { i = (i + 1) % order.length; flipped = false; draw(); }
      if (e.target.closest('[data-prev]')) { i = Math.max(0, i - 1); flipped = false; draw(); }
      if (e.target.closest('[data-shuffle]')) { order = order.slice().sort(() => Math.random() - 0.5); i = 0; flipped = false; draw(); }
      if (e.target.closest('[data-unknown]')) { const k = known(); const u = d.cards.map((_, j) => j).filter(j => !k[j]); if (!u.length) { Lab.toast('You know them all 🎉'); return; } order = u; i = 0; flipped = false; draw(); }
    };
    el.tabIndex = 0; el.onkeydown = e => { if (e.key === ' ') { e.preventDefault(); flipped = !flipped; draw(); } if (e.key === 'ArrowRight') { i = (i + 1) % order.length; flipped = false; draw(); } if (e.key === 'ArrowLeft') { i = Math.max(0, i - 1); flipped = false; draw(); } };
    draw();
  }
  Lab.registerTabType('cards', { title: id => { const d = Lab.decks().find(x => x.id === id); return d ? 'Cards · ' + d.title : 'Flashcards'; }, icon: '🃏', render: cards });

  // ======================= challenges (Try it yourself) =======================
  const chFile = ch => ch.file || `challenges/${ch.id}.spec.ts`;
  Lab.challengeFile = chFile;
  Lab.startChallenge = id => { const ch = C.challenges.find(x => x.id === id); const p = chFile(ch); Object.entries(ch.extraFiles || {}).forEach(([f, t]) => { if (!WS.exists(f)) WS.write(f, t); }); if (!WS.exists(p)) WS.write(p, ch.code); if (ch.extraFiles) Object.keys(ch.extraFiles).forEach(f => Lab.ide.open('file', f)); Lab.ide.open('file', p); };
  Lab.checkChallenge = async id => {
    const ch = C.challenges.find(x => x.id === id), p = chFile(ch);
    if (!WS.exists(p)) { Lab.toast('Start the test first'); return; }
    const src = WS.read(p) + '\n' + (ch.checkFile && WS.exists(ch.checkFile) ? WS.read(ch.checkFile) : '');
    const sum = await WS.run(p); if (!sum) return;
    const missing = (ch.needs || []).filter(r => !r.test(src)), banned = (ch.ban || []).filter(r => r.test(src));
    const passed = sum.results.length && sum.failed === 0 && sum.passed > 0;
    if (passed && !missing.length && !banned.length) { Lab.progress.mark('challenges', id, Date.now()); Lab.term.print(`\n  🎉 Challenge "${ch.title}" complete!`, 'ok'); Lab.toast(`Challenge complete: ${ch.title} 🎉`); }
    else { const why = [!passed && 'the test must pass', missing.length && 'use ' + missing.map(String).join(', '), banned.length && 'avoid ' + banned.map(String).join(', ')].filter(Boolean).join('; '); Lab.term.print(`\n  Not yet — ${why}.  Hint: ${ch.hint}`, 'warn'); Lab.ide.showPanel('terminal'); }
  };
  Lab.registerCommand('challenge.check', { title: 'Check my challenge solution', run: () => { const t = Lab.ide.active(); const ch = t && t.kind === 'file' && C.challenges.find(x => chFile(x) === t.id || x.checkFile === t.id || (x.extraFiles && t.id in x.extraFiles)); if (ch) Lab.checkChallenge(ch.id); else Lab.toast('Open a challenge file first'); } });
})();
