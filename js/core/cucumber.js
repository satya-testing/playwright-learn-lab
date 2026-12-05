/* ============================================================
   CUCUMBER — runs .feature files in the sandbox.
   Provides the '@cucumber/cucumber' module (Given/When/Then,
   Before/After, World, DataTable…) and a runner that turns each
   Scenario into a Playwright test, so the Testing view, Run,
   Test steps and tags all work the same as for spec files.
   ============================================================ */
(function () {
  const WS = Lab.ws, R = window.PWRuntime;

  // ---------- Gherkin parser ----------
  const KW = /^(Given|When|Then|And|But|\*)\s+(.*)$/;
  function parse(text, path) {
    const lines = text.split('\n');
    const feat = { name: '', tags: [], background: [], scenarios: [] };
    let tags = [], cur = null, inDoc = false, doc = [], lastStep = null, examples = null, mode = null;
    const tagsOf = l => l.split(/\s+/).filter(t => t.startsWith('@'));
    lines.forEach((raw, i) => {
      const line = raw.trim(), ln = i + 1;
      if (inDoc) { if (line.startsWith('"""') || line.startsWith('```')) { inDoc = false; lastStep.doc = doc.join('\n'); } else doc.push(raw.replace(/^\s{0,6}/, '')); return; }
      if (!line || line.startsWith('#')) return;
      if (line.startsWith('@')) { tags.push(...tagsOf(line)); return; }
      let m;
      if ((m = /^Feature:\s*(.*)$/.exec(line))) { feat.name = m[1]; feat.tags = tags; tags = []; mode = 'feature'; return; }
      if (/^Rule:/.test(line)) { tags = []; return; }
      if (/^Background:/.test(line)) { cur = { steps: feat.background }; mode = 'bg'; return; }
      if ((m = /^(Scenario Outline|Scenario Template):\s*(.*)$/.exec(line))) { cur = { name: m[2], tags, steps: [], outline: true, examples: [], line: ln }; feat.scenarios.push(cur); tags = []; mode = 'sc'; return; }
      if ((m = /^(Scenario|Example):\s*(.*)$/.exec(line))) { cur = { name: m[2], tags, steps: [], line: ln }; feat.scenarios.push(cur); tags = []; mode = 'sc'; return; }
      if ((m = /^(Examples|Scenarios):\s*(.*)$/.exec(line))) { if (!cur || !cur.outline) throw new Error(`${path}:${ln} — Examples: without a Scenario Outline`); examples = { name: m[2], tags, rows: [] }; cur.examples.push(examples); tags = []; mode = 'ex'; return; }
      if (line.startsWith('"""') || line.startsWith('```')) { if (!lastStep) throw new Error(`${path}:${ln} — doc string without a step`); inDoc = true; doc = []; return; }
      if (line.startsWith('|')) {
        const cells = line.replace(/^\||\|$/g, '').split('|').map(c => c.trim());
        if (mode === 'ex' && examples) examples.rows.push(cells);
        else if (lastStep) (lastStep.table = lastStep.table || []).push(cells);
        return;
      }
      if ((m = KW.exec(line))) {
        if (!cur) throw new Error(`${path}:${ln} — step outside a Scenario or Background: "${line}"`);
        lastStep = { keyword: m[1], text: m[2], line: ln }; cur.steps.push(lastStep); mode = cur === null ? mode : (mode === 'ex' ? 'sc' : mode); return;
      }
      if (mode === 'feature' || mode === 'sc' || mode === 'bg') return; // free description text
      throw new Error(`${path}:${ln} — could not understand: "${line}"`);
    });
    return feat;
  }

  // ---------- cucumber expressions ----------
  const PARAM = { string: { re: `(?:"([^"]*)"|'([^']*)')`, groups: 2, to: (a, b) => a !== undefined ? a : b }, int: { re: '(-?\\d+)', groups: 1, to: v => parseInt(v, 10) }, float: { re: '(-?\\d*\\.?\\d+)', groups: 1, to: v => parseFloat(v) }, word: { re: '([^\\s]+)', groups: 1, to: v => v }, '': { re: '(.*)', groups: 1, to: v => v } };
  function compile(expr) {
    if (expr instanceof RegExp) return { re: expr, conv: null };
    const conv = [];
    let src = '';
    const parts = String(expr).split(/(\{\w*\})/);
    parts.forEach(p => {
      const m = /^\{(\w*)\}$/.exec(p);
      if (m) { const t = PARAM[m[1]]; if (!t) throw new Error(`Unknown parameter type {${m[1]}} in "${expr}"`); src += t.re; conv.push(t); return; }
      let s = p.replace(/[.*+?^${}[\]\\|]/g, '\\$&');
      s = s.replace(/\\?\(([^)]*)\\?\)/g, (_, x) => `(?:${x})?`); // optional text (s)
      s = s.replace(/(\S+)\/(\S+)/g, '(?:$1|$2)'); // alternative text a/b
      src += s;
    });
    return { re: new RegExp('^' + src + '$'), conv };
  }
  function args(def, m) {
    const g = m.slice(1);
    if (!def.conv) return g;
    const out = []; let k = 0;
    def.conv.forEach(t => { const vals = g.slice(k, k + t.groups); k += t.groups; out.push(t.to(...vals)); });
    return out;
  }
  class DataTable {
    constructor(rows) { this._rows = rows; }
    raw() { return this._rows.map(r => r.slice()); }
    rows() { return this._rows.slice(1).map(r => r.slice()); }
    hashes() { const [h, ...rest] = this._rows; return rest.map(r => Object.fromEntries(h.map((k, i) => [k, r[i]]))); }
    rowsHash() { return Object.fromEntries(this._rows.map(r => [r[0], r[1]])); }
    transpose() { return new DataTable(this._rows[0].map((_, i) => this._rows.map(r => r[i]))); }
  }
  class World { constructor(opts = {}) { this.parameters = opts.parameters || {}; this.attach = opts.attach || (() => {}); this.log = opts.log || (() => {}); } }

  function tagMatch(expr, tags) {
    if (!expr) return true;
    const e = expr.replace(/@[\w-]+/g, t => tags.includes(t) ? 'true' : 'false').replace(/\band\b/g, '&&').replace(/\bor\b/g, '||').replace(/\bnot\b/g, '!');
    if (!/^[\s()!&|truefals]*$/.test(e)) return true;
    try { return Function('return (' + e + ')')(); } catch (er) { return tags.some(t => expr.includes(t)); }
  }

  // ---------- the '@cucumber/cucumber' module (one registry per run) ----------
  WS.addModule('@cucumber/cucumber', ctx => {
    const reg = ctx.cucumber = { steps: [], before: [], after: [], beforeAll: [], afterAll: [], beforeStep: [], afterStep: [], World, timeout: 30000 };
    const def = keyword => (expr, opts, fn) => { if (typeof opts === 'function') { fn = opts; opts = {}; } const c = compile(expr); reg.steps.push({ keyword, expr, fn, ...c, where: ctx.current }); };
    const hook = list => (a, b) => { let o = {}, fn = a; if (typeof a === 'string') o = { tags: a }, fn = b; else if (typeof a === 'object') o = a, fn = b; reg[list].push({ fn, tags: o.tags, name: o.name }); };
    return {
      Given: def('Given'), When: def('When'), Then: def('Then'), defineStep: def('Step'),
      Before: hook('before'), After: hook('after'), BeforeAll: hook('beforeAll'), AfterAll: hook('afterAll'), BeforeStep: hook('beforeStep'), AfterStep: hook('afterStep'),
      setDefaultTimeout: ms => { reg.timeout = ms; }, setWorldConstructor: C => { reg.World = C; },
      World, DataTable, Status: { PASSED: 'PASSED', FAILED: 'FAILED', SKIPPED: 'SKIPPED', PENDING: 'PENDING', UNDEFINED: 'UNDEFINED' },
      defineParameterType: () => {},
    };
  });

  const snippet = (kw, text) => {
    let i = 0; const params = [];
    const expr = text.replace(/"[^"]*"/g, () => { params.push('text' + (i ? i : '')); i++; return '{string}'; }).replace(/\b\d+\b/g, () => { params.push('n' + (i ? i : '')); i++; return '{int}'; });
    const k = kw === 'And' || kw === 'But' || kw === '*' ? 'Given' : kw;
    return `${k}('${expr.replace(/'/g, "\\'")}', async function (${params.join(', ')}) {\n  // Write code here\n});`;
  };

  // ---------- runner: .feature → Playwright tests ----------
  const isStepFile = p => /\.(ts|js)$/.test(p) && !/\.(spec|test)\.[jt]s$/.test(p) && (/(^|\/)(steps?|step[-_]?definitions|support|hooks)\//i.test(p) || /\.steps?\.[jt]s$/.test(p));
  WS.addRunner({
    name: 'cucumber',
    match: p => p.endsWith('.feature'),
    async load(path, ldr) {
      for (const f of WS.list().filter(isStepFile)) await ldr.load(f);
      const reg = ldr.ctx.cucumber || (ldr.require('@cucumber/cucumber'), ldr.ctx.cucumber);
      const feat = parse(WS.read(path), path);
      const { test } = ldr.pw;
      let allDone = false;
      test.describe(`Feature: ${feat.name || path}`, { tag: feat.tags }, () => {
        if (reg.beforeAll.length) test.beforeAll(async () => { for (const h of reg.beforeAll) await h.fn(); });
        if (reg.afterAll.length) test.afterAll(async () => { for (const h of reg.afterAll) await h.fn(); });
        const scenarios = [];
        feat.scenarios.forEach(sc => {
          if (!sc.outline) { scenarios.push({ name: sc.name, tags: [...feat.tags, ...sc.tags], steps: sc.steps }); return; }
          sc.examples.forEach(ex => {
            const [head, ...rows] = ex.rows;
            rows.forEach((row, ri) => {
              const sub = s => s.replace(/<([^>]+)>/g, (m0, k) => { const i = head.indexOf(k); return i >= 0 ? row[i] : m0; });
              scenarios.push({ name: `${sub(sc.name)}${sc.name.includes('<') ? '' : ` (example ${ri + 1})`}`, tags: [...feat.tags, ...sc.tags, ...ex.tags], steps: sc.steps.map(s => ({ ...s, text: sub(s.text), table: s.table && s.table.map(r => r.map(sub)), doc: s.doc && sub(s.doc) })) });
            });
          });
        });
        scenarios.forEach(sc => {
          test(`Scenario: ${sc.name}`, { tag: sc.tags }, async ({ page, context, request }, info) => {
            const W = reg.World;
            const world = new W({ parameters: {}, attach: (d, t) => info.attach('attachment', { body: d, contentType: t }), log: m => Lab.emit('console', { kind: 'log', args: [m] }) });
            Object.assign(world, { page, context, request });
            const tags = sc.tags;
            for (const h of reg.before) if (tagMatch(h.tags, tags)) await test.step(`Before${h.name ? ' · ' + h.name : ' hook'}`, () => h.fn.call(world, { pickle: { name: sc.name, tags: tags.map(name => ({ name })) } }));
            let failed = null, kwPrev = 'Given';
            try {
              for (const st of [...feat.background, ...sc.steps]) {
                const kw = st.keyword === 'And' || st.keyword === 'But' || st.keyword === '*' ? kwPrev : st.keyword; kwPrev = kw;
                const title = `${st.keyword} ${st.text}`;
                if (failed) { await test.step(`${title} (skipped)`, async () => {}); continue; }
                const hits = reg.steps.map(d => ({ d, m: d.re.exec(st.text) })).filter(x => x.m);
                if (!hits.length) throw new Error(`Undefined step: ${title}   (line ${st.line})\n\nImplement it in a steps file, for example:\n\n${snippet(st.keyword, st.text)}`);
                if (hits.length > 1) throw new Error(`Ambiguous step: ${title}\nIt matches ${hits.length} definitions:\n${hits.map(h => '  - ' + String(h.d.expr)).join('\n')}`);
                const { d, m } = hits[0];
                const a = args(d, m);
                if (st.table) a.push(new DataTable(st.table));
                if (st.doc !== undefined) a.push(st.doc);
                if (d.fn.length > a.length) throw new Error(`Step "${title}" has ${a.length} argument(s) but its definition expects ${d.fn.length}. Check the {string}/{int} placeholders.`);
                try {
                  await test.step(title, async () => {
                    for (const h of reg.beforeStep) if (tagMatch(h.tags, tags)) await h.fn.call(world, { pickleStep: { text: st.text } });
                    await d.fn.apply(world, a);
                    for (const h of reg.afterStep) if (tagMatch(h.tags, tags)) await h.fn.call(world, { pickleStep: { text: st.text } });
                  });
                } catch (e) { failed = e; }
              }
            } catch (e) { failed = failed || e; }
            for (const h of reg.after.slice().reverse()) if (tagMatch(h.tags, tags)) { try { await test.step(`After${h.name ? ' · ' + h.name : ' hook'}`, () => h.fn.call(world, { pickle: { name: sc.name, tags: tags.map(name => ({ name })) }, result: { status: failed ? 'FAILED' : 'PASSED' } })); } catch (e) { failed = failed || e; } }
            if (failed) throw failed;
          });
        });
      });
    },
  });

  // ---------- Gherkin highlighting ----------
  Lab.on('monaco-init', m => {
    m.languages.register({ id: 'gherkin', extensions: ['.feature'] });
    m.languages.setMonarchTokensProvider('gherkin', { tokenizer: { root: [
      [/^\s*#.*$/, 'comment'], [/^\s*@[\w-]+/, 'tag'], [/@[\w-]+/, 'tag'],
      [/^\s*(Feature|Background|Scenario Outline|Scenario Template|Scenario|Example|Examples|Scenarios|Rule):/, 'keyword'],
      [/^\s*(Given|When|Then|And|But|\*)\b/, 'type'], [/"[^"]*"/, 'string'], [/'[^']*'/, 'string'], [/<[^>]+>/, 'variable'], [/\|/, 'delimiter'], [/\b\d+(\.\d+)?\b/, 'number'],
    ] } });
    m.languages.setLanguageConfiguration('gherkin', { comments: { lineComment: '#' }, autoClosingPairs: [{ open: '"', close: '"' }, { open: '<', close: '>' }] });
    // step suggestions: offer the step texts you already defined
    m.languages.registerCompletionItemProvider('gherkin', { triggerCharacters: [' '], provideCompletionItems: async (model, pos) => {
      const line = model.getLineContent(pos.lineNumber);
      if (!/^\s*(Given|When|Then|And|But)\s/.test(line)) return { suggestions: [] };
      const texts = new Set();
      WS.list().filter(isStepFile).forEach(f => { for (const mm of WS.read(f).matchAll(/\b(?:Given|When|Then)\(\s*(['"`])(.+?)\1/g)) texts.add(mm[2]); });
      const word = model.getWordUntilPosition(pos);
      const kwEnd = line.match(/^\s*(Given|When|Then|And|But)\s/)[0].length;
      return { suggestions: [...texts].map(t => ({ label: t, kind: m.languages.CompletionItemKind.Snippet, insertText: t.replace(/\{string\}/g, '"text"').replace(/\{int\}/g, '1').replace(/\{float\}/g, '1.5').replace(/\{word\}/g, 'word'), range: { startLineNumber: pos.lineNumber, endLineNumber: pos.lineNumber, startColumn: kwEnd + 1, endColumn: model.getLineMaxColumn(pos.lineNumber) }, detail: 'step definition' })) };
    } });
  });

  Lab.cucumber = { parse, compile };
})();
