/* Testing view — test explorer with tags, grep, run single tests, dry run. */
(function () {
  const esc = Lab.esc, WS = Lab.ws;
  const icon = '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/><path d="M7.5 14h9"/>';
  const status = {};
  Lab.on('test-done', r => { status[r.file + '::' + r.title] = r.status; Lab.ide.refreshView('testing'); });
  Lab.on('run-end', () => Lab.ide.refreshView('testing'));

  async function render(el, { actions }) {
    actions.innerHTML = `<button class="ib" data-cmd="run.all" title="Run all" aria-label="Run all">▶</button><button class="ib" data-refresh title="Refresh" aria-label="Refresh test list">⟳</button>`;
    const grep = Lab.store.get('grep', '');
    el.innerHTML = `<input class="sb-input" id="tgrep" placeholder="Filter (e.g. @smoke, checkout)" value="${esc(grep)}" aria-label="Filter tests">
<div class="run-mode"><span>Run on</span><button class="seg ${Lab.store.get('dry', false) ? '' : 'on'}" data-mode="run">Sandbox browser</button><button class="seg ${Lab.store.get('dry', false) ? 'on' : ''}" data-mode="dry">Dry run</button></div>
<div id="tlist"><p class="muted pad">Collecting tests…</p></div>
<div class="sb-note">Sandbox runs execute every step against the practice app. Dry run only lists the steps — handy for reading a test.</div>`;
    const list = el.querySelector('#tlist');
    const files = WS.testFiles();
    let h = '';
    for (const p of files) {
      let tests = WS.collected[p];
      if (!tests && Lab.monaco) tests = await WS.collect(p).catch(e => [{ title: '⚠ ' + e.message.split('\n')[0], full: [], tags: [], err: true }]);
      tests = tests || [];
      const g = grep.trim().toLowerCase();
      const shown = tests.filter(t => !g || (t.full.join(' ') + ' ' + t.tags.join(' ')).toLowerCase().includes(g));
      if (g && !shown.length) continue;
      const fs = shown.map(t => status[p + '::' + t.full.join(' › ')]);
      const fst = fs.includes('failed') ? 'failed' : fs.length && fs.every(s => s === 'passed') ? 'passed' : '';
      h += `<div class="tf"><div class="tf-h"><span class="st ${fst}">${fst === 'passed' ? '✓' : fst === 'failed' ? '✗' : '○'}</span><button class="link tf-n" data-open="file:${esc(p)}">${esc(p.replace(/^tests\//, ''))}</button><span class="cnt">${shown.length}</span><button class="ib sm" data-runfile="${esc(p)}" title="Run file" aria-label="Run ${esc(p)}">▶</button></div>`;
      h += shown.map(t => { const k = t.full.join(' › '), s = status[p + '::' + k]; return `<div class="tt"><span class="st ${s || ''}">${s === 'passed' ? '✓' : s === 'failed' ? '✗' : s === 'skipped' ? '⊘' : '○'}</span><span class="tt-n" title="${esc(k)}">${esc(t.full.slice(-1)[0] || t.title)}${t.tags.map(x => ` <em class="tag">${esc(x)}</em>`).join('')}</span>${t.err ? '' : `<button class="ib sm" data-runtest="${esc(p)}" data-title="${esc(k)}" title="Run this test" aria-label="Run ${esc(t.title)}">▶</button>`}</div>`; }).join('');
      h += '</div>';
    }
    list.innerHTML = h || `<p class="muted pad">${Lab.monaco ? 'No tests match.' : 'Tests appear once the editor has loaded.'}</p>`;
    el.querySelector('#tgrep').oninput = Lab.debounce(e => { Lab.store.set('grep', e.target.value); Lab.ide.refreshView('testing'); }, 300);
    el.onclick = e => {
      const rf = e.target.closest('[data-runfile]'); if (rf) { go(rf.dataset.runfile); return; }
      const rt = e.target.closest('[data-runtest]'); if (rt) { go(rt.dataset.runtest, { title: rt.dataset.title }); return; }
      const m = e.target.closest('[data-mode]'); if (m) { Lab.store.set('dry', m.dataset.mode === 'dry'); Lab.ide.refreshView('testing'); }
    };
    actions.onclick = e => { if (e.target.closest('[data-refresh]')) { Object.keys(WS.collected).forEach(k => delete WS.collected[k]); Lab.ide.refreshView('testing'); } };
  }
  function go(p, opts = {}) { if (Lab.store.get('dry', false)) return dryRun(p, opts); const g = Lab.store.get('grep', '').trim(); WS.run(p, g && !opts.title ? { grep: g } : opts); }

  /** Dry run: lists each await step of the test(s) without executing them. */
  function dryRun(path, opts = {}) {
    const T = Lab.term, src = WS.read(path).split('\n');
    Lab.ide.showPanel('terminal');
    T.print(`\nDry run — ${path}`, 'head');
    let cur = null, n = 0, count = 0;
    src.forEach((line, i) => {
      const m = /\btest(?:\.only|\.skip|\.fixme)?\(\s*(['"`])(.+?)\1/.exec(line);
      if (m) { cur = m[2]; n = 0; if (!opts.title || opts.title.endsWith(cur)) { count++; T.print(`  ◇ ${cur}`, 'info'); } return; }
      if (!cur || (opts.title && !opts.title.endsWith(cur))) return;
      const s = line.trim();
      let step = null;
      if (/page\.goto\(/.test(s)) step = '↗ Open ' + (/goto\((['"`])(.*?)\1/.exec(s) || [, , ''])[2];
      else if (/^await expect/.test(s) || /^expect\(/.test(s)) step = '✓ Expect ' + s.replace(/^await\s+/, '').replace(/^expect(\.soft)?\(/, '').replace(/\);?$/, '').replace(/\)\.(not\.)?(to\w+)\(/, ' $1$2 (');
      else if (/^await /.test(s)) step = '● ' + s.replace(/^await\s+/, '').replace(/;$/, '');
      if (step) { n++; T.print(`      ${n}. ${step}   — line ${i + 1}`, 'muted'); }
    });
    T.print(`  ${count} test(s) · steps listed, nothing executed. Switch “Run on” to Sandbox browser for a real run.`, 'ok');
  }
  Lab.registerCommand('run.dry', { title: 'Dry run the current file (list steps only)', run: () => { const t = Lab.ide.active(); if (t && t.kind === 'file' && WS.isTest(t.id)) dryRun(t.id); } });
  Lab.registerView({ id: 'testing', title: 'Testing', icon, order: 30, render, badge: true });
})();
