/* ============================================================
   WORKSPACE — files, TypeScript compile, module loader, test runs.
   Emits: 'files-changed', 'run-start', 'test-done', 'run-end', 'log'
   ============================================================ */
(function () {
  const R = window.PWRuntime, PA = window.PA;
  const WS = { files: {}, results: {}, collected: {} };
  Lab.ws = WS;

  // ---------- files ----------
  WS.load = () => {
    const saved = Lab.store.get('files', null);
    const starter = Object.keys(Lab.content.starter);
    if (!saved || !Object.keys(saved).length) { WS.files = { ...Lab.content.starter }; Lab.store.set('starterSeen', starter); return; }
    WS.files = saved;
    // new content packs add their starter files to existing workspaces once (deleted files stay deleted)
    const seen = new Set(Lab.store.get('starterSeen', Object.keys(saved)));
    const added = starter.filter(p => !seen.has(p) && !(p in WS.files));
    added.forEach(p => { WS.files[p] = Lab.content.starter[p]; });
    Lab.store.set('starterSeen', [...new Set([...seen, ...starter])]);
    if (added.length) { Lab.store.set('files', WS.files); setTimeout(() => Lab.toast(`${added.length} new practice files added to your workspace`), 1500); }
  };
  /** extension points: extra importable modules and file runners (e.g. .feature) */
  WS.moduleFactories = {}; WS.runners = [];
  WS.addModule = (name, factory) => { WS.moduleFactories[name] = factory; };
  WS.addRunner = r => { WS.runners.push(r); };
  WS.runnerFor = p => WS.runners.find(r => r.match(p));
  const persist = Lab.debounce(() => Lab.store.set('files', WS.files), 300);
  WS.list = () => Object.keys(WS.files).sort((a, b) => { const da = a.split('/').length, db = b.split('/').length; return a.localeCompare(b); });
  WS.read = p => WS.files[p];
  WS.exists = p => p in WS.files;
  WS.write = (p, text, quiet) => { WS.files[p] = text == null ? '' : String(text); persist(); if (!quiet) Lab.emit('files-changed', { path: p }); };
  WS.remove = p => { delete WS.files[p]; persist(); Lab.emit('files-changed', { path: p, removed: true }); };
  WS.rename = (a, b) => { if (!(a in WS.files) || b in WS.files) return false; WS.files[b] = WS.files[a]; delete WS.files[a]; persist(); Lab.emit('files-changed', { path: b, from: a }); return true; };
  WS.reset = () => { WS.files = { ...Lab.content.starter }; Lab.store.set('files', WS.files); Lab.emit('files-changed', { reset: true }); };
  WS.isTest = p => /\.(spec|test)\.[jt]s$/.test(p) || !!WS.runnerFor(p);
  WS.testFiles = () => WS.list().filter(WS.isTest);

  // ---------- path helpers ----------
  const norm = p => { const out = []; for (const s of p.split('/')) { if (!s || s === '.') continue; if (s === '..') out.pop(); else out.push(s); } return out.join('/'); };
  const dirname = p => p.split('/').slice(0, -1).join('/');
  WS.resolve = (from, spec) => {
    const base = norm((dirname(from) ? dirname(from) + '/' : '') + spec);
    for (const c of [base, base + '.ts', base + '.js', base + '.json', base + '/index.ts', base + '/index.js']) if (c in WS.files) return c;
    return null;
  };

  // ---------- compile TS → JS (Monaco's TypeScript worker) ----------
  WS.compile = async path => {
    if (path.endsWith('.json')) return `module.exports = ${WS.files[path]};`;
    const m = Lab.monaco; if (!m) throw new Error('The editor is still loading — try again in a moment.');
    const uri = m.Uri.parse('file:///' + path);
    let model = m.editor.getModel(uri);
    if (!model) model = m.editor.createModel(WS.files[path], 'typescript', uri);
    else if (model.getValue() !== WS.files[path]) model.setValue(WS.files[path]);
    const getWorker = await m.languages.typescript.getTypeScriptWorker();
    const w = await getWorker(uri);
    const out = await w.getEmitOutput(uri.toString());
    const js = out.outputFiles.find(f => f.name.endsWith('.js'));
    if (!js) throw new Error('Could not compile ' + path);
    return js.text;
  };
  WS.syntaxErrors = async path => {
    const m = Lab.monaco; if (!m || !/\.[jt]s$/.test(path)) return [];
    const uri = m.Uri.parse('file:///' + path);
    const w = await (await m.languages.typescript.getTypeScriptWorker())(uri);
    const d = await w.getSyntacticDiagnostics(uri.toString());
    const model = m.editor.getModel(uri);
    return d.map(x => { const pos = model ? model.getPositionAt(x.start) : { lineNumber: 0 }; return `${path}:${pos.lineNumber} — ${typeof x.messageText === 'string' ? x.messageText : x.messageText.messageText}`; });
  };

  // ---------- execute compiled JS ----------
  let evalOK = null, sid = 0;
  function makeFn(code, name) {
    if (evalOK !== false) {
      try { const f = new Function('require', 'module', 'exports', 'process', 'Buffer', '__filename', 'console', code + '\n//# sourceURL=' + name); evalOK = true; return f; }
      catch (e) { if (e instanceof SyntaxError) throw e; evalOK = false; }
    }
    // CSP fallback: inline <script> (no eval)
    const k = 'm' + (++sid); window.__pwm = window.__pwm || {};
    let err = null; const onErr = ev => { err = ev.error || new SyntaxError(ev.message); ev.preventDefault(); };
    window.addEventListener('error', onErr);
    const s = document.createElement('script');
    s.textContent = `window.__pwm['${k}']=function(require,module,exports,process,Buffer,__filename,console){\n${code}\n};`;
    document.head.appendChild(s); s.remove(); window.removeEventListener('error', onErr);
    if (err || !window.__pwm[k]) throw err || new Error('Could not load ' + name);
    const f = window.__pwm[k]; delete window.__pwm[k]; return f;
  }
  WS.evalExpr = (argNames, body) => makeFn(`module.exports = (function(${argNames.join(',')}){ return (${body}); });`, 'expr')(null, (function () { const m = { exports: {} }; return m; })(), {}, {}, null, '');

  const CONSOLE = ['log', 'info', 'warn', 'error', 'debug', 'table'].reduce((o, k) => { o[k] = (...args) => { Lab.emit('console', { kind: k, args: k === 'table' ? [args[0]] : args }); try { console[k](...args); } catch (e) {} }; return o; }, {});
  const env = { CI: '', BASE_URL: 'https://practice.qa', USERNAME: 'standard_user', PASSWORD: 'secret_sauce' };
  WS.env = () => Object.assign({}, env, Lab.store.get('env', {}));
  function shims(proc) {
    return {
      fs: { readFileSync: p => { const k = norm(String(p).replace(/^\.\//, '')); if (!(k in WS.files)) { const e = new Error(`ENOENT: no such file or directory, open '${p}'`); e.code = 'ENOENT'; throw e; } return WS.files[k]; }, existsSync: p => norm(String(p)) in WS.files, writeFileSync: (p, d) => WS.write(norm(String(p)), String(d)), mkdirSync: () => {} },
      path: { join: (...p) => norm(p.join('/')), resolve: (...p) => { let parts = [], abs = false; for (let i = p.length - 1; i >= 0 && !abs; i--) { const seg = String(p[i]); if (!seg) continue; parts.unshift(seg); if (seg[0] === '/') abs = true; } const out = []; for (const seg of parts.join('/').split('/')) { if (!seg || seg === '.') continue; if (seg === '..') out.pop(); else out.push(seg); } return '/' + out.join('/'); }, basename: p => String(p).split('/').pop(), dirname, extname: p => (/\.[^./]+$/.exec(p) || [''])[0], sep: '/' },
      dotenv: { config: () => { const t = WS.files['.env']; if (t) t.split('\n').forEach(l => { const m = /^\s*([\w.]+)\s*=\s*(.*)\s*$/.exec(l); if (m) proc.env[m[1]] = m[2].replace(/^['"]|['"]$/g, ''); }); return { parsed: proc.env }; } },
      os: { platform: () => 'sandbox', EOL: '\n' },
    };
  }

  /** Loads a module graph starting at `entry`, sharing one @playwright/test instance. */
  WS.loader = () => {
    const pw = R.pwModule();
    const cache = {}, ctx = {}, extra = {};
    const extMod = name => { if (!(name in extra)) extra[name] = WS.moduleFactories[name](ctx); return extra[name]; };
    const proc = { env: WS.env(), platform: 'sandbox', cwd: () => '/' };
    const sh = shims(proc);
    async function load(path) {
      if (cache[path]) return cache[path].exports;
      const code = await WS.compile(path);
      const deps = [...code.matchAll(/require\(\s*["']([^"']+)["']\s*\)/g)].map(m => m[1]).filter(s => s.startsWith('.'));
      for (const d of deps) { const r = WS.resolve(path, d); if (r) await load(r); }
      const mod = { exports: {} }; cache[path] = mod;
      const fn = makeFn(code, path);
      const req = spec => {
        if (spec === '@playwright/test' || spec === 'playwright/test' || spec === '@playwright/test/reporter') return pw;
        if (spec === 'playwright') return pw;
        const bare = spec.replace(/^node:/, '');
        if (sh[bare]) return sh[bare];
        if (WS.moduleFactories[spec]) return extMod(spec);
        if (spec.startsWith('.')) { const r = WS.resolve(path, spec); if (!r) throw new Error(`Cannot find module '${spec}' from '${path}'`); if (!cache[r]) throw new Error(`Module '${r}' failed to load`); return cache[r].exports; }
        throw new Error(`Cannot find module '${spec}' — only @playwright/test, fs, path, dotenv and workspace files are available in the sandbox.`);
      };
      fn(req, mod, mod.exports, proc, R.Buffer, path, CONSOLE);
      return mod.exports;
    }
    return { load, pw, ctx, require: name => extMod(name) };
  };
  async function loadEntry(ldr, path) { const r = WS.runnerFor(path); if (r) await r.load(path, ldr); else await ldr.load(path); }

  // ---------- config ----------
  WS.applyConfig = async () => {
    const R0 = { baseURL: 'https://practice.qa', testIdAttribute: 'data-testid', timeout: 30000, actionTimeout: 5000, expectTimeout: 5000 };
    Object.assign(R.cfg, R0);
    const path = ['playwright.config.ts', 'playwright.config.js'].find(p => p in WS.files);
    if (!path) return R.cfg;
    try {
      const { load } = WS.loader();
      const mod = await load(path);
      const c = mod.default || mod;
      const use = Object.assign({}, c.use || {}, ((c.projects || [])[0] || {}).use || {});
      if (use.baseURL) R.cfg.baseURL = use.baseURL;
      if (use.testIdAttribute) R.cfg.testIdAttribute = use.testIdAttribute;
      if (use.actionTimeout) R.cfg.actionTimeout = use.actionTimeout;
      if (c.timeout) R.cfg.timeout = Math.min(c.timeout, 120000);
      if (c.expect && c.expect.timeout) R.cfg.expectTimeout = c.expect.timeout;
    } catch (e) { Lab.emit('log', { kind: 'warn', msg: `playwright.config.ts could not be loaded: ${e.message} — using defaults.` }); }
    return R.cfg;
  };

  // ---------- collect (list tests without running) ----------
  WS.collect = async path => {
    R.reset();
    await loadEntry(WS.loader(), path);
    const tests = R.collect().map(t => ({ title: t.title, full: R.fullTitle(t), tags: t.tags, skip: !!t.skip }));
    WS.collected[path] = tests;
    return tests;
  };

  // ---------- run ----------
  WS.running = false;
  /** opts: { path, title?: full title string, grep?: RegExp|string, quiet? } → results[] */
  WS.run = async (paths, opts = {}) => {
    if (WS.running) { Lab.toast('A run is already in progress'); return null; }
    paths = [].concat(paths);
    WS.running = true; R.abort = false;
    R.slowMo = Lab.store.get('settings', Lab.site.defaults).slowMo ?? Lab.site.defaults.slowMo;
    R.setLogger((kind, msg) => Lab.emit('log', { kind, msg }));
    const all = [];
    const t0 = performance.now();
    Lab.emit('run-start', { paths, opts });
    try {
      await WS.applyConfig();
      for (const path of paths) {
        if (R.abort) break;
        const errs = await WS.syntaxErrors(path);
        if (errs.length) { Lab.emit('log', { kind: 'err', msg: `✗ ${path} has syntax errors:\n  ${errs.join('\n  ')}` }); all.push({ path, title: path, status: 'failed', error: new Error(errs[0]), steps: [], ms: 0, file: path }); continue; }
        R.reset();
        try { await loadEntry(WS.loader(), path); }
        catch (e) { Lab.emit('log', { kind: 'err', msg: `✗ Error loading ${path}\n  ${e.message}` }); all.push({ path, title: path, status: 'failed', error: e, steps: [], ms: 0, file: path }); continue; }
        let tests = R.collect();
        WS.collected[path] = tests.map(t => ({ title: t.title, full: R.fullTitle(t), tags: t.tags, skip: !!t.skip }));
        if (opts.title) tests = tests.filter(t => R.fullTitle(t).join(' › ') === opts.title);
        if (opts.grep) { const g = opts.grep instanceof RegExp ? opts.grep : new RegExp(String(opts.grep).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); tests = tests.filter(t => g.test(R.fullTitle(t).join(' ') + ' ' + t.tags.join(' '))); }
        if (!tests.length) { Lab.emit('log', { kind: 'warn', msg: `${path}: no tests found${opts.grep ? ' matching ' + opts.grep : ''}` }); continue; }
        Lab.emit('file-start', { path, count: tests.length });
        const res = await R.runAll(tests, rec => { rec.file = path; WS.results[path + '::' + rec.title] = rec; Lab.emit('test-done', rec); });
        all.push(...res.map(r => (r.file = path, r)));
      }
    } catch (e) { Lab.emit('log', { kind: 'err', msg: e.stack || e.message }); }
    finally { WS.running = false; }
    const summary = { results: all, ms: Math.round(performance.now() - t0), passed: all.filter(r => r.status === 'passed').length, failed: all.filter(r => r.status === 'failed').length, skipped: all.filter(r => r.status === 'skipped').length };
    Lab.emit('run-end', summary);
    return summary;
  };
  WS.stop = () => { R.abort = true; };
})();
