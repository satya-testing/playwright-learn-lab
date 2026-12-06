/* ============================================================
   IDE SHELL — layout, Monaco editor, tabs, panels, practice
   browser, terminal, command palette, session restore.
   Public API: Lab.ide.open(kind, id), .close(key), .active(),
               .insertAtCursor(text), .showPanel(name), .revealPractice()
   ============================================================ */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const esc = Lab.esc, WS = Lab.ws, PA = window.PA, R = window.PWRuntime, SITE = Lab.site;
  const ide = { tabs: [], activeKey: null, editor: null, models: {} };
  Lab.ide = ide;

  const settings = () => Object.assign({}, SITE.defaults, Lab.store.get('settings', {}));
  Lab.settings = settings;
  Lab.setSetting = (k, v) => { const s = Lab.store.get('settings', {}); s[k] = v; Lab.store.set('settings', s); Lab.emit('settings', s); };

  // ======================= theme =======================
  function resolvedTheme() {
    const forced = document.documentElement.getAttribute('data-theme');
    const pref = settings().theme;
    if (pref === 'dark' || pref === 'light') return pref;
    if (forced === 'dark' || forced === 'light') return forced;
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  // Windows Contrast themes (forced colours) replace every page's colours; the app then follows the system
  const forcedMQ = matchMedia('(forced-colors: active)');
  ide.forcedColors = () => forcedMQ.matches;
  function applyTheme() {
    const t = resolvedTheme(), forced = forcedMQ.matches;
    document.body.dataset.ui = t;
    document.body.classList.toggle('forced', forced);
    document.querySelectorAll('[data-cmd="theme"]').forEach(b => { b.title = forced ? 'Colours are set by your Windows contrast theme' : 'Toggle theme'; });
    if (Lab.monaco) Lab.monaco.editor.setTheme(forced ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'hc-black' : 'hc-light') : t === 'dark' ? 'lab-dark' : 'lab-light');
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  forcedMQ.addEventListener('change', applyTheme);
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  Lab.on('settings', () => { applyTheme(); if (ide.editor) ide.editor.updateOptions({ fontSize: settings().fontSize }); });

  // ======================= activity bar + sidebar =======================
  let currentView = null;
  function renderActivity() {
    const btn = v => `<button class="act" data-view="${v.id}" title="${esc(v.title)}" aria-label="${esc(v.title)}">${Lab.icon(v.icon)}${v.badge ? `<span class="act-badge" data-badge="${v.id}"></span>` : ''}</button>`;
    $('#activity').innerHTML = Lab.views.filter(v => !v.bottom).map(btn).join('') + '<span class="act-sp"></span>' + Lab.views.filter(v => v.bottom).map(btn).join('');
  }
  // highlight the activity-bar icons for the open sidebar view and for the page view (Roadmap, What's new, Settings) shown in the active tab
  const PAGE_VIEW = { roadmap: 'roadmap', settings: 'settings', news: 'news' };
  ide.markActivity = () => {
    const t = ide.active && ide.active(), sb = $('#sidebar'), pv = t && PAGE_VIEW[t.kind], side = sb.classList.contains('hidden') ? null : currentView;
    document.querySelectorAll('.act').forEach(b => b.classList.toggle('on', b.dataset.view === side || b.dataset.view === pv));
  };
  new MutationObserver(() => ide.markActivity()).observe($('#sidebar'), { attributes: true, attributeFilter: ['class'] });
  ide.showView = (id, toggle) => {
    const v = Lab.views.find(x => x.id === id) || Lab.views[0];
    if (v.open) { v.open(); if (innerWidth < 820) { $('#sidebar').classList.add('hidden'); document.body.classList.remove('sb-open'); } ide.markActivity(); return; }
    const sb = $('#sidebar');
    if (toggle && currentView === v.id && !sb.classList.contains('hidden')) { sb.classList.add('hidden'); document.body.classList.remove('sb-open'); ide.markActivity(); saveLayout(); return; }
    sb.classList.remove('hidden'); document.body.classList.add('sb-open');
    currentView = v.id;
    ide.markActivity();
    $('#sb-title').textContent = v.title;
    $('#sb-actions').innerHTML = '';
    const body = $('#sb-body'); body.innerHTML = ''; body.scrollTop = 0;
    v.render(body, { actions: $('#sb-actions') });
    if (v.onShow) v.onShow(body);
    saveSession();
  };
  ide.refreshView = id => { if (currentView === id && !$('#sidebar').classList.contains('hidden')) { const body = $('#sb-body'); const st = body.scrollTop; ide.showView(id); body.scrollTop = st; } };
  ide.currentView = () => currentView;

  // ======================= tabs =======================
  const tkey = (kind, id) => kind + ':' + id;
  const fileIcon = p => p.endsWith('.feature') ? '🥒' : /\.(spec|test)\.ts$/.test(p) ? '🧪' : p.endsWith('.json') ? '{}' : p.endsWith('.md') ? 'M↓' : p.endsWith('.ts') ? 'TS' : p.startsWith('.env') ? '⚙' : 'JS';
  function tabTitle(t) { if (t.kind === 'file') return t.id.split('/').pop(); const tt = Lab.tabTypes[t.kind]; return tt ? tt.title(t.id) : t.id; }
  function renderTabs() {
    $('#tabs').innerHTML = ide.tabs.map(t => {
      const k = tkey(t.kind, t.id), tt = Lab.tabTypes[t.kind];
      const ic = t.kind === 'file' ? `<span class="ti ti-${fileIcon(t.id) === 'TS' ? 'ts' : 'x'}">${fileIcon(t.id)}</span>` : `<span class="ti">${tt && tt.icon || '•'}</span>`;
      return `<div class="tab${k === ide.activeKey ? ' on' : ''}" role="tab" aria-selected="${k === ide.activeKey}" data-key="${esc(k)}" title="${esc(t.kind === 'file' ? t.id : tabTitle(t))}">${ic}<span class="tn">${esc(tabTitle(t))}</span><button class="tx" data-close="${esc(k)}" aria-label="Close ${esc(tabTitle(t))}">×</button></div>`;
    }).join('') + (ide.tabs.length ? `<span class="tabs-act">${ide.tabs.length > 1 ? '<button class="tabs-btn" data-tabact="others" title="Close all other tabs">Close others</button>' : ''}<button class="tabs-btn" data-tabact="all" title="Close all tabs" aria-label="Close all tabs">✕ Close all</button></span>` : '');
    const on = $('#tabs .tab.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  ide.active = () => ide.tabs.find(t => tkey(t.kind, t.id) === ide.activeKey) || null;
  ide.open = (kind, id, opts = {}) => {
    if (kind === 'file' && !WS.exists(id)) { Lab.toast(`File not found: ${id}`, 'err'); return; }
    if (!ide.tabs.find(t => tkey(t.kind, t.id) === tkey(kind, id))) {
      const i = ide.tabs.findIndex(t => tkey(t.kind, t.id) === ide.activeKey);
      ide.tabs.splice(i + 1, 0, { kind, id, state: opts.state || {} });
    }
    activate(tkey(kind, id), opts);
  };
  function activate(key, opts = {}) {
    const prev = ide.active(); if (prev && tkey(prev.kind, prev.id) !== key) captureTabState(prev);
    ide.activeKey = key;
    const t = ide.active();
    renderTabs();
    const mon = $('#monaco'), tv = $('#tabview');
    if (!t) { mon.hidden = true; tv.hidden = false; tv.innerHTML = `<div class="empty-ed"><p>No editor open.</p><button class="btn" data-open="welcome:home">Open the start page</button></div>`; crumb(null); saveSession(); return; }
    if (t.kind === 'file') {
      tv.hidden = true; mon.hidden = false;
      if (ide.editor) {
        const m = modelFor(t.id); ide.editor.setModel(m);
        if (t.state.view) ide.editor.restoreViewState(t.state.view);
        if (opts.line) { ide.editor.revealLineInCenter(opts.line); ide.editor.setPosition({ lineNumber: opts.line, column: 1 }); }
        ide.editor.updateOptions({ readOnly: false }); requestAnimationFrame(() => ide.editor.layout());
        if (!opts.noFocus && innerWidth > 820) ide.editor.focus();
      } else { mon.innerHTML = `<pre class="fallback">${esc(WS.read(t.id))}</pre>`; }
    } else {
      mon.hidden = true; tv.hidden = false; tv.innerHTML = '';
      const tt = Lab.tabTypes[t.kind];
      if (tt) { tt.render(tv, t.id, t); requestAnimationFrame(() => { tv.scrollTop = t.state.scroll || 0; }); }
      else tv.innerHTML = `<p class="pad">Unknown tab type “${esc(t.kind)}”.</p>`;
    }
    crumb(t);
    Lab.emit('tab-activated', t);
    ide.markActivity();
    ide.saveSession();
  }
  function captureTabState(t) {
    if (t.kind === 'file' && ide.editor && ide.editor.getModel() === ide.models[t.id]) t.state.view = ide.editor.saveViewState();
    else if (t.kind !== 'file') { const tv = $('#tabview'); if (!tv.hidden && tv.scrollHeight > tv.clientHeight + 10) t.state.scroll = tv.scrollTop; }
  }
  ide.close = key => {
    const i = ide.tabs.findIndex(t => tkey(t.kind, t.id) === key); if (i < 0) return;
    const [t] = ide.tabs.splice(i, 1);
    const tt = Lab.tabTypes[t.kind]; if (tt && tt.onClose) tt.onClose(t.id);
    if (ide.activeKey === key) { const n = ide.tabs[i] || ide.tabs[i - 1]; ide.activeKey = null; activate(n ? tkey(n.kind, n.id) : null); }
    else { renderTabs(); saveSession(); }
  };
  // Close every tab, or every tab except `keepKey`.
  ide.closeAll = keepKey => {
    if (!ide.tabs.length) return;
    const gone = ide.tabs.filter(t => tkey(t.kind, t.id) !== keepKey);
    const keep = ide.tabs.filter(t => tkey(t.kind, t.id) === keepKey);
    const cur = ide.active(); if (cur) captureTabState(cur);
    ide.tabs = keep;
    gone.forEach(t => { const tt = Lab.tabTypes[t.kind]; if (tt && tt.onClose) tt.onClose(t.id); });
    ide.activeKey = null; activate(keep.length ? keepKey : null);
  };
  ide.closeOthers = () => { if (ide.activeKey) ide.closeAll(ide.activeKey); };
  Lab.registerCommand('tabs.closeAll', { title: 'Close all tabs', run: () => ide.closeAll() });
  Lab.registerCommand('tabs.closeOthers', { title: 'Close other tabs', run: () => ide.closeOthers() });
  ide.retitle = () => renderTabs();
  function crumb(t) {
    const c = $('#crumb');
    if (!t) { c.innerHTML = ''; return; }
    if (t.kind === 'file') { const parts = t.id.split('/'); c.innerHTML = `<span>workspace</span>` + parts.map(p => `<span>›</span><span>${esc(p)}</span>`).join('') + (WS.isTest(t.id) ? `<span class="crumb-run"><button class="link" data-cmd="run.file">▶ Run file</button></span>` : ''); }
    else c.innerHTML = `<span>${esc(tabTitle(t))}</span>`;
  }

  // ======================= Monaco =======================
  function langOf(p) { return p.endsWith('.feature') ? 'gherkin' : p.endsWith('.ts') ? 'typescript' : p.endsWith('.js') ? 'javascript' : p.endsWith('.json') ? 'json' : p.endsWith('.md') ? 'markdown' : p.endsWith('.yml') || p.endsWith('.yaml') ? 'yaml' : 'plaintext'; }
  function modelFor(p) {
    const m = Lab.monaco;
    if (ide.models[p] && !ide.models[p].isDisposed()) return ide.models[p];
    const uri = m.Uri.parse('file:///' + p);
    let model = m.editor.getModel(uri) || m.editor.createModel(WS.read(p) || '', langOf(p), uri);
    model.onDidChangeContent(() => { if (!model._syncing) { WS.write(p, model.getValue(), true); Lab.emit('file-edited', p); } });
    ide.models[p] = model; return model;
  }
  function syncModels() {
    if (!Lab.monaco) return;
    for (const p of WS.list()) { const m = modelFor(p); if (m.getValue() !== WS.read(p)) { m._syncing = true; m.setValue(WS.read(p)); m._syncing = false; } }
    for (const p of Object.keys(ide.models)) if (!WS.exists(p)) { ide.models[p].dispose(); delete ide.models[p]; }
  }
  Lab.on('files-changed', e => {
    syncModels();
    if (e && e.removed) ide.tabs.filter(t => t.kind === 'file' && t.id === e.path).forEach(t => ide.close(tkey('file', t.id)));
    if (e && e.from) ide.tabs.forEach(t => { if (t.kind === 'file' && t.id === e.from) t.id = e.path; if (ide.activeKey === tkey('file', e.from)) ide.activeKey = tkey('file', e.path); });
    if (e && e.reset) { ide.tabs = ide.tabs.filter(t => t.kind !== 'file' || WS.exists(t.id)); }
    renderTabs(); crumb(ide.active());
  });

  function loadMonaco() {
    return new Promise((resolve, reject) => {
      const base = `https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/${SITE.monacoVersion}/min/`;
      window.MonacoEnvironment = { getWorkerUrl: () => URL.createObjectURL(new Blob([`self.MonacoEnvironment={baseUrl:'${base}'};importScripts('${base}vs/base/worker/workerMain.js');`], { type: 'text/javascript' })) };
      const s = document.createElement('script'); s.src = base + 'vs/loader.min.js';
      s.onload = () => { window.require.config({ paths: { vs: base + 'vs' } }); window.require(['vs/editor/editor.main'], () => resolve(window.monaco), reject); };
      s.onerror = () => reject(new Error('Could not load the editor from cdnjs'));
      document.head.appendChild(s);
      setTimeout(() => reject(new Error('Editor took too long to load')), 30000);
    });
  }
  async function initMonaco() {
    const host = $('#monaco');
    try {
      const m = await loadMonaco(); Lab.monaco = m;
      const ts = m.languages.typescript;
      ts.typescriptDefaults.setCompilerOptions({ target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS, moduleResolution: ts.ModuleResolutionKind.NodeJs, allowNonTsExtensions: true, esModuleInterop: true, resolveJsonModule: true, strict: false, noImplicitAny: false, baseUrl: 'file:///', lib: ['es2022', 'dom'], allowJs: true, isolatedModules: false });
      ts.typescriptDefaults.setDiagnosticsOptions({ noSemanticValidation: false, noSyntaxValidation: false, diagnosticCodesToIgnore: [2307] });
      ts.typescriptDefaults.addExtraLib(window.PW_DTS, 'file:///node_modules/@playwright/test/index.d.ts');
      ts.typescriptDefaults.addExtraLib(window.NODE_DTS, 'file:///node_modules/@types/node-lite/index.d.ts');
      ts.typescriptDefaults.setEagerModelSync(true);
      const dark = { base: 'vs-dark', inherit: true, rules: [{ token: 'comment', foreground: '6a9955', fontStyle: 'italic' }, { token: 'keyword', foreground: 'c586c0' }, { token: 'string', foreground: 'ce9178' }, { token: 'number', foreground: 'b5cea8' }, { token: 'type', foreground: '4ec9b0' }], colors: { 'editor.background': '#15181d', 'editorLineNumber.foreground': '#4b5563', 'editorLineNumber.activeForeground': '#d1d5db', 'editor.lineHighlightBackground': '#1c2027', 'editorGutter.background': '#15181d', 'minimap.background': '#15181d' } };
      const light = { base: 'vs', inherit: true, rules: [{ token: 'comment', foreground: '008000', fontStyle: 'italic' }], colors: { 'editor.background': '#ffffff', 'editor.lineHighlightBackground': '#f3f6f9' } };
      m.editor.defineTheme('lab-dark', dark); m.editor.defineTheme('lab-light', light);
      host.innerHTML = '';
      Lab.emit('monaco-init', m);
      WS.list().forEach(modelFor);
      ide.editor = m.editor.create(host, { model: null, automaticLayout: true, fontSize: settings().fontSize, fontFamily: "'JetBrains Mono', ui-monospace, Consolas, monospace", fontLigatures: true, minimap: { enabled: innerWidth > 1100 }, tabSize: 2, scrollBeyondLastLine: false, renderWhitespace: 'none', smoothScrolling: true, padding: { top: 10 }, quickSuggestions: { other: true, comments: false, strings: true }, suggest: { showWords: false }, wordWrap: innerWidth < 700 ? 'on' : 'off', lineNumbersMinChars: 3, glyphMargin: true, theme: forcedMQ.matches ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'hc-black' : 'hc-light') : resolvedTheme() === 'dark' ? 'lab-dark' : 'lab-light' });
      applyTheme();
      ide.editor.addAction({ id: 'run', label: 'Run tests in this file', keybindings: [m.KeyMod.CtrlCmd | m.KeyCode.Enter], run: () => Lab.runCommand('run.file') });
      ide.editor.addAction({ id: 'runcursor', label: 'Run test at cursor', keybindings: [m.KeyMod.CtrlCmd | m.KeyMod.Shift | m.KeyCode.Enter], run: () => Lab.runCommand('run.cursor') });
      ide.editor.onDidChangeCursorPosition(e => { $('#st-pos').textContent = `Ln ${e.position.lineNumber}, Col ${e.position.column}`; });
      m.editor.onDidChangeMarkers(Lab.debounce(renderProblems, 200));
      Lab.emit('monaco-ready', m);
      const t = ide.active(); if (t && t.kind === 'file') activate(tkey(t.kind, t.id), { noFocus: true });
      $('#st-ts').textContent = 'TypeScript ✓ IntelliSense';
    } catch (e) {
      host.innerHTML = `<div class="pad err-box"><b>The code editor could not load.</b><p>${esc(e.message)}. Lessons, flashcards and the practice apps still work; reload to try the editor again.</p></div>`;
      $('#st-ts').textContent = 'Editor offline';
    }
  }

  // ======================= bottom panel =======================
  const PANELS = ['problems', 'terminal', 'steps', 'results'];
  ide.showPanel = (name, focus) => {
    document.querySelectorAll('.ptab').forEach(b => b.classList.toggle('on', b.dataset.panel === name));
    document.querySelectorAll('.pbody').forEach(b => b.hidden = b.dataset.panel !== name);
    $('#panel').classList.remove('hidden'); document.body.classList.remove('pn-hidden');
    if (name === 'terminal' && focus) { const i = $('#term-in'); if (i && innerWidth > 820) i.focus(); }
    Lab.store.set('panelTab', name);
  };
  function renderProblems() {
    const m = Lab.monaco; if (!m) return;
    const ms = m.editor.getModelMarkers({}).filter(x => x.resource.path.startsWith('/') && !x.resource.path.includes('node_modules'));
    const errs = ms.filter(x => x.severity === 8).length, warns = ms.filter(x => x.severity === 4).length;
    $('#st-problems').innerHTML = `⊗ ${errs} ⚠ ${warns}`;
    $('#pc-problems').textContent = ms.length ? ms.length : '';
    $('#p-problems').innerHTML = ms.length ? ms.map(x => `<button class="prob" data-file="${esc(x.resource.path.slice(1))}" data-line="${x.startLineNumber}"><span class="${x.severity === 8 ? 'e' : 'w'}">${x.severity === 8 ? '⊗' : '⚠'}</span> ${esc(x.message.split('\n')[0])} <em>${esc(x.resource.path.slice(1))} [Ln ${x.startLineNumber}, Col ${x.startColumn}]</em></button>`).join('') : '<p class="muted pad">No problems have been detected in the workspace.</p>';
  }

  // ---------- terminal ----------
  const term = { hist: Lab.store.get('termHist', []), hi: -1 };
  Lab.term = term;
  term.print = (text, kind = '') => {
    const out = $('#term-out'); if (!out) return;
    const line = document.createElement('div'); line.className = 'tl ' + kind; line.textContent = text;
    out.appendChild(line);
    while (out.childElementCount > 1500) out.firstChild.remove();
    out.scrollTop = out.scrollHeight;
  };
  term.clear = () => { $('#term-out').innerHTML = ''; };
  term.exec = async line => {
    term.print('$ ' + line, 'cmd');
    if (line.trim()) { term.hist.unshift(line); term.hist = term.hist.slice(0, 50); Lab.store.set('termHist', term.hist); }
    const args = (line.match(/"[^"]*"|'[^']*'|\S+/g) || []).map(a => a.replace(/^["']|["']$/g, ''));
    if (!args.length) return;
    const c = Lab.terminal[args[0]];
    if (!c) { term.print(`${args[0]}: command not found — type "help"`, 'err'); return; }
    try { await c.run(args.slice(1), term); } catch (e) { term.print(e.message, 'err'); }
  };
  Lab.on('log', e => { term.print(e.msg, e.kind === 'err' ? 'err' : e.kind === 'warn' ? 'warn' : 'info'); });

  // ---------- run feedback ----------
  const statusIcon = s => s === 'passed' ? '<span class="ok">✓</span>' : s === 'failed' ? '<span class="bad">✗</span>' : s === 'running' ? '<span class="spin">◌</span>' : '<span class="muted">⊘</span>';
  function stepsHtml(steps, depth = 0) {
    return steps.map((s, i) => {
      const ic = s.error ? '<span class="bad">✗</span>' : s.kind === 'nav' ? '↗' : s.kind === 'expect' ? '<span class="ok">✓</span>' : s.kind === 'api' ? '⇄' : s.kind === 'step' ? '▸' : s.kind === 'hook' ? '⚓' : '•';
      return `<div class="stp" style="padding-left:${depth * 18}px"><span class="stn">${depth ? '' : (i + 1) + '.'}</span>${ic} <span class="stt">${esc(s.title)}</span> <em>${s.ms != null ? s.ms + 'ms' : ''}</em>${s.error ? `<div class="ste">${esc(s.error)}</div>` : ''}</div>${s.children && s.children.length ? stepsHtml(s.children, depth + 1) : ''}`;
    }).join('');
  }
  ide.showSteps = rec => {
    const box = $('#p-steps');
    if (!rec) { box.innerHTML = '<p class="muted pad">Run a test to see each step here.</p>'; return; }
    box.innerHTML = `<div class="st-head">${statusIcon(rec.status)} <b>${esc(rec.title)}</b> <em>${rec.ms || 0}ms · ${esc(rec.file || '')}</em></div>${stepsHtml(rec.steps || [])}${rec.error ? `<pre class="err-pre">${esc(rec.error.message || String(rec.error))}</pre>` : ''}${rec.skipReason ? `<p class="muted">Skipped: ${esc(rec.skipReason)}</p>` : ''}`;
  };
  let runList = [];
  function renderResults() {
    $('#p-results').innerHTML = runList.length ? runList.map((r, i) => `<button class="res" data-res="${i}">${statusIcon(r.status)} <span>${esc(r.title)}</span> <em>${r.ms || 0}ms</em></button>${r.status === 'failed' && r.error ? `<pre class="err-pre small">${esc((r.error.message || '').split('\n').slice(0, 6).join('\n'))}</pre>` : ''}`).join('') : '<p class="muted pad">No results yet. Press ▶ Run (Ctrl+Enter).</p>';
  }
  Lab.on('run-start', ({ paths }) => {
    runList = []; renderResults(); ide.showSteps(null);
    document.body.classList.add('running');
    $('#run-btn').hidden = true; $('#stop-btn').hidden = false;
    $('#st-run').textContent = '◌ Running…';
    ide.revealPractice();
    term.print(`\nRunning ${paths.length === 1 ? paths[0] : paths.length + ' files'} in the sandbox browser (1 worker)`, 'head');
  });
  Lab.on('test-done', rec => {
    runList.push(rec); renderResults(); ide.showSteps(rec);
    const line = `  ${rec.status === 'passed' ? '✓' : rec.status === 'failed' ? '✘' : '-'}  ${rec.title} (${rec.ms}ms)`;
    term.print(line, rec.status === 'passed' ? 'ok' : rec.status === 'failed' ? 'err' : 'muted');
    if (rec.status === 'failed' && rec.error) term.print(indent(rec.error.message || String(rec.error)), 'err-detail');
  });
  const indent = s => s.split('\n').map(l => '      ' + l).join('\n');
  Lab.on('run-end', sum => {
    document.body.classList.remove('running');
    $('#run-btn').hidden = false; $('#stop-btn').hidden = true;
    const parts = [sum.passed && `${sum.passed} passed`, sum.failed && `${sum.failed} failed`, sum.skipped && `${sum.skipped} skipped`].filter(Boolean).join(', ') || 'no tests ran';
    term.print(`\n  ${parts} (${(sum.ms / 1000).toFixed(1)}s)`, sum.failed ? 'err' : 'ok');
    $('#st-run').innerHTML = sum.failed ? `<span class="bad">✗ ${sum.failed} failed</span>` : sum.passed ? `<span class="ok">✓ ${sum.passed} passed</span>` : '';
    ide.showPanel(sum.failed ? 'results' : 'steps');
    if (sum.results.length) ide.showSteps(sum.results.find(r => r.status === 'failed') || sum.results[sum.results.length - 1]);
    Lab.progress.mark('stats', 'runs', (Lab.progress.get().stats || {}).runs + 1 || 1);
  });

  // ======================= practice browser =======================
  ide.revealPractice = () => { const p = $('#practice'); if (p.classList.contains('collapsed')) togglePractice(true); };
  function togglePractice(force) {
    const p = $('#practice'); const show = force !== undefined ? force : p.classList.contains('collapsed');
    p.classList.toggle('collapsed', !show); document.body.classList.toggle('pr-hidden', !show);
    $('#tg-practice').classList.toggle('on', show);
    saveLayout();
  }
  function initPractice() {
    PA.mount($('#pa-root'));
    PA.onChange = () => {
      $('#pa-url').value = PA.url; $('#pa-title').textContent = PA.title || 'about:blank';
      $('#pa-back').disabled = PA.hIndex <= 0; $('#pa-fwd').disabled = PA.hIndex >= PA.history.length - 1;
      if (!WS.running) Lab.store.set('paUrl', PA.url);
      clearHighlights(); if ($('#loc-in').value.trim()) testLocator();
    };
    const last = Lab.store.get('paUrl', PA.ORIGIN + '/');
    PA.navigate(last && last.startsWith(PA.ORIGIN) ? last : PA.ORIGIN + '/');
    $('#pa-url').addEventListener('keydown', e => { if (e.key === 'Enter') { const v = e.target.value.trim(); try { const u = new URL(v, PA.ORIGIN); if (u.hostname !== 'practice.qa') { Lab.toast('The sandbox browser only opens https://practice.qa', 'err'); return; } PA.navigate(u.href); } catch (er) { Lab.toast('Invalid URL', 'err'); } } });
    $('#pa-back').onclick = () => PA.back(); $('#pa-fwd').onclick = () => PA.forward(); $('#pa-reload').onclick = () => PA.reload(); $('#pa-home').onclick = () => PA.navigate('/');
    if (SITE.features.locatorTester) {
      $('#loc-in').addEventListener('input', Lab.debounce(testLocator, 250));
      $('#loc-copy').onclick = () => copy($('#loc-in').value.trim());
      $('#loc-insert').onclick = () => { const v = $('#loc-in').value.trim(); if (v) ide.insertAtCursor(v); };
    } else $('#loc-row').hidden = true;
    if (SITE.features.elementPicker) $('#pa-pick').onclick = togglePicker; else $('#pa-pick').hidden = true;
  }
  // locator expressions are parsed (not eval'd) so they work under any CSP
  function tokenize(src) {
    const toks = []; let i = 0;
    while (i < src.length) {
      const c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[A-Za-z_$]/.test(c)) { let j = i; while (j < src.length && /[\w$]/.test(src[j])) j++; toks.push({ t: 'id', v: src.slice(i, j) }); i = j; continue; }
      if (/[0-9-]/.test(c) && (c !== '-' || /[0-9]/.test(src[i + 1]))) { let j = i + 1; while (j < src.length && /[0-9.]/.test(src[j])) j++; toks.push({ t: 'lit', v: Number(src.slice(i, j)) }); i = j; continue; }
      if (c === '"' || c === "'" || c === '`') { let j = i + 1, s = ''; while (j < src.length && src[j] !== c) { if (src[j] === '\\') { s += src[j + 1]; j += 2; } else s += src[j++]; } if (j >= src.length) throw new Error('Unclosed string'); toks.push({ t: 'lit', v: s }); i = j + 1; continue; }
      if (c === '/' && (!toks.length || ['(', ',', ':', '['].includes(toks[toks.length - 1].v))) { let j = i + 1, inC = false; while (j < src.length && (src[j] !== '/' || inC)) { if (src[j] === '\\') j++; else if (src[j] === '[') inC = true; else if (src[j] === ']') inC = false; j++; } const body = src.slice(i + 1, j); let k = j + 1; while (k < src.length && /[gimsuy]/.test(src[k])) k++; toks.push({ t: 'lit', v: new RegExp(body, src.slice(j + 1, k)) }); i = k; continue; }
      if ('.(),{}:[]'.includes(c)) { toks.push({ t: 'p', v: c }); i++; continue; }
      if (c === ';') { i++; continue; }
      throw new Error(`Unexpected "${c}"`);
    }
    return toks;
  }
  function parseLocator(src, page) {
    const toks = tokenize(src.replace(/^await\s+/, '')); let p = 0;
    const peek = () => toks[p], next = () => toks[p++];
    const expect = v => { const t = next(); if (!t || t.v !== v) throw new Error(`Expected "${v}"`); };
    function value() {
      const t = peek(); if (!t) throw new Error('Unexpected end');
      if (t.t === 'lit') { p++; return t.v; }
      if (t.t === 'id' && t.v === 'page') return chain();
      if (t.t === 'id' && ['true', 'false', 'null', 'undefined'].includes(t.v)) { p++; return { true: true, false: false, null: null, undefined: undefined }[t.v]; }
      if (t.v === '{') { p++; const o = {}; while (peek() && peek().v !== '}') { const k = next(); expect(':'); o[k.v] = value(); if (peek() && peek().v === ',') p++; } expect('}'); return o; }
      if (t.v === '[') { p++; const a = []; while (peek() && peek().v !== ']') { a.push(value()); if (peek() && peek().v === ',') p++; } expect(']'); return a; }
      throw new Error(`Unexpected "${t.v}"`);
    }
    function chain() {
      const t = next(); if (!t || t.v !== 'page') throw new Error('Start with page.');
      let obj = page;
      while (peek() && peek().v === '.') {
        p++; const name = next(); if (!name || name.t !== 'id') throw new Error('Expected a method name');
        expect('('); const args = []; while (peek() && peek().v !== ')') { args.push(value()); if (peek() && peek().v === ',') p++; } expect(')');
        if (typeof obj[name.v] !== 'function') throw new Error(`${name.v}() is not a locator method`);
        if (/^(click|fill|check|press|hover|count|textContent|isVisible|waitFor)$/.test(name.v)) break;
        obj = obj[name.v](...args);
      }
      return obj;
    }
    const out = chain();
    if (!(out instanceof R.Locator)) throw new Error('That is not a locator');
    return out;
  }
  function clearHighlights() { $('#pa-overlay').innerHTML = ''; }
  function highlight(els, cls = 'hl') {
    const host = $('#pa-scroll'), hr = host.getBoundingClientRect(), ov = $('#pa-overlay');
    ov.innerHTML = els.slice(0, 60).map((el, i) => { let r = el.getBoundingClientRect(); if (el.ownerDocument !== document) { const fr = [...document.querySelectorAll('#pa-root iframe')].find(f => f.contentDocument === el.ownerDocument); if (fr) { const f = fr.getBoundingClientRect(); r = { left: r.left + f.left, top: r.top + f.top, width: r.width, height: r.height }; } } return `<div class="${cls}" style="left:${r.left - hr.left + host.scrollLeft}px;top:${r.top - hr.top + host.scrollTop}px;width:${r.width}px;height:${r.height}px"><span>${els.length > 1 ? i + 1 : ''}</span></div>`; }).join('');
  }
  function testLocator() {
    const v = $('#loc-in').value.trim(), out = $('#loc-count');
    if (!v) { out.textContent = ''; out.className = ''; clearHighlights(); return; }
    try {
      R.cfg.testIdAttribute = Lab.ws.testIdAttr || R.cfg.testIdAttribute;
      const page = new R.Page(new R.Context());
      const els = parseLocator(v, page)._resolve();
      out.textContent = els.length === 1 ? '1 match' : `${els.length} matches`; out.className = els.length === 1 ? 'ok' : els.length ? 'warn' : 'bad';
      highlight(els);
    } catch (e) { out.textContent = e.message; out.className = 'bad'; clearHighlights(); }
  }
  let picking = false;
  function togglePicker() {
    picking = !picking; $('#pa-pick').classList.toggle('on', picking); $('#pa-scroll').classList.toggle('picking', picking);
    const root = $('#pa-root');
    if (picking) { root.addEventListener('mouseover', pickHover, true); root.addEventListener('click', pickClick, true); Lab.toast('Click any element in the practice app to get a locator'); }
    else { root.removeEventListener('mouseover', pickHover, true); root.removeEventListener('click', pickClick, true); clearHighlights(); }
  }
  function pickHover(e) { highlight([e.target], 'hl pick'); }
  function pickClick(e) { e.preventDefault(); e.stopPropagation(); const loc = suggestLocator(e.target); $('#loc-in').value = loc; togglePicker(); testLocator(); }
  function suggestLocator(el) {
    const E = R.selectorEngine, root = PA.root.querySelector('.pa-page'), qs = s => JSON.stringify(s).replace(/^"|"$/g, "'").replace(/\\"/g, '"');
    const attr = R.cfg.testIdAttribute || 'data-testid';
    const tid = el.closest(`[${attr}]`);
    if (tid && root.contains(tid) && tid === el || tid && el.closest('button,a,input,select,textarea') === null && tid.contains(el)) { const id = tid.getAttribute(attr); if (E.byTestId(root, id).length === 1) return `page.getByTestId(${qs(id)})`; }
    const target = el.closest('button,a[href],input,select,textarea,[role],h1,h2,h3,h4,h5,h6,label,li,td,th') || el;
    const r = E.role(target), n = E.accName(target);
    if (r && n && n.length < 60) { const c = E.byRole(root, r, { name: n, exact: true }); if (c.length === 1) return `page.getByRole('${r}', { name: ${qs(n)} })`; if (c.length > 1) { const i = c.indexOf(target); return `page.getByRole('${r}', { name: ${qs(n)} }).nth(${i})`; } }
    if (target.getAttribute(attr) && E.byTestId(root, target.getAttribute(attr)).length === 1) return `page.getByTestId(${qs(target.getAttribute(attr))})`;
    if (target.placeholder) return `page.getByPlaceholder(${qs(target.placeholder)})`;
    const txt = (target.textContent || '').replace(/\s+/g, ' ').trim();
    if (txt && txt.length < 40 && E.byText(root, txt, true).length === 1) return `page.getByText(${qs(txt)}, { exact: true })`;
    if (target.id) return `page.locator('#${target.id}')`;
    return `page.locator('${target.tagName.toLowerCase()}${target.className && typeof target.className === 'string' ? '.' + target.className.trim().split(/\s+/)[0] : ''}')`;
  }
  function copy(text) { if (!text) return; navigator.clipboard.writeText(text).then(() => Lab.toast('Copied'), () => Lab.toast('Copy is blocked here — select the text and copy it', 'err')); }
  Lab.copy = copy;
  ide.insertAtCursor = text => {
    const t = ide.active();
    if (!ide.editor || !t || t.kind !== 'file') { Lab.toast('Open a test file first, then Insert'); return; }
    const sel = ide.editor.getSelection();
    const line = ide.editor.getModel().getLineContent(sel.startLineNumber);
    const ins = /^\s*$/.test(line) ? `await ${text}` : text;
    ide.editor.executeEdits('insert', [{ range: sel, text: ins, forceMoveMarkers: true }]); ide.editor.focus();
  };

  // ======================= command palette =======================
  function openPalette(prefix = '') {
    const pal = $('#palette'), inp = $('#pal-in'); pal.hidden = false; inp.value = prefix; renderPalette(); inp.focus();
  }
  function paletteItems() {
    const items = [];
    Object.values(Lab.commands).forEach(c => items.push({ label: c.title, hint: c.key || 'command', run: c.run }));
    WS.list().forEach(p => items.push({ label: p, hint: 'file', run: () => ide.open('file', p) }));
    const b = Lab.content.book; if (b) b.chapters.forEach(c => items.push({ label: `Ch ${c.n} · ${c.title}`, hint: 'lesson', run: () => ide.open('lesson', String(c.n)) }));
    Lab.content.challenges.forEach(c => items.push({ label: `Challenge · ${c.title}`, hint: 'challenge', run: () => ide.open('challenge', c.id) }));
    return items;
  }
  let palSel = 0, palList = [];
  function renderPalette() {
    const q = $('#pal-in').value.trim().toLowerCase();
    const words = q.split(/\s+/).filter(Boolean);
    palList = paletteItems().filter(it => words.every(w => it.label.toLowerCase().includes(w))).slice(0, 40); palSel = 0;
    $('#pal-list').innerHTML = palList.map((it, i) => `<li role="option" data-i="${i}" class="${i === 0 ? 'on' : ''}"><span>${esc(it.label)}</span><em>${esc(it.hint)}</em></li>`).join('') || '<li class="muted">No matches</li>';
  }
  function closePalette() { $('#palette').hidden = true; }

  // ======================= session & layout =======================
  function saveSession() {
    const t = ide.active(); if (t) captureTabState(t);
    Lab.store.set('session', { tabs: ide.tabs.map(x => ({ kind: x.kind, id: x.id, state: x.kind === 'file' ? {} : x.state })), active: ide.activeKey, view: currentView, sidebar: !$('#sidebar').classList.contains('hidden'), at: Date.now() });
    Lab.emit('session-saved');
  }
  ide.saveSession = Lab.debounce(saveSession, 400);
  function saveLayout() {
    const s = getComputedStyle(document.documentElement);
    Lab.store.set('layout', { sb: s.getPropertyValue('--sb-w').trim(), pr: s.getPropertyValue('--pr-w').trim(), pn: s.getPropertyValue('--pn-h').trim(), practice: !$('#practice').classList.contains('collapsed'), panel: !$('#panel').classList.contains('hidden') });
  }
  function restoreLayout() {
    const l = Lab.store.get('layout', null);
    const narrow = innerWidth < 820;
    if (l) { ['sb', 'pr', 'pn'].forEach(k => { if (l[k]) document.documentElement.style.setProperty(`--${k}-w`.replace('pn-w', 'pn-h'), l[k]); }); }
    togglePractice(narrow ? false : l ? l.practice : settings().showPractice);
    if ((l && l.panel === false) || (narrow && !l)) { $('#panel').classList.add('hidden'); document.body.classList.add('pn-hidden'); }
  }
  function initResizers() {
    document.querySelectorAll('.rz').forEach(h => h.addEventListener('pointerdown', e => {
      e.preventDefault(); h.setPointerCapture(e.pointerId); const k = h.dataset.rz; document.body.classList.add('resizing');
      const move = ev => {
        if (k === 'sidebar') document.documentElement.style.setProperty('--sb-w', Math.max(180, Math.min(520, ev.clientX - 48)) + 'px');
        if (k === 'practice') document.documentElement.style.setProperty('--pr-w', Math.max(300, Math.min(innerWidth - 420, innerWidth - ev.clientX)) + 'px');
        if (k === 'panel') { const top = $('#center').getBoundingClientRect().top; document.documentElement.style.setProperty('--pn-h', Math.max(90, Math.min(innerHeight - 200, $('#center').getBoundingClientRect().bottom - ev.clientY)) + 'px'); }
      };
      const up = () => { h.removeEventListener('pointermove', move); h.removeEventListener('pointerup', up); document.body.classList.remove('resizing'); saveLayout(); };
      h.addEventListener('pointermove', move); h.addEventListener('pointerup', up);
    }));
  }

  // ======================= toasts =======================
  Lab.on('toast', ({ msg, kind }) => { const t = document.createElement('div'); t.className = 'toast ' + kind; t.textContent = msg; $('#toasts').appendChild(t); setTimeout(() => t.remove(), 3200); });

  // ======================= global events =======================
  function bind() {
    document.addEventListener('click', e => {
      const t = e.target;
      const act = t.closest('[data-view]'); if (act && act.classList.contains('act')) { ide.showView(act.dataset.view, true); return; }
      const ta = t.closest('[data-tabact]'); if (ta) { e.stopPropagation(); ta.dataset.tabact === 'all' ? ide.closeAll() : ide.closeOthers(); return; }
      const close = t.closest('[data-close]'); if (close) { e.stopPropagation(); ide.close(close.dataset.close); return; }
      const tab = t.closest('.tab[data-key]'); if (tab) { activate(tab.dataset.key); return; }
      const cmd = t.closest('[data-cmd]'); if (cmd) { if (cmd.dataset.cmd === 'palette') openPalette(); else Lab.runCommand(cmd.dataset.cmd); return; }
      const open = t.closest('[data-open]'); if (open) { e.preventDefault(); const [k, ...rest] = open.dataset.open.split(':'); ide.open(k, rest.join(':')); if (innerWidth < 820) $('#sidebar').classList.add('hidden'); return; }
      const pt = t.closest('.ptab'); if (pt) { ide.showPanel(pt.dataset.panel, true); return; }
      const prob = t.closest('.prob'); if (prob) { ide.open('file', prob.dataset.file, { line: +prob.dataset.line }); return; }
      const res = t.closest('.res'); if (res) { ide.showSteps(runList[+res.dataset.res]); ide.showPanel('steps'); return; }
      const pl = t.closest('#pal-list li[data-i]'); if (pl) { const it = palList[+pl.dataset.i]; closePalette(); it.run(); return; }
      if (t.id === 'palette') closePalette();
    });
    // middle-click closes tabs
    $('#tabs').addEventListener('auxclick', e => { const tab = e.target.closest('.tab'); if (tab && e.button === 1) ide.close(tab.dataset.key); });
    $('#pal-in').addEventListener('input', renderPalette);
    $('#pal-in').addEventListener('keydown', e => {
      const items = $('#pal-list').querySelectorAll('li[data-i]');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); palSel = (palSel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; items.forEach((li, i) => li.classList.toggle('on', i === palSel)); items[palSel] && items[palSel].scrollIntoView({ block: 'nearest' }); }
      if (e.key === 'Enter' && palList[palSel]) { const it = palList[palSel]; closePalette(); it.run(); }
      if (e.key === 'Escape') closePalette();
    });
    $('#term-in').addEventListener('keydown', e => {
      if (e.key === 'Enter') { const v = e.target.value; e.target.value = ''; term.hi = -1; term.exec(v); }
      if (e.key === 'ArrowUp') { term.hi = Math.min(term.hi + 1, term.hist.length - 1); if (term.hist[term.hi] != null) e.target.value = term.hist[term.hi]; e.preventDefault(); }
      if (e.key === 'ArrowDown') { term.hi = Math.max(term.hi - 1, -1); e.target.value = term.hi < 0 ? '' : term.hist[term.hi]; e.preventDefault(); }
    });
    document.addEventListener('keydown', e => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && (e.key === 'p' || e.key === 'P')) { e.preventDefault(); openPalette(e.shiftKey ? '>' : ''); }
      if (mod && e.key === 'Enter' && !(document.activeElement && document.activeElement.closest('#monaco'))) { e.preventDefault(); Lab.runCommand('run.file'); }
      if (mod && e.key === 'b') { e.preventDefault(); Lab.runCommand('view.sidebar'); }
      if (mod && e.key === 'j') { e.preventDefault(); Lab.runCommand('view.panel'); }
      if (e.key === 'Escape' && !$('#palette').hidden) closePalette();
    });
    $('#run-btn').onclick = () => Lab.runCommand('run.file');
    $('#stop-btn').onclick = () => WS.stop();
    $('#tg-practice').onclick = () => togglePractice();
    $('#pa-close').onclick = () => togglePractice(false);
    addEventListener('beforeunload', saveSession);
    document.addEventListener('visibilitychange', () => { if (document.hidden) saveSession(); });
  }

  // ======================= built-in commands =======================
  const testFileFor = () => { const t = ide.active(); if (t && t.kind === 'file' && WS.isTest(t.id)) return t.id; if (t && t.kind === 'challenge') return 'challenges/' + t.id + '.spec.ts'; return null; };
  Lab.registerCommand('run.file', { title: 'Run tests in the current file', key: 'Ctrl+Enter', run: () => { const p = testFileFor(); if (!p) { Lab.toast('Open a .spec.ts file to run it'); return; } if (!WS.exists(p)) { Lab.toast('Open the starter file first'); return; } WS.run(p); } });
  Lab.registerCommand('run.cursor', { title: 'Run the test at the cursor', key: 'Ctrl+Shift+Enter', run: async () => {
    const p = testFileFor(); if (!p || !ide.editor) return;
    const ln = ide.editor.getPosition().lineNumber, lines = WS.read(p).split('\n');
    for (let i = ln - 1; i >= 0; i--) { const m = /\btest(?:\.only)?\(\s*(['"`])(.+?)\1/.exec(lines[i]); if (m) { const list = await WS.collect(p).catch(() => []); const hit = list.find(t => t.title === m[2]); WS.run(p, hit ? { title: hit.full.join(' › ') } : { grep: m[2] }); return; } }
    WS.run(p);
  } });
  Lab.registerCommand('run.all', { title: 'Run all tests in the workspace', run: () => WS.run(WS.testFiles().filter(p => /^(tests|features)\//.test(p) && !/\/(practice|challenges)\//.test(p))) });
  Lab.registerCommand('run.stop', { title: 'Stop the current run', run: () => WS.stop() });
  Lab.registerCommand('view.sidebar', { title: 'Toggle sidebar', key: 'Ctrl+B', run: () => { $('#sidebar').classList.toggle('hidden'); document.body.classList.toggle('sb-open', !$('#sidebar').classList.contains('hidden')); saveSession(); } });
  Lab.registerCommand('view.panel', { title: 'Toggle bottom panel', key: 'Ctrl+J', run: () => { $('#panel').classList.toggle('hidden'); document.body.classList.toggle('pn-hidden', $('#panel').classList.contains('hidden')); saveLayout(); } });
  Lab.registerCommand('view.practice', { title: 'Toggle practice browser', run: () => togglePractice() });
  Lab.registerCommand('view.terminal', { title: 'Show terminal', run: () => ide.showPanel('terminal') });
  Lab.registerCommand('open.start', { title: 'Open the start page', run: () => ide.open('welcome', 'home') });
  Lab.registerCommand('palette', { title: 'Command palette', key: 'Ctrl+P', run: () => openPalette() });

  // ======================= boot =======================
  ide.boot = async () => {
    Lab.migrate();
    WS.load();
    renderActivity();
    initResizers();
    restoreLayout();
    applyTheme();
    initPractice();
    bind();
    $('#brand-name').textContent = SITE.name;
    document.title = SITE.name;
    const sess = Lab.store.get('session', null);
    ide.tabs = sess && sess.tabs ? sess.tabs.filter(t => t.kind !== 'file' || WS.exists(t.id)).filter(t => t.kind === 'file' || Lab.tabTypes[t.kind]) : [];
    if (!ide.tabs.length) ide.tabs = [{ kind: 'welcome', id: 'home', state: {} }];
    const startKey = sess && sess.active && ide.tabs.some(t => tkey(t.kind, t.id) === sess.active) ? sess.active : tkey(ide.tabs[0].kind, ide.tabs[0].id);
    const narrow = innerWidth < 820;
    if (sess && sess.sidebar === false || narrow) { $('#sidebar').classList.add('hidden'); currentView = (sess && sess.view) || Lab.views[0].id; document.querySelectorAll('.act').forEach(b => b.classList.toggle('on', b.dataset.view === currentView)); }
    else ide.showView((sess && sess.view && !(Lab.views.find(v => v.id === sess.view) || {}).open) ? sess.view : Lab.views[0].id);
    activate(startKey, { noFocus: true });
    { const keep = $('#panel').classList.contains('hidden'); ide.showPanel(Lab.store.get('panelTab', 'terminal')); if (keep) { $('#panel').classList.add('hidden'); document.body.classList.add('pn-hidden'); } }
    renderResults(); ide.showSteps(null);
    term.print(`${SITE.name} — sandbox terminal. Type "help" for commands.`, 'head');
    Lab.emit('booted');
    initMonaco();
    Lab.loadBook().catch(e => Lab.toast(e.message, 'err'));
  };
  Lab.on('views-changed', () => { if (document.getElementById('activity')) renderActivity(); });
  Lab.on('tab-activated', () => ide.saveSession());
})();
