/* ============================================================
   What's new · Settings · Welcome/About · menus · quick tour
   ============================================================ */
(function () {
  const esc = Lab.esc, C = Lab.content, WS = Lab.ws, SITE = Lab.site;
  const P = () => Lab.progress.get();

  // ---------------- What's new ----------------
  const newsHTML = () => {
    const by = {}; C.changelog.forEach(x => (by[x.date] = by[x.date] || []).push(x));
    return Object.entries(by).map(([d, items]) => `<div class="news-d">${esc(d)}</div>${items.map(x => `<div class="news"><b>${esc(x.title)}</b>${x.isNew ? ' <span class="pill new">NEW</span>' : ''}<p>${esc(x.body)}</p>${x.bullets ? `<ul>${x.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}</div>`).join('')}`).join('');
  };
  // What's new opens as a page in the editor area, like Roadmap and Settings.
  Lab.registerView({ id: 'news', title: "What's new", order: 90, bottom: true, icon: '<path d="M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>', open: () => Lab.ide.open('news', 'all'), render: el => { el.innerHTML = newsHTML(); } });
  Lab.registerTabType('news', { title: () => "What's new", icon: '✨', render: el => { el.innerHTML = `<div class="news-page"><h1>What's new</h1><p class="muted">Recent additions to PW Learn Lab, newest first.</p>${newsHTML()}<p><button class="btn sm" data-open="welcome:home">Open the start page</button></p></div>`; } });

  // ---------------- Settings ----------------
  const SETTINGS = [
    { cat: 'Learn by typing', key: 'showFull', label: 'Show full code', desc: 'Show the coming lines faintly while you type. You still type every line.', type: 'bool', def: false },
    { cat: 'Learn by typing', key: 'voice', label: `${SITE.author ? SITE.author + "'s" : 'Narrator'} voice`, desc: 'Read each step and lesson aloud. Turn it off to read the text yourself.', type: 'bool', def: true },
    { cat: 'Learn by typing', key: 'voicePick', label: 'Narrator voice', desc: 'Pick the voice. “Auto” uses your device’s best voice — on Apple devices that’s a Siri-style voice. For more, add voices in your device settings (iOS/macOS: Accessibility → Spoken Content → Voices).', type: 'voice', def: 'auto' },
    { cat: 'Learn by typing', key: 'voiceRate', label: 'Voice speed', desc: 'How fast the narrator speaks.', type: 'select', opts: [[0.85, 'Slow'], [1, 'Normal'], [1.2, 'Fast']], def: 1 },
    { cat: 'Learn by typing', key: 'scoreBar', label: 'Score bar', desc: 'Show your time, speed and accuracy above practice files.', type: 'bool', def: true },
    { cat: 'Editor', key: 'fontSize', label: 'Font size', desc: 'Editor font size in pixels.', type: 'select', opts: [[12, '12'], [13, '13'], [14, '14'], [15, '15'], [16, '16'], [18, '18']], def: 14 },
    { cat: 'Editor', key: 'minimap', label: 'Minimap', desc: 'Show the code overview on the right of the editor.', type: 'bool', def: true },
    { cat: 'Editor', key: 'wordWrap', label: 'Word wrap', desc: 'Wrap long lines instead of scrolling sideways.', type: 'bool', def: false },
    { cat: 'Appearance', key: 'theme', label: 'Theme', desc: matchMedia('(forced-colors: active)').matches ? 'Your Windows contrast theme is on and controls the colours. Turn it off in Windows Settings → Accessibility → Contrast themes to use these themes.' : 'Auto follows your device.', type: 'select', opts: [['auto', 'Auto'], ['dark', 'Dark'], ['light', 'Light']], def: 'auto' },
    { cat: 'Playwright', key: 'slowMo', label: 'Show browser steps (slow-mo)', desc: 'Pause after each action so you can watch it happen in the practice browser.', type: 'select', opts: [[0, 'Off — full speed'], [250, 'A little (250 ms)'], [600, 'Slow (600 ms)'], [1200, 'Very slow (1.2 s)']], def: 250 },
    { cat: 'Playwright', key: 'showPractice', label: 'Open the practice browser on start', desc: 'Show the practice app beside your code when the IDE opens.', type: 'bool', def: true },
  ];
  function voiceSelect(current) {
    const list = (Lab.speech && Lab.speech.voiceList) ? Lab.speech.voiceList() : [{ id: 'auto', label: 'Auto — best available', group: '' }];
    const groups = [...new Set(list.map(v => v.group))];
    const opt = v => `<option value="${esc(v.id)}" ${v.id === current ? 'selected' : ''}>${esc(v.label)}</option>`;
    const body = groups.map(g => { const items = list.filter(v => v.group === g).map(opt).join(''); return g ? `<optgroup label="${esc(g)}">${items}</optgroup>` : items; }).join('');
    return `<select data-set="voicePick">${body}</select>`;
  }
  function settingsTab(el) {
    Lab._settingsEl = el;
    const s = Lab.settings(); const q = (el._q || '').toLowerCase(); const cat = el._cat || 'All settings';
    const cats = ['All settings', ...new Set(SETTINGS.map(x => x.cat)), 'Progress'];
    const shown = SETTINGS.filter(x => (cat === 'All settings' || x.cat === cat) && (!q || (x.label + x.desc).toLowerCase().includes(q)));
    const val = x => s[x.key] === undefined ? x.def : s[x.key];
    el.innerHTML = `<div class="settings"><h1>Settings</h1><input class="sb-input" id="set-q" placeholder="Search settings" value="${esc(el._q || '')}" aria-label="Search settings"><p class="muted small">Changes are saved in this browser${Lab.sync.status === 'cloud' ? ' and synced to your account' : ''}.</p>
<div class="set-grid"><nav>${cats.map(c => `<button class="set-cat ${c === cat ? 'on' : ''}" data-cat="${esc(c)}">${esc(c)}<span class="cnt">${c === 'All settings' ? SETTINGS.length : c === 'Progress' ? '' : SETTINGS.filter(x => x.cat === c).length}</span></button>`).join('')}</nav><div>
${[...new Set(shown.map(x => x.cat))].map(c => `<h3>${esc(c)}</h3>${shown.filter(x => x.cat === c).map(x => `<div class="set"><b>${esc(x.label)}</b><label>${x.type === 'bool' ? `<input type="checkbox" data-set="${x.key}" ${val(x) ? 'checked' : ''}> ${esc(x.desc)}` : x.type === 'voice' ? `<span>${esc(x.desc)}</span>${voiceSelect(String(val(x)))}<button class="btn" type="button" data-testvoice style="margin-top:8px">▶ Test voice</button>` : `<span>${esc(x.desc)}</span><select data-set="${x.key}">${x.opts.map(o => `<option value="${o[0]}" ${String(val(x)) === String(o[0]) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`}</label></div>`).join('')}`).join('')}
${(cat === 'All settings' || cat === 'Progress') && !q ? `<h3>Progress</h3><div class="set"><b>Your progress</b><p class="muted">${Object.keys(P().read || {}).length} lessons done · ${Object.keys(P().challenges || {}).length} challenges · ${Object.values(P().typing || {}).filter(x => x.done).length} typing topics · ${Object.values(P().cards || {}).reduce((a, d) => a + Object.keys(d).length, 0)} flashcards known</p><div class="row"><button class="btn" data-exp>Copy progress backup</button><button class="btn" data-imp>Restore from backup</button><button class="btn danger" data-resetp>Reset progress</button><button class="btn danger" data-resetw>Reset workspace files</button></div><textarea id="imp-box" hidden rows="4" placeholder="Paste a backup here and press Restore again" aria-label="Backup text"></textarea></div>` : ''}
</div></div></div>`;
    el.querySelector('#set-q').oninput = Lab.debounce(e => { el._q = e.target.value; settingsTab(el); const i = el.querySelector('#set-q'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 200);
    el.onchange = e => { const k = e.target.dataset.set; if (!k) return; const def = SETTINGS.find(x => x.key === k); let v = e.target.type === 'checkbox' ? e.target.checked : e.target.value; if (def.type === 'select' && typeof def.def === 'number') v = +v; Lab.setSetting(k, v); Lab.toast('Saved'); };
    el.onclick = e => {
      if (e.target.closest('[data-testvoice]')) { const sel = el.querySelector('[data-set="voicePick"]'); Lab.setSetting('voicePick', sel ? sel.value : 'auto'); Lab.speech && Lab.speech.test && Lab.speech.test(); return; }
      const c = e.target.closest('[data-cat]'); if (c) { el._cat = c.dataset.cat; settingsTab(el); return; }
      if (e.target.closest('[data-exp]')) Lab.copy(JSON.stringify({ progress: P(), files: WS.files, settings: Lab.store.get('settings', {}) }));
      if (e.target.closest('[data-imp]')) { const b = el.querySelector('#imp-box'); if (b.hidden) { b.hidden = false; b.focus(); return; } try { const d = JSON.parse(b.value); if (d.progress) Lab.store.set('progress', d.progress); if (d.files) Lab.store.set('files', d.files); if (d.settings) Lab.store.set('settings', d.settings); Lab.store.set('savedAt', Date.now()); location.reload(); } catch (er) { Lab.toast('That backup could not be read', 'err'); } }
      if (e.target.closest('[data-resetp]')) Lab.confirmInline(e.target, 'Erase all lesson, challenge and flashcard progress?', () => { Lab.store.set('progress', { read: {}, challenges: {}, cards: {} }); Lab.store.remove('lastLesson'); Lab.emit('progress', {}); settingsTab(el); });
      if (e.target.closest('[data-resetw]')) Lab.confirmInline(e.target, 'Replace all files with the starter workspace?', () => WS.reset());
    };
  }
  Lab.registerTabType('settings', { title: () => 'Settings', icon: '⚙️', render: settingsTab });
  Lab.on('voices-ready', () => { const el = Lab._settingsEl; if (el && el.isConnected && el.querySelector('[data-set="voicePick"]')) settingsTab(el); });
  Lab.registerView({ id: 'settings', title: 'Settings', order: 92, bottom: true, icon: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>', open: () => Lab.ide.open('settings', 'all') });
  Lab.on('settings', s => { if (Lab.ide.editor) Lab.ide.editor.updateOptions({ minimap: { enabled: s.minimap !== false && innerWidth > 1100 }, wordWrap: s.wordWrap ? 'on' : 'off' }); });

  // ---------------- Welcome / start page ----------------
  function welcome(el) {
    const p = P(), book = C.book;
    const total = C.modules.reduce((a, m) => a + m.chapters.length, 0) + C.basics.chapters.length;
    const read = Object.keys(p.read || {}).length, chs = Object.keys(p.challenges || {}).length, typed = Object.values(p.typing || {}).filter(x => x.done).length;
    const last = Lab.store.get('lastLesson', null);
    const lastCh = last && book && book.chapters.find(c => c.n === last.n);
    const nxt = book ? Lab.nextLesson() : 23;
    el.innerHTML = `<div class="welcome">
<div class="wl-hero"><div><h1>${esc(SITE.name)}</h1><p class="lead">${esc(SITE.tagline)}</p><p>A VS Code-style Playwright IDE in your browser. Write tests with real IntelliSense, run them against the practice apps on the right, and learn from ${total} lessons, live coding, code explainers and guided typing.</p>
<div class="row"><button class="btn pri big" data-open="${lastCh ? 'lesson:' + last.n : 'lesson:' + nxt}">${lastCh ? 'Continue learning' : 'Start learning'} →</button><button class="btn big" data-open="file:tests/login.spec.ts" data-run>▶ Run your first test</button></div></div>
<div class="wl-stats"><div><b>${read}</b><span>of ${total} lessons</span></div><div><b>${chs}</b><span>of ${C.challenges.length} challenges</span></div><div><b>${typed}</b><span>of ${C.typing.length} typing topics</span></div></div></div>
${lastCh ? `<button class="continue wide" data-open="lesson:${last.n}"><span>Continue where you left off</span><b>Ch ${last.n} · ${esc(lastCh.title)}</b><em>${last.pct || 0}% read · ${new Date(last.at).toLocaleDateString()}</em></button>` : ''}
<div class="wl-grid">
<button class="wl-card" data-open="roadmap:home"><span>🗺️</span><b>Roadmap</b><p>${C.modules.length} modules from first test to CI/CD and interviews.</p></button>
<button class="wl-card" data-open="typing:${(C.typing.find(t => !((p.typing || {})[t.id] || {}).done) || C.typing[0]).id}"><span>⌨️</span><b>Learn by typing</b><p>Type real tests line by line with a narrator and a score bar.</p></button>
<button class="wl-card" data-open="live:${C.liveCoding[0].id}"><span>🎬</span><b>Live coding</b><p>Watch a test write itself, narrated part by part.</p></button>
<button class="wl-card" data-open="explainer:${C.explainers[0].id}"><span>🎧</span><b>Code explainers</b><p>Real tests explained line by line.</p></button>
<button class="wl-card" data-open="cards:ch64"><span>🃏</span><b>Interview flashcards</b><p>150 questions with answers, tracked as you learn them.</p></button>
<button class="wl-card" data-cmd="tour"><span>🧭</span><b>Quick tour</b><p>One minute to see what each part of the IDE does.</p></button>
</div>
<h2>How the sandbox works</h2>
<ul class="how"><li><b>Real runs, no install.</b> ▶ Run executes your test in the practice browser on the right — every click, fill and assertion really happens. Dry run only lists the steps.</li><li><b>Practice apps</b> live at <code>https://practice.qa</code>: <code>/shop</code>, <code>/widgets</code>, <code>/todo</code>, <code>/users</code>. Shop password: <code>secret_sauce</code>.</li><li><b>Mock API</b> at <code>https://api.practice.qa</code> for the <code>request</code> fixture and <code>page.route</code>.</li><li><b>Not simulated:</b> other websites, multiple browsers, real screenshots and traces. For those, run the same code with <code>npx playwright test</code> on your machine.</li><li><b>Your work is saved</b> — files, lessons, challenges and flashcards${Lab.sync.status === 'cloud' ? ', synced to your account' : ' in this browser, and synced to your account when you are signed in'}.</li></ul>
<p class="by">${SITE.author ? `Built by ${SITE.authorLink ? `<a href="${esc(SITE.authorLink)}" target="_blank" rel="noopener">${esc(SITE.author)}</a>` : esc(SITE.author)} · ` : ''}${esc(SITE.name)} v${esc(SITE.version)} · Docs links go to <a href="https://playwright.dev/docs/intro" target="_blank" rel="noopener">playwright.dev</a></p>
</div>`;
    el.onclick = e => { const r = e.target.closest('[data-run]'); if (r) setTimeout(() => Lab.runCommand('run.file'), 300); };
  }
  Lab.registerTabType('welcome', { title: () => 'Welcome', icon: '🏠', render: welcome });

  // ---------------- top menus ----------------
  const MENUS = {
    File: [['Welcome page', () => Lab.runCommand('home')], '-', ['New test file', () => { Lab.ide.showView('explorer'); setTimeout(() => document.querySelector('[data-new]') && document.querySelector('[data-new]').click(), 50); }], ['Open start page', () => Lab.ide.open('welcome', 'home')], ['Go to file… (Ctrl+P)', () => Lab.runCommand('palette')], '-', ['Reset workspace…', () => Lab.ide.open('settings', 'all')]],
    View: [['Explorer', () => Lab.ide.showView('explorer')], ['Testing', () => Lab.ide.showView('testing')], ['Lessons & samples', () => Lab.ide.showView('lessons')], ['Learn by typing', () => Lab.ide.showView('learn')], ['Roadmap', () => Lab.ide.open('roadmap', 'home')], '-', ['Toggle sidebar (Ctrl+B)', () => Lab.runCommand('view.sidebar')], ['Toggle panel (Ctrl+J)', () => Lab.runCommand('view.panel')], ['Toggle practice browser', () => Lab.runCommand('view.practice')], ['Toggle theme', () => Lab.runCommand('theme')]],
    Run: [['Run test file (Ctrl+Enter)', () => Lab.runCommand('run.file')], ['Run test at cursor (Ctrl+Shift+Enter)', () => Lab.runCommand('run.cursor')], ['Dry run (list steps)', () => Lab.runCommand('run.dry')], ['Run all tests', () => Lab.runCommand('run.all')], ['Check challenge', () => Lab.runCommand('challenge.check')], ['Stop', () => Lab.runCommand('run.stop')]],
    Help: [['Quick tour', () => Lab.runCommand('tour')], ['Keyboard shortcuts', () => Lab.runCommand('shortcuts')], ["What's new", () => Lab.ide.showView('news')], ['Playwright docs ↗', () => window.open('https://playwright.dev/docs/intro', '_blank', 'noopener')], '-', [`About ${SITE.name}`, () => Lab.ide.open('welcome', 'home')]],
  };
  function initMenus() {
    const bar = document.getElementById('menus');
    bar.innerHTML = Object.keys(MENUS).map(m => `<div class="menu"><button class="menu-b" data-menu="${m}" aria-haspopup="true">${m}</button><div class="menu-l" hidden role="menu">${MENUS[m].map((it, i) => it === '-' ? '<hr>' : `<button role="menuitem" data-mi="${m}:${i}">${esc(it[0])}</button>`).join('')}</div></div>`).join('');
    const closeAll = () => bar.querySelectorAll('.menu-l').forEach(l => l.hidden = true);
    bar.addEventListener('click', e => {
      const b = e.target.closest('[data-menu]'); if (b) { const l = b.nextElementSibling; const was = !l.hidden; closeAll(); l.hidden = was; e.stopPropagation(); return; }
      const mi = e.target.closest('[data-mi]'); if (mi) { const [m, i] = mi.dataset.mi.split(':'); closeAll(); MENUS[m][+i][1](); }
    });
    bar.addEventListener('mouseover', e => { const b = e.target.closest('[data-menu]'); if (b && [...bar.querySelectorAll('.menu-l')].some(l => !l.hidden)) { closeAll(); b.nextElementSibling.hidden = false; } });
    document.addEventListener('click', closeAll);
  }
  Lab.on('booted', initMenus);
  Lab.registerCommand('theme', { title: 'Toggle theme', run: () => { if (Lab.ide.forcedColors()) { Lab.toast('Your Windows contrast theme is on, so it sets the colours. Turn it off in Windows Settings → Accessibility → Contrast themes to use the app’s own light and dark themes.'); return; } const t = document.body.dataset.ui === 'dark' ? 'light' : 'dark'; Lab.setSetting('theme', t); } });
  Lab.registerCommand('shortcuts', { title: 'Keyboard shortcuts', run: () => { Lab.ide.showPanel('terminal'); [['Ctrl+Enter', 'Run the current test file'], ['Ctrl+Shift+Enter', 'Run the test at the cursor'], ['Ctrl+P', 'Go to file, lesson or command'], ['Ctrl+B', 'Toggle sidebar'], ['Ctrl+J', 'Toggle bottom panel'], ['Space / ← →', 'Flip and move flashcards'], ['Esc', 'Pause the narrator']].forEach(([k, d]) => Lab.term.print(`  ${k.padEnd(18)} ${d}`)); } });

  // ---------------- quick tour ----------------
  const TOUR = [
    ['#activity', 'Activity bar', 'Switch between Explorer, Search, Testing, Lessons & samples and Learn by typing. Roadmap, What\'s new and Settings sit at the bottom.'],
    ['#sidebar', 'Sidebar', 'Files, the test list, every lesson and the guided typing topics live here.'],
    ['#center', 'Editor', 'Write TypeScript with real Playwright IntelliSense — suggestions, hover docs and red underlines. Lessons open here as pages.'],
    ['#run-btn', 'Run', 'Runs the open test file in the sandbox browser. Ctrl+Enter does the same. Dry run only lists the steps.'],
    ['#practice', 'Practice browser', 'The app your test drives. Type a locator in the box at the top to see what it matches, or use ⌖ to pick an element.'],
    ['#panel', 'Panel', 'Terminal output, each test step, results and the debug console. Failures show the exact Playwright error.'],
    ['#status', 'Status bar', 'Problems, run results and whether your progress is synced.'],
  ];
  Lab.registerCommand('tour', { title: 'Quick tour', run: () => {
    let i = 0; const ov = document.createElement('div'); ov.className = 'tour'; document.body.appendChild(ov);
    const show = () => {
      if (i >= TOUR.length) { ov.remove(); Lab.store.set('tourDone', true); return; }
      const [sel, t, d] = TOUR[i]; const el = document.querySelector(sel);
      if (sel === '#practice') Lab.ide.revealPractice();
      if (sel === '#sidebar' && el.classList.contains('hidden')) Lab.runCommand('view.sidebar');
      const r = el.getBoundingClientRect();
      const bx = Math.min(Math.max(8, r.left + 12), innerWidth - 320), by = r.bottom + 170 < innerHeight ? Math.min(r.top + 12, innerHeight - 190) : Math.max(8, r.top - 10);
      ov.innerHTML = `<div class="tour-hole" style="left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px"></div><div class="tour-box" role="dialog" aria-label="${esc(t)}" style="left:${bx}px;top:${Math.min(by, innerHeight - 180)}px"><small>${i + 1} of ${TOUR.length}</small><b>${esc(t)}</b><p>${esc(d)}</p><div class="row"><button class="btn sm" data-tq>Skip</button><button class="btn sm pri" data-tn>${i === TOUR.length - 1 ? 'Finish' : 'Next →'}</button></div></div>`;
      ov.querySelector('[data-tn]').onclick = () => { i++; show(); }; ov.querySelector('[data-tq]').onclick = () => { ov.remove(); Lab.store.set('tourDone', true); };
    };
    show();
  } });
  const tourTip = () => { if (!Lab.store.get('tourDone', false) && innerWidth > 900) { const n = document.getElementById('tour-tip'); if (n) n.hidden = false; } };
  Lab.on('booted', () => setTimeout(() => { if (document.body.classList.contains('on-landing')) { const f = () => { Lab.off('landing-closed', f); tourTip(); }; Lab.on('landing-closed', f); } else tourTip(); }, 0));

  // ---------------- debug console (console.log from tests) ----------------
  Lab.on('console', ({ kind, args }) => {
    const box = document.getElementById('p-debug'); if (!box) return;
    if (box.querySelector('.muted')) box.innerHTML = '';
    const d = document.createElement('div'); d.className = 'tl ' + (kind === 'error' ? 'err' : kind === 'warn' ? 'warn' : '');
    d.textContent = args.map(a => typeof a === 'string' ? a : (() => { try { return JSON.stringify(a); } catch (e) { return String(a); } })()).join(' ');
    box.appendChild(d); box.scrollTop = box.scrollHeight;
    const c = document.getElementById('pc-debug'); if (c) c.textContent = box.childElementCount;
  });
  Lab.on('run-start', () => { const b = document.getElementById('p-debug'); if (b) b.innerHTML = '<p class="muted pad">console.log output from your tests appears here.</p>'; const c = document.getElementById('pc-debug'); if (c) c.textContent = ''; });
})();
