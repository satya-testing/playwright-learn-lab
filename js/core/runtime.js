/* Sandbox Playwright runtime: runs real @playwright/test style code against the practice apps. */
(function () {
  const PA = window.PA;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const norm = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const q = v => typeof v === 'string' ? `'${v}'` : v instanceof RegExp ? String(v) : JSON.stringify(v);

  class TimeoutError extends Error { constructor(m) { super(m); this.name = 'TimeoutError'; } }
  class PWError extends Error { constructor(m) { super(m); this.name = 'Error'; } }

  // ================= run context =================
  const R = {
    cfg: { baseURL: PA.ORIGIN, testIdAttribute: 'data-testid', timeout: 30000, actionTimeout: 5000, expectTimeout: 5000 },
    slowMo: 0, cur: null, routes: [], listeners: {}, initScripts: [], abort: false,
  };
  window.PWRuntime = R;

  // ---------- steps ----------
  function stepStart(title, kind) {
    const t = R.cur; if (!t) return null;
    const s = { title, kind: kind || 'pw', start: performance.now(), children: [] };
    (t.stack.length ? t.stack[t.stack.length - 1].children : t.steps).push(s);
    return s;
  }
  function stepEnd(s, err) { if (s) { s.ms = Math.round(performance.now() - s.start); if (err) s.error = err.message.split('\n')[0]; } }
  async function step(title, kind, fn) {
    if (R.abort) throw new PWError('Test run stopped');
    const s = stepStart(title, kind);
    try { const v = await fn(); stepEnd(s); if (R.slowMo && kind !== 'hook') await sleep(R.slowMo); return v; }
    catch (e) { stepEnd(s, e); throw e; }
  }

  // ================= DOM engine =================
  const win = el => el.ownerDocument.defaultView || window;
  function visible(el) {
    if (!el || !el.isConnected) return false;
    if (el.nodeType !== 1) return false;
    const st = win(el).getComputedStyle(el);
    if (st.visibility === 'hidden' || st.visibility === 'collapse') return false;
    if (el.tagName === 'OPTION') return !!el.closest('select') && visible(el.closest('select'));
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 || el.getClientRects().length > 0 && st.display !== 'contents' && (r.width > 0 || r.height > 0);
  }
  function hiddenTree(el, root) { for (let e = el; e && e !== root; e = e.parentElement || (e.getRootNode && e.getRootNode().host)) { if (e.hidden || e.getAttribute('aria-hidden') === 'true') return true; const st = win(e).getComputedStyle(e); if (st.display === 'none') return true; } return false; }
  const INPUT_ROLE = { button: 'button', submit: 'button', reset: 'button', image: 'button', checkbox: 'checkbox', radio: 'radio', range: 'slider', number: 'spinbutton', search: 'searchbox', email: 'textbox', tel: 'textbox', text: 'textbox', url: 'textbox', password: 'textbox', '': 'textbox' };
  function role(el) {
    const r = el.getAttribute('role'); if (r) return r.split(' ')[0];
    const t = el.tagName.toLowerCase();
    switch (t) {
      case 'a': case 'area': return el.hasAttribute('href') ? 'link' : null;
      case 'button': return 'button';
      case 'input': { const ty = (el.getAttribute('type') || '').toLowerCase(); if (ty === 'hidden' || ty === 'file' || ty === 'color' || ty === 'date') return null; return INPUT_ROLE[ty] || 'textbox'; }
      case 'textarea': return 'textbox';
      case 'select': return el.multiple || el.size > 1 ? 'listbox' : 'combobox';
      case 'option': return 'option';
      case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6': return 'heading';
      case 'img': return el.getAttribute('alt') === '' ? 'presentation' : 'img';
      case 'svg': return null;
      case 'ul': case 'ol': case 'menu': return 'list';
      case 'li': return 'listitem';
      case 'table': return 'table';
      case 'thead': case 'tbody': case 'tfoot': return 'rowgroup';
      case 'tr': return 'row';
      case 'td': return 'cell';
      case 'th': return el.getAttribute('scope') === 'row' ? 'rowheader' : 'columnheader';
      case 'nav': return 'navigation';
      case 'main': return 'main';
      case 'header': return el.closest('article,aside,main,nav,section') ? null : 'banner';
      case 'footer': return el.closest('article,aside,main,nav,section') ? null : 'contentinfo';
      case 'aside': return 'complementary';
      case 'form': return 'form';
      case 'dialog': return 'dialog';
      case 'p': return 'paragraph';
      case 'hr': return 'separator';
      case 'fieldset': return 'group';
      case 'progress': return 'progressbar';
      case 'section': return el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby') ? 'region' : null;
      case 'article': return 'article';
      case 'iframe': return 'iframe';
      case 'strong': case 'b': return 'strong';
      case 'em': case 'i': return 'emphasis';
      case 'code': return 'code';
      case 'figure': return 'figure';
    }
    return null;
  }
  const NAME_FROM_CONTENT = new Set(['button', 'link', 'heading', 'cell', 'columnheader', 'rowheader', 'row', 'option', 'tab', 'menuitem', 'menuitemcheckbox', 'menuitemradio', 'switch', 'tooltip', 'treeitem', 'checkbox', 'radio', 'gridcell', 'strong', 'emphasis', 'code', 'paragraph']);
  function textOf(node, root) {
    let out = '';
    for (const n of node.childNodes) {
      if (n.nodeType === 3) out += n.nodeValue;
      else if (n.nodeType === 1) {
        if (hiddenTree(n, node)) continue;
        if (n.tagName === 'IMG' || n.getAttribute('role') === 'img') out += ' ' + (n.getAttribute('alt') || n.getAttribute('aria-label') || '') + ' ';
        else if (n.tagName === 'INPUT' && /^(submit|button|reset)$/i.test(n.type)) out += ' ' + n.value + ' ';
        else if (/^(SCRIPT|STYLE|TEMPLATE)$/.test(n.tagName)) continue;
        else { const d = win(n).getComputedStyle(n).display; const blk = d && d !== 'inline'; out += (blk ? ' ' : '') + textOf(n, root) + (blk ? ' ' : ''); }
      }
    }
    return out;
  }
  function labelsFor(el) {
    const out = [];
    const doc = el.ownerDocument;
    if (el.id) doc.querySelectorAll(`label[for="${CSS.escape(el.id)}"]`).forEach(l => out.push(l));
    const wrap = el.closest('label'); if (wrap && !out.includes(wrap)) out.push(wrap);
    return out;
  }
  function labelText(l, ctrl) {
    const c = l.cloneNode(true);
    c.querySelectorAll('input,select,textarea').forEach(x => x.remove());
    return norm(c.textContent);
  }
  function accName(el) {
    const lb = el.getAttribute('aria-labelledby');
    if (lb) { const t = lb.split(/\s+/).map(id => el.ownerDocument.getElementById(id)).filter(Boolean).map(x => norm(textOf(x))).join(' '); if (t) return norm(t); }
    const al = el.getAttribute('aria-label'); if (al && al.trim()) return norm(al);
    const t = el.tagName;
    if (t === 'INPUT' || t === 'SELECT' || t === 'TEXTAREA') {
      if (t === 'INPUT' && /^(submit|button|reset)$/i.test(el.type)) return norm(el.value || (el.type === 'submit' ? 'Submit' : el.type === 'reset' ? 'Reset' : ''));
      const ls = labelsFor(el); if (ls.length) return norm(ls.map(l => labelText(l, el)).join(' '));
      if (el.title) return norm(el.title);
      if (el.placeholder) return norm(el.placeholder);
      return '';
    }
    if (t === 'IMG') return norm(el.getAttribute('alt') || el.title || '');
    if (t === 'FIELDSET') { const lg = el.querySelector(':scope>legend'); if (lg) return norm(lg.textContent); }
    if (t === 'TABLE') { const c = el.querySelector('caption'); if (c) return norm(c.textContent); }
    if (t === 'IFRAME') return norm(el.title || '');
    const r = role(el);
    if (r && NAME_FROM_CONTENT.has(r) || ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(t.toLowerCase())) { const x = norm(textOf(el)); if (x) return x; }
    return norm(el.title || '');
  }
  function matchText(actual, expected, exact) {
    actual = norm(actual);
    if (expected instanceof RegExp) { expected.lastIndex = 0; return expected.test(actual); }
    const e = norm(expected);
    return exact ? actual === e : actual.toLowerCase().includes(e.toLowerCase());
  }
  function all(root) { // includes elements inside open shadow roots (Playwright pierces them too)
    const out = [];
    const walk = r => { r.querySelectorAll('*').forEach(e => { out.push(e); if (e.shadowRoot) walk(e.shadowRoot); }); };
    if (root) { if (root.shadowRoot) walk(root.shadowRoot); walk(root); }
    return out;
  }
  function deepQSA(root, sel) {
    const out = [...root.querySelectorAll(sel)];
    const hosts = [...root.querySelectorAll('*')]; if (root.shadowRoot) hosts.unshift(root);
    for (const h of hosts) if (h.shadowRoot) out.push(...deepQSA(h.shadowRoot, sel));
    return out;
  }
  function hasShadow(root) { return !!root.shadowRoot || [...root.querySelectorAll('*')].some(e => e.shadowRoot); }
  function byRole(root, r, o = {}) {
    return all(root).filter(el => {
      const rr = role(el);
      if (rr !== r && !(r === 'textbox' && rr === 'searchbox' && false)) return false;
      if (!o.includeHidden && (hiddenTree(el, root) || !visible(el) && el.tagName !== 'OPTION')) return false;
      if (o.name !== undefined && !matchText(accName(el), o.name, o.exact)) return false;
      if (o.level !== undefined && +el.tagName.slice(1) !== o.level && +el.getAttribute('aria-level') !== o.level) return false;
      if (o.checked !== undefined && isChecked(el, true) !== o.checked) return false;
      if (o.disabled !== undefined && isDisabled(el) !== o.disabled) return false;
      if (o.expanded !== undefined && (el.getAttribute('aria-expanded') === 'true') !== o.expanded) return false;
      if (o.pressed !== undefined && (el.getAttribute('aria-pressed') === 'true') !== o.pressed) return false;
      if (o.selected !== undefined && ((el.getAttribute('aria-selected') === 'true') || el.selected === true) !== o.selected) return false;
      return true;
    });
  }
  function smallest(list) { return list.filter(el => !list.some(o => o !== el && el.contains(o))); }
  function byText(root, text, exact) {
    const out = all(root).filter(el => !/^(SCRIPT|STYLE|TITLE|HEAD|HTML|BODY)$/.test(el.tagName) && matchText(el.tagName === 'INPUT' && /^(submit|button)$/i.test(el.type) ? el.value : el.textContent, text, exact));
    return smallest(out);
  }
  function byLabel(root, text, exact) {
    const res = new Set();
    all(root).forEach(el => {
      const al = el.getAttribute('aria-label'); if (al && matchText(al, text, exact)) res.add(el);
      if (el.tagName === 'LABEL' && matchText(labelText(el), text, exact)) {
        const f = el.getAttribute('for'); const rn = el.getRootNode(); const c = f ? (rn.getElementById ? rn : rn.querySelector ? { getElementById: i => rn.querySelector('#' + CSS.escape(i)) } : el.ownerDocument).getElementById(f) : el.querySelector('input,select,textarea');
        if (c) res.add(c);
      }
      const lb = el.getAttribute('aria-labelledby'); if (lb && matchText(accName(el), text, exact)) res.add(el);
    });
    return all(root).filter(e => res.has(e));
  }
  const byAttr = (root, attr, text, exact) => all(root).filter(el => el.hasAttribute(attr) && matchText(el.getAttribute(attr), text, exact));
  function byTestId(root, id) { const a = R.cfg.testIdAttribute; return all(root).filter(el => el.hasAttribute(a) && (id instanceof RegExp ? id.test(el.getAttribute(a)) : el.getAttribute(a) === id)); }

  function css(root, selector) {
    selector = selector.trim();
    if (/^xpath=|^\/\/|^\.\.|^\(\/\//.test(selector)) return xpath(root, selector.replace(/^xpath=/, ''));
    if (/^text=/.test(selector)) { const t = selector.slice(5).trim(); const m = /^(["'])(.*)\1$/.exec(t); return byText(root, m ? m[2] : t, !!m); }
    if (/^id=/.test(selector)) return css(root, '#' + CSS.escape(selector.slice(3)));
    if (/^data-testid=/.test(selector)) return byTestId(root, selector.split('=')[1]);
    selector = selector.replace(/^css=/, '');
    const parts = selector.split(/\s*>>\s*/);
    if (parts.length > 1) { let scopes = [root]; for (const p of parts) { if (/^nth=/.test(p)) { const n = +p.slice(4); scopes = [scopes.at(n)].filter(Boolean); continue; } scopes = uniq(scopes.flatMap(s => css(s, p))); } return scopes; }
    const filters = [];
    let base = selector.replace(/:(has-text|text-is|text|text-matches)\((["'])(.*?)\2(?:,\s*(["'])(\w*)\4)?\)/g, (_, k, __, v, ___, flags) => { filters.push([k, v, flags]); return ''; })
      .replace(/:visible\b/g, () => { filters.push(['visible']); return ''; });
    base = base.trim();
    if (!base || /[\s>+~]$/.test(base)) base += '*';
    let list;
    try {
      list = [...root.querySelectorAll(base)];
      if (hasShadow(root)) {   // pierce open shadow roots; descendant parts may cross the boundary
        const toks = base.split(/\s+(?![^\[(]*[\])])/).filter(Boolean);
        if (toks.length > 1 && !/[>+~,]/.test(base.replace(/\[[^\]]*\]|\([^)]*\)/g, ''))) {
          let sc = [root]; for (const t of toks) sc = uniq(sc.flatMap(x => deepQSA(x, t))); list = sc;
        } else list = uniq(deepQSA(root, base));
      }
    } catch (e) { throw new PWError(`Unexpected token in selector "${selector}"\n  ${e.message.split('\n')[0]}`); }
    for (const [k, v, fl] of filters) {
      if (k === 'visible') list = list.filter(visible);
      else if (k === 'has-text') list = list.filter(el => matchText(textOf(el), v, false));
      else if (k === 'text-is') list = smallest(list.filter(el => norm(textOf(el)) === norm(v)));
      else if (k === 'text') list = smallest(list.filter(el => matchText(textOf(el), v, false)));
      else if (k === 'text-matches') list = list.filter(el => new RegExp(v, fl || '').test(norm(textOf(el))));
    }
    return list;
  }
  function xpath(root, expr) {
    if (expr.startsWith('//')) expr = '.' + expr;
    else if (expr.startsWith('(//')) expr = '(.' + expr.slice(1);
    const doc = root.ownerDocument || root;
    let r;
    try { r = doc.evaluate(expr, root, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null); } catch (e) { throw new PWError(`Invalid XPath "${expr}": ${e.message}`); }
    const out = []; for (let i = 0; i < r.snapshotLength; i++) { const n = r.snapshotItem(i); if (n.nodeType === 1) out.push(n); }
    return out;
  }
  function uniq(list) { const s = new Set(), out = []; for (const e of list) if (!s.has(e)) { s.add(e); out.push(e); } out.sort((a, b) => a === b ? 0 : a.compareDocumentPosition(b) & 2 ? 1 : -1); return out; }

  function isDisabled(el) { if (el.getAttribute('aria-disabled') === 'true') return true; if ('disabled' in el && el.disabled) return true; const fs = el.closest('fieldset[disabled]'); return !!fs; }
  function isChecked(el, soft) {
    if (el.tagName === 'INPUT' && /checkbox|radio/.test(el.type)) return el.checked;
    const a = el.getAttribute('aria-checked'); if (a === 'true' || a === 'mixed') return true; if (a === 'false') return false;
    if (soft) return undefined;
    throw new PWError('Not a checkbox or radio button');
  }
  function editable(el) { return (el.tagName === 'INPUT' && !/^(checkbox|radio|submit|button|reset|file|image)$/i.test(el.type) || el.tagName === 'TEXTAREA' || el.isContentEditable) && !isDisabled(el) && !el.readOnly; }

  // ================= Locator =================
  let rootGetter = () => PA.root && PA.root.querySelector('.pa-page');
  class Locator {
    constructor(page, steps, desc, rootFn) { this._page = page; this._steps = steps; this._desc = desc; this._root = rootFn || rootGetter; }
    toString() { return this._desc; }
    _chain(stepFn, d) { return new Locator(this._page, [...this._steps, stepFn], this._desc ? this._desc + '.' + d : d, this._root); }
    _resolve() {
      const root = this._root(); if (!root) return [];
      let scopes = [root];
      for (const s of this._steps) scopes = s(scopes);
      return scopes;
    }
    // --- query builders
    locator(sel, o) {
      let l;
      if (sel instanceof Locator) { const inner = sel; l = this._chain(sc => uniq(sc.flatMap(s => inner._steps.reduce((acc, st) => st(acc), [s]))), `locator(${inner._desc})`); }
      else l = this._chain(sc => uniq(sc.flatMap(s => css(s, sel))), `locator(${q(sel)})`);
      return o ? l.filter(o) : l;
    }
    getByRole(r, o = {}) { const os = Object.keys(o).length ? `, ${JSON.stringify(o).replace(/"(\w+)":/g, '$1: ').replace(/"/g, "'").replace(/,(?=\w)/g, ', ').replace(/^\{/, '{ ').replace(/\}$/, ' }')}` : ''; return this._chain(sc => uniq(sc.flatMap(s => byRole(s, r, o))), `getByRole('${r}'${o.name instanceof RegExp ? `, { name: ${o.name} }` : os})`); }
    getByText(t, o = {}) { return this._chain(sc => uniq(sc.flatMap(s => byText(s, t, o.exact))), `getByText(${q(t)})`); }
    getByLabel(t, o = {}) { return this._chain(sc => uniq(sc.flatMap(s => byLabel(s, t, o.exact))), `getByLabel(${q(t)})`); }
    getByPlaceholder(t, o = {}) { return this._chain(sc => uniq(sc.flatMap(s => byAttr(s, 'placeholder', t, o.exact))), `getByPlaceholder(${q(t)})`); }
    getByAltText(t, o = {}) { return this._chain(sc => uniq(sc.flatMap(s => byAttr(s, 'alt', t, o.exact).concat(byAttr(s, 'aria-label', t, o.exact).filter(e => e.getAttribute('role') === 'img')))), `getByAltText(${q(t)})`); }
    getByTitle(t, o = {}) { return this._chain(sc => uniq(sc.flatMap(s => byAttr(s, 'title', t, o.exact))), `getByTitle(${q(t)})`); }
    getByTestId(id) { return this._chain(sc => uniq(sc.flatMap(s => byTestId(s, id))), `getByTestId(${q(id)})`); }
    frameLocator(sel) { return new FrameLocator(this._page, this.locator(sel)); }
    contentFrame() { return new FrameLocator(this._page, this); }
    filter(o = {}) {
      return this._chain(sc => sc.filter(el => {
        if (o.hasText !== undefined && !matchText(textOf(el), o.hasText, false)) return false;
        if (o.hasNotText !== undefined && matchText(textOf(el), o.hasNotText, false)) return false;
        if (o.has && !o.has._steps.reduce((a, st) => st(a), [el]).length) return false;
        if (o.hasNot && o.hasNot._steps.reduce((a, st) => st(a), [el]).length) return false;
        if (o.visible !== undefined && visible(el) !== o.visible) return false;
        return true;
      }), `filter(${o.hasText !== undefined ? `{ hasText: ${q(o.hasText)} }` : o.hasNotText !== undefined ? `{ hasNotText: ${q(o.hasNotText)} }` : o.has ? `{ has: ${o.has._desc} }` : o.visible !== undefined ? `{ visible: ${o.visible} }` : '{…}'})`);
    }
    first() { return this._chain(sc => sc.slice(0, 1), 'first()'); }
    last() { return this._chain(sc => sc.slice(-1), 'last()'); }
    nth(i) { return this._chain(sc => [sc.at(i)].filter(Boolean), `nth(${i})`); }
    and(l) { return this._chain(sc => { const o = new Set(l._resolve()); return sc.filter(e => o.has(e)); }, `and(${l._desc})`); }
    or(l) { const me = this; return new Locator(this._page, [() => uniq([...me._resolve(), ...l._resolve()])], `${this._desc}.or(${l._desc})`, this._root); }
    get page() { return this._page; }

    // --- waiting
    async _one(action, o = {}, checks = []) {
      const timeout = o.timeout ?? R.cfg.actionTimeout;
      const end = Date.now() + (timeout || 1e9);
      let last = 'waiting for ' + this._desc;
      const log = [last];
      for (;;) {
        if (R.abort) throw new PWError('Test run stopped');
        const els = this._resolve();
        if (els.length > 1 && !o._any) throw new PWError(`${action}: Error: strict mode violation: ${this._desc} resolved to ${els.length} elements:\n${els.slice(0, 5).map((e, i) => `    ${i + 1}) ${preview(e)}`).join('\n')}\n\nTip: make the locator unique, or use .first(), .nth(i) or .filter().`);
        const el = els[0];
        if (el) {
          let bad = null;
          for (const c of checks) {
            if (c === 'visible' && !visible(el)) bad = 'element is not visible';
            else if (c === 'enabled' && isDisabled(el)) bad = 'element is not enabled';
            else if (c === 'editable' && !editable(el)) bad = isDisabled(el) ? 'element is not enabled' : 'element is not editable';
            if (bad) break;
          }
          if (!bad || o.force) return el;
          if (last !== bad) { log.push(`  - ${preview(el)}\n  - ${bad} — retrying`); last = bad; }
        }
        if (Date.now() > end) throw new TimeoutError(`${action}: Timeout ${timeout}ms exceeded.\nCall log:\n  - ${log.join('\n  ')}`);
        await sleep(50);
      }
    }
    async waitFor(o = {}) {
      const state = o.state || 'visible', timeout = o.timeout ?? R.cfg.actionTimeout, end = Date.now() + timeout;
      return step(`${this._desc}.waitFor(${state})`, 'pw', async () => {
        for (;;) {
          const els = this._resolve(); const el = els[0];
          const ok = state === 'attached' ? !!el : state === 'detached' ? !el : state === 'visible' ? el && visible(el) : !el || !visible(el);
          if (ok) return;
          if (Date.now() > end) throw new TimeoutError(`locator.waitFor: Timeout ${timeout}ms exceeded.\nCall log:\n  - waiting for ${this._desc} to be ${state}`);
          await sleep(50);
        }
      });
    }
    // --- actions
    async click(o = {}) { return step(`click ${this._desc}`, 'action', async () => { const el = await this._one('locator.click', o, ['visible', 'enabled']); await fire(el, 'click', o); }); }
    async dblclick(o = {}) { return step(`dblclick ${this._desc}`, 'action', async () => { const el = await this._one('locator.dblclick', o, ['visible', 'enabled']); await fire(el, 'click', o); await fire(el, 'click', o); el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); }); }
    async tap(o) { return this.click(o); }
    async hover(o = {}) { return step(`hover ${this._desc}`, 'action', async () => { const el = await this._one('locator.hover', o, ['visible']); flash(el); for (const t of ['pointerover', 'mouseover', 'pointerenter', 'mouseenter', 'mousemove']) el.dispatchEvent(new MouseEvent(t, { bubbles: !/enter/.test(t) })); }); }
    async focus(o = {}) { const el = await this._one('locator.focus', o); el.focus(); }
    async blur(o = {}) { const el = await this._one('locator.blur', o); el.blur(); }
    async fill(value, o = {}) {
      return step(`fill ${this._desc} ${q(value)}`, 'action', async () => {
        if (typeof value !== 'string') throw new PWError(`locator.fill: value: expected string, got ${typeof value}`);
        const el = await this._one('locator.fill', o, ['visible', 'editable']);
        if (el.tagName === 'INPUT' && el.type === 'number' && value !== '' && isNaN(+value)) throw new PWError('locator.fill: Error: Cannot type text into input[type=number]');
        flash(el); el.focus(); setVal(el, value);
        el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
      });
    }
    async clear(o) { return this.fill('', o); }
    async pressSequentially(text, o = {}) {
      return step(`type ${this._desc} ${q(text)}`, 'action', async () => {
        const el = await this._one('locator.pressSequentially', o, ['visible']); el.focus(); flash(el);
        for (const ch of String(text)) { await key(el, ch); if (o.delay) await sleep(Math.min(o.delay, 200)); }
      });
    }
    async type(t, o) { return this.pressSequentially(t, o); }
    async press(k, o = {}) { return step(`press ${this._desc} ${q(k)}`, 'action', async () => { const el = await this._one('locator.press', o, ['visible']); el.focus(); flash(el); await key(el, k); }); }
    async check(o = {}) { return this.setChecked(true, o, 'check'); }
    async uncheck(o = {}) { return this.setChecked(false, o, 'uncheck'); }
    async setChecked(v, o = {}, name = 'setChecked') {
      return step(`${name} ${this._desc}`, 'action', async () => {
        const el = await this._one('locator.' + name, o, ['visible', 'enabled']);
        const cur = isChecked(el, true);
        if (cur === undefined) throw new PWError(`locator.${name}: Error: Not a checkbox or radio button\n  - ${preview(el)}`);
        if (cur === v) return;
        if (!v && el.type === 'radio') throw new PWError(`locator.${name}: Cannot uncheck radio button`);
        const target = el.tagName === 'INPUT' && !visible(el) && el.labels && el.labels[0] ? el.labels[0] : el;
        await fire(target, 'click', o);
        if (isChecked(el, true) !== v) throw new PWError(`locator.${name}: Clicking the checkbox did not change its state`);
      });
    }
    async selectOption(values, o = {}) {
      return step(`selectOption ${this._desc} ${q(Array.isArray(values) ? values : values && values.label ? values.label : values)}`, 'action', async () => {
        const el = await this._one('locator.selectOption', o, ['visible', 'enabled']);
        if (el.tagName !== 'SELECT') throw new PWError('locator.selectOption: Error: Element is not a <select> element\n  - ' + preview(el));
        const want = (Array.isArray(values) ? values : [values]).map(v => typeof v === 'string' ? { any: v } : v);
        const opts = [...el.options]; const pick = [];
        for (const w of want) {
          const f = opts.find((op, i) => w.any !== undefined ? (op.value === w.any || norm(op.label || op.textContent) === w.any) : w.value !== undefined ? op.value === w.value : w.label !== undefined ? norm(op.label || op.textContent) === w.label : w.index === i);
          if (!f) throw new TimeoutError(`locator.selectOption: Timeout ${R.cfg.actionTimeout}ms exceeded.\nCall log:\n  - did not find some options: ${JSON.stringify(w.any ?? w)}\n  - available: ${opts.map(x => x.value + ' (' + norm(x.textContent) + ')').join(', ')}`);
          pick.push(f);
        }
        if (pick.length > 1 && !el.multiple) throw new PWError('locator.selectOption: Error: Element is not a multi-select');
        flash(el); opts.forEach(op => op.selected = pick.includes(op));
        el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
        return pick.map(p => p.value);
      });
    }
    async setInputFiles(files, o = {}) {
      return step(`setInputFiles ${this._desc}`, 'action', async () => {
        const el = await this._one('locator.setInputFiles', o);
        if (el.tagName !== 'INPUT' || el.type !== 'file') throw new PWError('locator.setInputFiles: Error: Node is not an HTMLInputElement of type file');
        const list = (Array.isArray(files) ? files : [files]).map(f => typeof f === 'string' ? new File(['sample file: ' + f], f.split(/[\\/]/).pop()) : new File([f.buffer && f.buffer.bytes ? f.buffer.bytes : String(f.buffer || '')], f.name, { type: f.mimeType }));
        if (list.length > 1 && !el.multiple) throw new PWError('locator.setInputFiles: Error: Non-multiple file input can only accept single file');
        const dt = new DataTransfer(); list.forEach(f => dt.items.add(f)); el.files = dt.files;
        el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
      });
    }
    async dragTo(target, o = {}) {
      return step(`dragTo ${this._desc} → ${target._desc}`, 'action', async () => {
        const a = await this._one('locator.dragTo', o, ['visible']), b = await target._one('locator.dragTo', o, ['visible']);
        flash(a); const dt = new DataTransfer();
        const ev = (el, t) => el.dispatchEvent(new DragEvent(t, { bubbles: true, cancelable: true, dataTransfer: dt }));
        ev(a, 'dragstart'); ev(b, 'dragenter'); ev(b, 'dragover'); ev(b, 'drop'); ev(a, 'dragend');
        a.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); b.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
      });
    }
    async scrollIntoViewIfNeeded(o) { const el = await this._one('locator.scrollIntoViewIfNeeded', o); el.scrollIntoView({ block: 'nearest' }); }
    async dispatchEvent(type, init = {}) { const el = await this._one('locator.dispatchEvent', {}); el.dispatchEvent(new Event(type, { bubbles: true, ...init })); }
    async highlight() { const el = await this._one('locator.highlight', {}); flash(el, 1500); }
    async selectText(o) { const el = await this._one('locator.selectText', o); if (el.select) el.select(); }
    async screenshot(o = {}) { return step(`screenshot ${this._desc}`, 'pw', async () => { await this._one('locator.screenshot', o, ['visible']); log('info', `📸 screenshot of ${this._desc}${o.path ? ' → ' + o.path : ''} (screenshots are simulated in the sandbox)`); return new Uint8Array(); }); }
    // --- reads
    async count() { return this._resolve().length; }
    async all() { return this._resolve().map((_, i) => this.nth(i)); }
    async textContent(o) { const el = await this._one('locator.textContent', o); return el.textContent; }
    async innerText(o) { const el = await this._one('locator.innerText', o); return el.innerText; }
    async innerHTML(o) { const el = await this._one('locator.innerHTML', o); return el.innerHTML; }
    async inputValue(o) { const el = await this._one('locator.inputValue', o); if (!('value' in el) || el.tagName === 'BUTTON') throw new PWError('locator.inputValue: Error: Node is not an <input>, <textarea> or <select> element'); return el.value; }
    async getAttribute(n, o) { const el = await this._one('locator.getAttribute', o); return el.getAttribute(n); }
    async allTextContents() { return this._resolve().map(e => e.textContent); }
    async allInnerTexts() { return this._resolve().map(e => e.innerText); }
    async isVisible() { const e = this._resolve(); if (e.length > 1) throw new PWError(`locator.isVisible: Error: strict mode violation: ${this._desc} resolved to ${e.length} elements`); return !!e[0] && visible(e[0]); }
    async isHidden() { return !(await this.isVisible()); }
    async isEnabled(o) { const el = await this._one('locator.isEnabled', o); return !isDisabled(el); }
    async isDisabled(o) { const el = await this._one('locator.isDisabled', o); return isDisabled(el); }
    async isEditable(o) { const el = await this._one('locator.isEditable', o); return editable(el); }
    async isChecked(o) { const el = await this._one('locator.isChecked', o); return isChecked(el); }
    async boundingBox() { const el = this._resolve()[0]; if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }
    async evaluate(fn, arg) { const el = await this._one('locator.evaluate', {}); return fn(el, arg); }
    async evaluateAll(fn, arg) { return fn(this._resolve(), arg); }
    async ariaSnapshot() { const el = await this._one('locator.ariaSnapshot', {}); return ariaSnap(el, 0).join('\n'); }
    async elementHandle() { throw new PWError('elementHandle() is a legacy API — the sandbox supports Locators only. Use a Locator instead.'); }
  }
  class FrameLocator {
    constructor(page, iframeLoc) { this._page = page; this._ifr = iframeLoc; }
    _rootFn() { const l = this._ifr; return () => { const f = l._resolve()[0]; const d = f && f.contentDocument; return d && d.readyState !== 'loading' && d.body && d.body.childElementCount ? d.body : null; }; }
    _base(d) { return new Locator(this._page, [], '', this._rootFn()); }
    locator(s, o) { const l = this._base().locator(s, o); l._desc = `${this._ifr._desc}.contentFrame().${l._desc}`; return l; }
    owner() { return this._ifr; }
    frameLocator(s) { return new FrameLocator(this._page, this.locator(s)); }
    first() { return new FrameLocator(this._page, this._ifr.first()); }
    nth(i) { return new FrameLocator(this._page, this._ifr.nth(i)); }
  }
  ['getByRole', 'getByText', 'getByLabel', 'getByPlaceholder', 'getByAltText', 'getByTitle', 'getByTestId'].forEach(m => {
    FrameLocator.prototype[m] = function (...a) { const l = this._base()[m](...a); l._desc = `${this._ifr._desc}.contentFrame().${l._desc}`; return l; };
  });

  function ariaSnap(el, d) {
    const out = []; const r = role(el); const pad = '  '.repeat(d);
    if (r && !['paragraph', 'strong', 'emphasis', 'code', 'figure'].includes(r) || (r === 'paragraph')) {
      const n = accName(el); const lvl = r === 'heading' ? ` [level=${el.tagName.slice(1)}]` : '';
      const kids = [...el.children].filter(c => !hiddenTree(c, el));
      const leaf = !kids.some(c => role(c)) ;
      const txt = leaf && !n ? norm(el.textContent) : '';
      out.push(`${pad}- ${r}${n ? ` "${n}"` : ''}${lvl}${txt ? ': ' + txt : ''}${leaf ? '' : ':'}`);
      if (!leaf) kids.forEach(c => out.push(...ariaSnap(c, d + 1)));
    } else [...el.children].filter(c => !hiddenTree(c, el)).forEach(c => out.push(...ariaSnap(c, d)));
    return out;
  }
  function preview(el) {
    const a = [...el.attributes].slice(0, 3).map(x => ` ${x.name}="${x.value.slice(0, 30)}"`).join('');
    const t = norm(el.textContent).slice(0, 30);
    return `<${el.tagName.toLowerCase()}${a}>${t}${t.length >= 30 ? '…' : ''}</${el.tagName.toLowerCase()}>`;
  }
  function setVal(el, v) {
    if (el.isContentEditable) { el.textContent = v; return; }
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const d = Object.getOwnPropertyDescriptor(proto, 'value'); d.set.call(el, v);
  }
  function flash(el, ms = 450) {
    const o = el.style.outline, of = el.style.outlineOffset;
    el.style.outline = '2px solid #f97316'; el.style.outlineOffset = '2px';
    try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
    setTimeout(() => { el.style.outline = o; el.style.outlineOffset = of; }, Math.max(ms, R.slowMo));
  }
  async function fire(el, type, o = {}) {
    flash(el);
    const init = { bubbles: true, cancelable: true, button: o.button === 'right' ? 2 : o.button === 'middle' ? 1 : 0, ctrlKey: (o.modifiers || []).includes('Control'), shiftKey: (o.modifiers || []).includes('Shift'), altKey: (o.modifiers || []).includes('Alt'), metaKey: (o.modifiers || []).includes('Meta') };
    if (o.trial) return;
    for (const t of ['pointerdown', 'mousedown']) el.dispatchEvent(new MouseEvent(t, init));
    if (el.focus) el.focus();
    for (const t of ['pointerup', 'mouseup']) el.dispatchEvent(new MouseEvent(t, init));
    if (o.button === 'right') { el.dispatchEvent(new MouseEvent('contextmenu', init)); return; }
    if (init.shiftKey || init.ctrlKey || init.altKey || init.metaKey) el.dispatchEvent(new MouseEvent('click', init)); else el.click();
    await sleep(0);
  }
  const KEYS = { Enter: 'Enter', Tab: 'Tab', Escape: 'Escape', Backspace: 'Backspace', Delete: 'Delete', ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', Space: ' ', Home: 'Home', End: 'End', PageUp: 'PageUp', PageDown: 'PageDown' };
  async function key(el, combo) {
    const parts = combo.split('+'); const k = parts.pop(); const mods = new Set(parts.map(p => p === 'ControlOrMeta' ? 'Control' : p));
    const keyName = KEYS[k] || (k.length === 1 ? k : k);
    const init = { key: keyName, bubbles: true, cancelable: true, ctrlKey: mods.has('Control'), shiftKey: mods.has('Shift'), altKey: mods.has('Alt'), metaKey: mods.has('Meta') };
    const t = el.ownerDocument.activeElement && el.contains(el.ownerDocument.activeElement) ? el.ownerDocument.activeElement : el;
    const ok = t.dispatchEvent(new KeyboardEvent('keydown', init));
    const val = 'value' in t && t.tagName !== 'SELECT' && t.tagName !== 'BUTTON';
    if (ok) {
      if ((mods.has('Control') || mods.has('Meta')) && k.toLowerCase() === 'a') { if (t.select) t.select(); }
      else if (keyName.length === 1 && !mods.has('Control') && !mods.has('Meta')) { if (val && editable(t)) { const s = t.selectionStart, e2 = t.selectionEnd; const v = t.value; if (s != null && e2 != null && (e2 > s)) setVal(t, v.slice(0, s) + keyName + v.slice(e2)); else setVal(t, v + keyName); t.dispatchEvent(new InputEvent('input', { bubbles: true, data: keyName })); } }
      else if (keyName === 'Backspace' && val && editable(t)) { const s = t.selectionStart, e2 = t.selectionEnd; setVal(t, s != null && e2 > s ? t.value.slice(0, s) + t.value.slice(e2) : t.value.slice(0, -1)); t.dispatchEvent(new InputEvent('input', { bubbles: true })); }
      else if (keyName === 'Enter') { if (t.tagName === 'INPUT' && t.form) { const btn = t.form.querySelector('[type=submit]'); if (btn) btn.click(); else t.form.requestSubmit(); } else if (t.tagName === 'BUTTON' || t.tagName === 'A') t.click(); }
      else if (keyName === ' ' && (t.tagName === 'BUTTON' || (t.tagName === 'INPUT' && /checkbox|radio/.test(t.type)))) t.click();
      else if (keyName === 'Tab') { const f = [...el.ownerDocument.querySelectorAll('input,button,select,textarea,a[href],[tabindex]')].filter(x => visible(x) && !isDisabled(x) && x.tabIndex >= 0); const i = f.indexOf(t); const n = f[(i + (init.shiftKey ? -1 : 1) + f.length) % f.length]; if (n) n.focus(); }
    }
    t.dispatchEvent(new KeyboardEvent('keyup', init));
    await sleep(0);
  }

  // ================= network =================
  function urlMatch(pattern, url) {
    if (!pattern) return true;
    if (typeof pattern === 'function') return pattern(new URL(url));
    if (pattern instanceof RegExp) { pattern.lastIndex = 0; return pattern.test(url); }
    if (!/[*?{]/.test(pattern)) { const p = new URL(pattern, R.cfg.baseURL).href; return url === p || url.replace(/\/$/, '') === p.replace(/\/$/, ''); }
    let re = '';
    for (let i = 0; i < pattern.length; i++) {
      const c = pattern[i];
      if (c === '*' && pattern[i + 1] === '*') { re += '.*'; i++; if (pattern[i + 1] === '/') i++; }
      else if (c === '*') re += '[^/]*';
      else if (c === '?') re += '.';
      else if (c === '{') { const e = pattern.indexOf('}', i); re += '(' + pattern.slice(i + 1, e).split(',').map(x => x.replace(/[.+^$()|[\]\\]/g, '\\$&')).join('|') + ')'; i = e; }
      else re += c.replace(/[.+^$()|[\]\\/]/g, '\\$&');
    }
    return new RegExp('^' + re + '$').test(url);
  }
  class Request {
    constructor(url, method, body, headers, rt) { this._u = url; this._m = method; this._b = body; this._h = headers || {}; this._rt = rt || 'fetch'; }
    url() { return this._u; } method() { return this._m; } postData() { return this._b == null ? null : typeof this._b === 'string' ? this._b : JSON.stringify(this._b); }
    postDataJSON() { try { return typeof this._b === 'string' ? JSON.parse(this._b) : this._b; } catch (e) { return null; } }
    headers() { return this._h; } resourceType() { return this._rt; }
  }
  class Response {
    constructor(req, status, body, headers) { this._req = req; this._s = status; this._b = body; this._h = headers || { 'content-type': typeof body === 'string' ? 'text/plain' : 'application/json' }; }
    url() { return this._req.url(); } status() { return this._s; } ok() { return this._s >= 200 && this._s < 300; }
    statusText() { return { 200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict', 500: 'Internal Server Error', 503: 'Service Unavailable' }[this._s] || ''; }
    headers() { return this._h; } request() { return this._req; }
    async json() { if (typeof this._b === 'string') { try { return JSON.parse(this._b); } catch (e) { throw new PWError(`response.json: Unexpected token in JSON: ${this._b.slice(0, 40)}`); } } return this._b; }
    async text() { return typeof this._b === 'string' ? this._b : JSON.stringify(this._b); }
    async body() { return Buf.from(await this.text()); }
    async dispose() {}
  }
  function mockApi(method, url, data, headers) {
    const u = new URL(url);
    const ok = PA.apiHosts.includes(u.hostname) && (u.hostname !== 'practice.qa' || u.pathname.startsWith('/api'));
    if (!ok) throw new PWError(`apiRequestContext.${method.toLowerCase()}: getaddrinfo ENOTFOUND ${u.hostname}\n\nThe sandbox has no internet. It serves a mock API at https://api.practice.qa (also answers for jsonplaceholder.typicode.com and restful-booker.herokuapp.com paths): /users, /posts, /auth, /booking, /products.`);
    const r = PA.API.handle(method, url, data, headers || {});
    return r;
  }
  async function routeFetch(url, opts = {}) {
    const method = (opts.method || 'GET').toUpperCase();
    const req = new Request(url, method, opts.body || null, opts.headers, 'fetch');
    emit('request', req);
    for (const rt of [...R.routes].reverse()) {
      if (!urlMatch(rt.url, url)) continue;
      if (rt.times !== undefined && rt.times-- <= 0) continue;
      const out = await new Promise((resolve, reject) => {
        const route = {
          request: () => req,
          fulfill: async (o = {}) => { const body = o.json !== undefined ? o.json : o.body !== undefined ? o.body : ''; const resp = o.response; resolve({ status: o.status ?? (resp ? resp.status() : 200), body: o.json === undefined && resp && o.body === undefined ? await resp.json() : body }); },
          abort: async (code) => reject(new PWError('net::ERR_FAILED' + (code ? ' (' + code + ')' : ''))),
          continue: async (o = {}) => { const r = PA.API.handle(o.method || method, o.url || url, o.postData ? JSON.parse(o.postData) : opts.body ? JSON.parse(opts.body) : null, opts.headers || {}); resolve({ status: r.status, body: r.json }); },
          fallback: async () => resolve(null),
          fetch: async () => { const r = PA.API.handle(method, url, opts.body ? JSON.parse(opts.body) : null, opts.headers || {}); return new Response(req, r.status, r.json); },
        };
        Promise.resolve().then(() => rt.handler(route, req)).catch(reject);
      }).catch(e => { log('err', 'route handler: ' + e.message); emit('requestfailed', req); throw e; });
      if (out) { await sleep(30); const resp = new Response(req, out.status, out.body); emit('response', resp); return wrapResp(resp); }
    }
    await sleep(80);
    const r = PA.API.handle(method, url, opts.body ? JSON.parse(opts.body) : null, opts.headers || {});
    const resp = new Response(req, r.status, r.json); emit('response', resp);
    return wrapResp(resp);
  }
  const wrapResp = r => ({ status: r.status(), ok: r.ok(), json: () => r.json(), text: () => r.text() });

  // ================= events =================
  function emit(ev, arg) {
    const ls = R.listeners[ev] || [];
    R.listeners[ev] = ls.filter(l => !l.once);
    ls.forEach(l => { try { const p = l.fn(arg); if (p && p.catch) p.catch(e => log('err', `${ev} handler: ${e.message}`)); } catch (e) { log('err', `${ev} handler: ${e.message}`); } });
    return ls.length;
  }
  class Dialog {
    constructor(type, msg, def, resolve) { this._t = type; this._m = msg; this._d = def; this._r = resolve; this._done = false; }
    type() { return this._t; } message() { return this._m; } defaultValue() { return this._d; }
    async accept(text) { if (this._done) throw new PWError('Cannot accept dialog which is already handled!'); this._done = true; step(`dialog.accept(${text !== undefined ? q(text) : ''})`, 'pw', async () => {}); this._r({ accepted: true, value: text !== undefined ? text : this._d }); }
    async dismiss() { if (this._done) throw new PWError('Cannot dismiss dialog which is already handled!'); this._done = true; step('dialog.dismiss()', 'pw', async () => {}); this._r({ accepted: false, value: null }); }
    page() { return R.page; }
  }

  // ================= Page / Context / Request =================
  function resolveURL(u) {
    try { return new URL(u, R.cfg.baseURL || undefined).href; } catch (e) { throw new PWError(`page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL "${u}"${!R.cfg.baseURL ? ' — no baseURL is set' : ''}`); }
  }
  class Keyboard {
    async press(k) { return step(`keyboard.press ${q(k)}`, 'action', async () => { const el = document.activeElement && PA.root.contains(document.activeElement) ? document.activeElement : PA.root.querySelector('.pa-page'); await key(el, k); }); }
    async type(t, o = {}) { for (const c of String(t)) { await this.press(c); if (o.delay) await sleep(Math.min(o.delay, 200)); } }
    async insertText(t) { const el = document.activeElement; if (el && 'value' in el) { setVal(el, el.value + t); el.dispatchEvent(new Event('input', { bubbles: true })); } }
    async down() {} async up() {}
  }
  class Mouse { async click() { log('info', 'mouse.click(x, y) is simulated as a no-op — prefer locator.click()'); } async move() {} async down() {} async up() {} async wheel(dx, dy) { (PA.root.parentElement || PA.root).scrollBy(dx, dy); } async dblclick() {} }
  class Page {
    constructor(ctx) { this._rootFn = undefined; this._ctx = ctx; this.keyboard = new Keyboard(); this.mouse = new Mouse(); this._vp = { width: 1280, height: 720 }; }
    context() { return this._ctx; }
    url() { return PA.url; }
    _title() { return PA.title; }
    async title() { return this._title(); }
    async content() { return '<html><head><title>' + PA.title + '</title></head><body>' + rootGetter().outerHTML + '</body></html>'; }
    async goto(u, o = {}) {
      const full = resolveURL(u);
      return step(`Open ${u}`, 'nav', async () => {
        const url = new URL(full);
        if (url.hostname !== 'practice.qa') throw new PWError(`page.goto: net::ERR_NAME_NOT_RESOLVED at ${full}\n\nThe sandbox browser has no internet access. It only opens the built-in practice apps at https://practice.qa:\n  /shop  /widgets  /todo  /users\nTip: set baseURL in playwright.config.ts and use page.goto('/shop').`);
        for (const s of R.initScripts) { try { s.fn(s.arg); } catch (e) {} }
        const status = PA.navigate(full);
        await sleep(20);
        const req = new Request(full, 'GET', null, {}, 'document');
        return new Response(req, status, '');
      });
    }
    async reload() { return step('reload', 'nav', async () => { PA.reload(); await sleep(20); }); }
    async goBack() { return step('goBack', 'nav', async () => { PA.back(); await sleep(20); return null; }); }
    async goForward() { return step('goForward', 'nav', async () => { PA.forward(); await sleep(20); return null; }); }
    async waitForURL(u, o = {}) {
      const timeout = o.timeout ?? R.cfg.timeout, end = Date.now() + timeout;
      return step(`waitForURL ${q(u)}`, 'pw', async () => {
        for (;;) { if (urlMatch(u, PA.url)) return; if (Date.now() > end) throw new TimeoutError(`page.waitForURL: Timeout ${timeout}ms exceeded.\n  waiting for navigation to ${q(u)}\n  current url "${PA.url}"`); await sleep(50); }
      });
    }
    async waitForLoadState() { await sleep(10); }
    async waitForTimeout(ms) { return step(`waitForTimeout ${ms}ms`, 'pw', async () => { if (ms > 1000) log('warn', `⚠ waitForTimeout(${ms}) — hard waits make tests slow and flaky. Prefer web-first assertions (expect(...).toBeVisible()).`); await sleep(ms); }); }
    async waitForSelector(sel, o = {}) { await this.locator(sel).waitFor({ state: o.state || 'visible', timeout: o.timeout }); return null; }
    waitForEvent(ev, o = {}) {
      const pred = typeof o === 'function' ? o : o.predicate; const timeout = (typeof o === 'object' && o.timeout) || R.cfg.timeout;
            return new Promise((res, rej) => {
        const t = setTimeout(() => rej(new TimeoutError(`page.waitForEvent: Timeout ${timeout}ms exceeded while waiting for event "${ev}"`)), timeout);
        const fn = async a => { if (!pred || await pred(a)) { clearTimeout(t); R.listeners[ev] = (R.listeners[ev] || []).filter(l => l.fn !== fn); res(a); } };
        (R.listeners[ev] = R.listeners[ev] || []).push({ fn });
      });
    }
    waitForResponse(m, o = {}) { const p = typeof m === 'function' ? m : r => urlMatch(m, r.url()); return this.waitForEvent('response', { predicate: p, timeout: o.timeout }); }
    waitForRequest(m, o = {}) { const p = typeof m === 'function' ? m : r => urlMatch(m, r.url()); return this.waitForEvent('request', { predicate: p, timeout: o.timeout }); }
    on(ev, fn) { (R.listeners[ev] = R.listeners[ev] || []).push({ fn }); return this; }
    once(ev, fn) { (R.listeners[ev] = R.listeners[ev] || []).push({ fn, once: true }); return this; }
    off(ev, fn) { R.listeners[ev] = (R.listeners[ev] || []).filter(l => l.fn !== fn); return this; }
    removeListener(ev, fn) { return this.off(ev, fn); }
    async route(url, handler, o = {}) { R.routes.push({ url, handler, times: o.times }); step(`route ${q(url)}`, 'pw', async () => {}); }
    async unroute(url, handler) { R.routes = R.routes.filter(r => !(String(r.url) === String(url) && (!handler || r.handler === handler))); }
    async unrouteAll() { R.routes = []; }
    async addInitScript(fn, arg) { if (typeof fn === 'function') R.initScripts.push({ fn, arg }); }
    async evaluate(fn, arg) { return step('evaluate', 'pw', async () => typeof fn === 'function' ? fn(arg) : (0, eval)(fn)); }
    async evaluateHandle(fn, arg) { return this.evaluate(fn, arg); }
    async exposeFunction(name, fn) { window[name] = fn; }
    async setViewportSize(s) { this._vp = s; log('info', `viewport set to ${s.width}×${s.height} (simulated)`); }
    viewportSize() { return this._vp; }
    async screenshot(o = {}) { return step('screenshot', 'pw', async () => { log('info', `📸 page screenshot${o.path ? ' → ' + o.path : ''}${o.fullPage ? ' (full page)' : ''} — simulated in the sandbox`); return new Uint8Array(); }); }
    async pause() { log('info', '⏸ page.pause() — the Inspector is not available in the sandbox; continuing.'); }
    async bringToFront() {} async close() {} isClosed() { return false; }
    async setExtraHTTPHeaders() {} async emulateMedia() {}
    frameLocator(s) { return new FrameLocator(this, this.locator(s)); }
    frame() { return null; }
    mainFrame() { return this; }
    get request() { return this._ctx.request; }
    async $(s) { throw new PWError('page.$() returns an ElementHandle — a legacy API not supported in the sandbox. Use page.locator(selector).'); }
    async $$(s) { throw new PWError('page.$$() is a legacy API not supported in the sandbox. Use page.locator(selector).all().'); }
  }

  class PopupPage extends Page {
    constructor(ctx, info) {
      super(ctx); this._info = info; this._closed = false; this._u = info.url; this._t = info.title || '';
      this._rootFn = () => info.container.querySelector('.pa-page') || info.container;
    }
    url() { return this._u; }
    _title() { return this._t; }
    async content() { return '<html><head><title>' + this._t + '</title></head><body>' + this._rootFn().outerHTML + '</body></html>'; }
    async goto() { throw new PWError('page.goto: navigation inside a sandbox popup is not supported — open the address from the main page instead.'); }
    async waitForURL(u, o = {}) { const end = Date.now() + (o.timeout || R.cfg.timeout); for (;;) { if (urlMatch(u, this._u)) return; if (Date.now() > end) throw new TimeoutError(`page.waitForURL: Timeout exceeded.\n  current url "${this._u}"`); await sleep(50); } }
    isClosed() { return this._closed; }
    async bringToFront() {}
    async close() { if (this._closed) return; this._closed = true; try { this._info.container.remove(); } catch (e) {} emit('close', this); }
    opener() { return R.page; }
  }
  class Download {
    constructor(info) { this._i = info; }
    suggestedFilename() { return this._i.name; }
    url() { return this._i.url || 'https://practice.qa/download/' + encodeURIComponent(this._i.name); }
    page() { return R.page; }
    async failure() { return null; }
    async path() { const p = 'downloads/' + this._i.name; if (window.Lab && Lab.ws) Lab.ws.write(p, this._i.content); return p; }
    async saveAs(p) { return step(`download.saveAs(${q(p)})`, 'pw', async () => { if (window.Lab && Lab.ws) Lab.ws.write(String(p).replace(/^\.\//, ''), this._i.content); log('info', `⬇ saved ${this._i.name} → ${p}`); }); }
    async delete() {}
    async cancel() {}
  }
  const base = new Locator(null, [], '');
  ['locator', 'getByRole', 'getByText', 'getByLabel', 'getByPlaceholder', 'getByAltText', 'getByTitle', 'getByTestId'].forEach(m => {
    Page.prototype[m] = function (...a) { const l = base[m].apply(new Locator(this, [], '', this._rootFn), a); l._page = this; return l; };
  });
  ['click', 'dblclick', 'fill', 'check', 'uncheck', 'hover', 'focus', 'press', 'type', 'selectOption', 'setInputFiles', 'textContent', 'innerText', 'inputValue', 'getAttribute', 'isVisible', 'isHidden', 'isChecked', 'isEnabled', 'isDisabled'].forEach(m => {
    Page.prototype[m] = function (sel, ...a) { return this.locator(sel)[m](...a); };
  });
  Page.prototype.dragAndDrop = function (a, b, o) { return this.locator(a).dragTo(this.locator(b), o); };

  class APIRequestContext {
    constructor(o = {}) { this._base = o.baseURL; this._h = o.extraHTTPHeaders || {}; }
    async fetch(url, o = {}) {
      const method = (o.method || 'GET').toUpperCase();
      let full;
      try { full = new URL(url, this._base || (R.cfg.baseURL ? new URL('/api/', R.cfg.baseURL).href : undefined)).href; } catch (e) { throw new PWError(`apiRequestContext.${method.toLowerCase()}: Invalid URL "${url}"`); }
      const u = new URL(full);
      if (o.params) for (const [k, v] of Object.entries(o.params)) u.searchParams.set(k, v);
      if (u.hostname === 'practice.qa' && !u.pathname.startsWith('/api')) u.pathname = '/api' + u.pathname;
      const data = o.data !== undefined ? o.data : o.form ? o.form : o.multipart ? Object.fromEntries(Object.entries(o.multipart).map(([k, v]) => [k, v && v.name ? v.name : v])) : null;
      const headers = { ...this._h, ...(o.headers || {}) };
      return step(`${method} ${u.href}`, 'api', async () => {
        await sleep(40);
        const r = mockApi(method, u.href, typeof data === 'string' ? JSON.parse(data) : data, headers);
        const req = new Request(u.href, method, data, headers, 'fetch');
        const resp = new Response(req, r.status, r.json);
        if (o.failOnStatusCode && r.status >= 400) throw new PWError(`apiRequestContext.${method.toLowerCase()}: ${r.status} ${resp.statusText()}`);
        return resp;
      });
    }
    get(u, o) { return this.fetch(u, { ...o, method: 'GET' }); }
    post(u, o) { return this.fetch(u, { ...o, method: 'POST' }); }
    put(u, o) { return this.fetch(u, { ...o, method: 'PUT' }); }
    patch(u, o) { return this.fetch(u, { ...o, method: 'PATCH' }); }
    delete(u, o) { return this.fetch(u, { ...o, method: 'DELETE' }); }
    head(u, o) { return this.fetch(u, { ...o, method: 'HEAD' }); }
    async dispose() {}
    async storageState() { return { cookies: [], origins: [] }; }
  }
  class Context {
    constructor() { this._cookies = []; this.request = new APIRequestContext(); }
    pages() { return [R.page, ...(R.popups || []).filter(p => !p._closed)]; }
    async newPage() { throw new PWError('The sandbox opens extra tabs only when the page itself opens them (a link with target=_blank or a popup button). Use page.waitForEvent(\'popup\').'); }
    async cookies() { return this._cookies; }
    async addCookies(c) { this._cookies.push(...c); }
    async clearCookies() { this._cookies = []; }
    async storageState(o = {}) { const s = { cookies: this._cookies, origins: [{ origin: PA.ORIGIN, localStorage: [{ name: 'shopUser', value: PA.state.user || '' }] }] }; if (o.path) log('info', `storageState saved → ${o.path} (simulated)`); return s; }
    async route(u, h, o) { return R.page.route(u, h, o); }
    async unroute(u, h) { return R.page.unroute(u, h); }
    async addInitScript(f, a) { return R.page.addInitScript(f, a); }
    async grantPermissions() {} async clearPermissions() {} async setGeolocation() {} async setOffline() {}
    async close() {}
    on(ev, fn) { return R.page.on(ev, fn); }
    waitForEvent(ev, o) { return R.page.waitForEvent(ev, o); }
    tracing = { start: async () => log('info', 'tracing.start (simulated)'), stop: async () => log('info', 'tracing.stop (simulated)') };
  }

  // ================= expect =================
  const fmt = v => v instanceof RegExp ? String(v) : typeof v === 'string' ? JSON.stringify(v) : (() => { try { return JSON.stringify(v); } catch (e) { return String(v); } })();
  function deepEq(a, b, strict) {
    if (Object.is(a, b)) return true;
    if (a instanceof Date && b instanceof Date) return +a === +b;
    if (a && b && typeof a === 'object' && typeof b === 'object') {
      if (b.__any) return b.__any(a);
      if (Array.isArray(a) !== Array.isArray(b)) return false;
      const ka = Object.keys(a).filter(k => !strict ? a[k] !== undefined : true), kb = Object.keys(b).filter(k => !strict ? b[k] !== undefined : true);
      if (ka.length !== kb.length) return false;
      return ka.every(k => deepEq(a[k], b[k], strict));
    }
    if (b && b.__any) return b.__any(a);
    return false;
  }
  function objMatch(a, b) {
    if (b && b.__any) return b.__any(a);
    if (b && typeof b === 'object' && !(b instanceof RegExp)) { if (!a || typeof a !== 'object') return false; if (Array.isArray(b)) return Array.isArray(a) && a.length === b.length && b.every((x, i) => objMatch(a[i], x)); return Object.keys(b).every(k => objMatch(a[k], b[k])); }
    return deepEq(a, b);
  }
  class AssertionError extends Error { constructor(m) { super(m); this.name = 'Error'; } }

  function makeExpect(soft, msg, cfgTimeout) {
    const ex = (actual, m) => new Expectation(actual, false, soft, typeof m === 'string' ? m : msg, cfgTimeout);
    return ex;
  }
  class Expectation {
    constructor(actual, neg, soft, msg, timeout) {
      this.a = actual; this.neg = neg; this.soft = soft; this.msg = msg; this.to = timeout;
      if (!neg) this.not = new Expectation(actual, true, soft, msg, timeout);
      const self = this;
      this.resolves = new Proxy({}, { get: (_, k) => async (...args) => new Expectation(await self.a, neg, soft, msg, timeout)[k](...args) });
      this.rejects = new Proxy({}, { get: (_, k) => async (...args) => { let err; try { await self.a; } catch (e) { err = e; } if (!err) return self._fail(`expect(promise).rejects.${k}`, 'Received promise resolved instead of rejected'); return new Expectation(err, neg, soft, msg, timeout)[k](...args); } });
    }
    _fail(name, body) {
      const err = new AssertionError(`${this.msg ? this.msg + '\n\n' : ''}expect(${this._subject()}).${this.neg ? 'not.' : ''}${name}\n\n${body}`);
      if (this.soft && R.cur) { R.cur.softErrors.push(err); log('err', '✗ soft assertion failed: ' + err.message.split('\n')[0]); return; }
      throw err;
    }
    _subject() { return this.a instanceof Locator ? 'locator' : this.a instanceof Page ? 'page' : this.a instanceof Response ? 'response' : 'received'; }
    // generic sync matchers
    _sync(name, pass, body) { if (R.abort) throw new PWError('Test run stopped'); const s = stepStart(`Expect ${this.neg ? 'not ' : ''}${name}`, 'expect'); try { if (pass !== !this.neg) this._fail(name, body()); stepEnd(s); } catch (e) { stepEnd(s, e); throw e; } }
    toBe(e) { return this._sync('toBe', Object.is(this.a, e), () => `Expected: ${this.neg ? 'not ' : ''}${fmt(e)}\nReceived: ${fmt(this.a)}`); }
    toEqual(e) { return this._sync('toEqual', deepEq(this.a, e), () => `Expected: ${this.neg ? 'not ' : ''}${fmt(e)}\nReceived: ${fmt(this.a)}`); }
    toStrictEqual(e) { return this._sync('toStrictEqual', deepEq(this.a, e, true), () => `Expected: ${fmt(e)}\nReceived: ${fmt(this.a)}`); }
    toBeTruthy() { return this._sync('toBeTruthy', !!this.a, () => `Received: ${fmt(this.a)}`); }
    toBeFalsy() { return this._sync('toBeFalsy', !this.a, () => `Received: ${fmt(this.a)}`); }
    toBeDefined() { return this._sync('toBeDefined', this.a !== undefined, () => `Received: ${fmt(this.a)}`); }
    toBeUndefined() { return this._sync('toBeUndefined', this.a === undefined, () => `Received: ${fmt(this.a)}`); }
    toBeNull() { return this._sync('toBeNull', this.a === null, () => `Received: ${fmt(this.a)}`); }
    toBeNaN() { return this._sync('toBeNaN', Number.isNaN(this.a), () => `Received: ${fmt(this.a)}`); }
    toBeGreaterThan(n) { return this._sync('toBeGreaterThan', this.a > n, () => `Expected: > ${n}\nReceived:   ${fmt(this.a)}`); }
    toBeGreaterThanOrEqual(n) { return this._sync('toBeGreaterThanOrEqual', this.a >= n, () => `Expected: >= ${n}\nReceived:    ${fmt(this.a)}`); }
    toBeLessThan(n) { return this._sync('toBeLessThan', this.a < n, () => `Expected: < ${n}\nReceived:   ${fmt(this.a)}`); }
    toBeLessThanOrEqual(n) { return this._sync('toBeLessThanOrEqual', this.a <= n, () => `Expected: <= ${n}\nReceived:    ${fmt(this.a)}`); }
    toBeCloseTo(n, d = 2) { return this._sync('toBeCloseTo', Math.abs(this.a - n) < Math.pow(10, -d) / 2, () => `Expected: ${n} (precision ${d})\nReceived: ${this.a}`); }
    toContain(x) { return this._sync('toContain', this.a != null && this.a.includes(x), () => `Expected ${typeof this.a === 'string' ? 'substring' : 'value'}: ${fmt(x)}\nReceived: ${fmt(this.a)}`); }
    toContainEqual(x) { return this._sync('toContainEqual', Array.isArray(this.a) && this.a.some(v => deepEq(v, x)), () => `Expected value: ${fmt(x)}\nReceived array: ${fmt(this.a)}`); }
    toHaveLength(n) { return this._sync('toHaveLength', this.a != null && this.a.length === n, () => `Expected length: ${n}\nReceived length: ${this.a && this.a.length}`); }
    toMatch(r) { return this._sync('toMatch', typeof this.a === 'string' && (r instanceof RegExp ? r.test(this.a) : this.a.includes(r)), () => `Expected pattern: ${fmt(r)}\nReceived string: ${fmt(this.a)}`); }
    toMatchObject(o) { return this._sync('toMatchObject', objMatch(this.a, o), () => `Expected: ${fmt(o)}\nReceived: ${fmt(this.a)}`); }
    toHaveProperty(p, v) { const parts = Array.isArray(p) ? p : String(p).split('.'); let cur = this.a, has = true; for (const k of parts) { if (cur != null && k in Object(cur)) cur = cur[k]; else { has = false; break; } } return this._sync('toHaveProperty', has && (arguments.length < 2 || deepEq(cur, v)), () => `Expected path: ${fmt(p)}${arguments.length > 1 ? `\nExpected value: ${fmt(v)}` : ''}\nReceived: ${fmt(has ? cur : this.a)}`); }
    toBeInstanceOf(C) { return this._sync('toBeInstanceOf', this.a instanceof C, () => `Expected constructor: ${C.name}\nReceived: ${this.a && this.a.constructor && this.a.constructor.name}`); }
    toBeOK() { const r = this.a; return this._sync('toBeOK', r && r.ok(), () => `Response status: ${r && r.status()} ${r && r.statusText()}`); }
    toThrow(e) { let err = null; if (this.a instanceof Error) err = this.a; else try { this.a(); } catch (x) { err = x; } const pass = !!err && (e === undefined || (typeof e === 'string' ? err.message.includes(e) : e instanceof RegExp ? e.test(err.message) : err instanceof e)); return this._sync('toThrow', pass, () => err ? `Received message: ${fmt(err.message)}` : 'Received function did not throw'); }
    toThrowError(e) { return this.toThrow(e); }
    // polling matchers
    async _poll(name, probe, check, body, o = {}) {
      const timeout = o.timeout ?? this.to ?? R.cfg.expectTimeout;
      const end = Date.now() + timeout;
      return step(`Expect ${this.a instanceof Locator ? this.a._desc + ' ' : ''}${this.neg ? 'not ' : ''}${name}`, 'expect', async () => {
        let last;
        for (;;) {
          if (R.abort) throw new PWError('Test run stopped');
          let st;
          try { last = await probe(); st = check(last); } catch (e) { if (e instanceof PWError && /strict mode/.test(e.message)) throw e; st = false; last = { err: e.message }; }
          if (st === !this.neg) return;
          if (Date.now() >= end) return this._fail(name, `${body(last)}\nTimeout: ${timeout}ms${this.a instanceof Locator ? `\n\nCall log:\n  - Expect "${name}" with timeout ${timeout}ms\n  - waiting for ${this.a._desc}` : ''}`);
          await sleep(60);
        }
      });
    }
    _els() { return this.a._resolve(); }
    _el() { const e = this._els(); if (e.length > 1) throw new PWError(`expect.${'assertion'}: Error: strict mode violation: ${this.a._desc} resolved to ${e.length} elements:\n${e.slice(0, 5).map((x, i) => `    ${i + 1}) ${preview(x)}`).join('\n')}`); return e[0]; }
    toBeVisible(o) { return this._poll('toBeVisible', () => { const el = this._el(); return el ? (visible(el) ? 'visible' : 'hidden') : '<element(s) not found>'; }, v => v === 'visible', v => `Expected: ${this.neg ? 'not ' : ''}visible\nReceived: ${v}`, o); }
    toBeHidden(o) { return this._poll('toBeHidden', () => { const el = this._el(); return el ? (visible(el) ? 'visible' : 'hidden') : 'hidden'; }, v => v === 'hidden', v => `Expected: ${this.neg ? 'not ' : ''}hidden\nReceived: ${v}`, o); }
    toBeAttached(o) { return this._poll('toBeAttached', () => this._el() ? 'attached' : 'detached', v => v === 'attached', v => `Received: ${v}`, o); }
    toBeEnabled(o) { return this._poll('toBeEnabled', () => { const el = this._el(); return el ? (isDisabled(el) ? 'disabled' : 'enabled') : '<element(s) not found>'; }, v => v === 'enabled', v => `Expected: ${this.neg ? 'not ' : ''}enabled\nReceived: ${v}`, o); }
    toBeDisabled(o) { return this._poll('toBeDisabled', () => { const el = this._el(); return el ? (isDisabled(el) ? 'disabled' : 'enabled') : '<element(s) not found>'; }, v => v === 'disabled', v => `Expected: ${this.neg ? 'not ' : ''}disabled\nReceived: ${v}`, o); }
    toBeEditable(o) { return this._poll('toBeEditable', () => { const el = this._el(); return el ? (editable(el) ? 'editable' : 'readOnly') : '<element(s) not found>'; }, v => v === 'editable', v => `Received: ${v}`, o); }
    toBeChecked(o = {}) { const want = o.checked ?? true; return this._poll('toBeChecked', () => { const el = this._el(); return el ? isChecked(el) : '<element(s) not found>'; }, v => v === want, v => `Expected: ${this.neg ? 'not ' : ''}${want ? 'checked' : 'unchecked'}\nReceived: ${v === true ? 'checked' : v === false ? 'unchecked' : v}`, o); }
    toBeFocused(o) { return this._poll('toBeFocused', () => { const el = this._el(); return el ? el.ownerDocument.activeElement === el : false; }, v => v === true, v => `Received: ${v ? 'focused' : 'inactive'}`, o); }
    toBeEmpty(o) { return this._poll('toBeEmpty', () => { const el = this._el(); if (!el) return '<element(s) not found>'; return 'value' in el && el.tagName !== 'BUTTON' ? el.value : norm(el.textContent); }, v => v === '', v => `Received: ${fmt(v)}`, o); }
    toBeInViewport(o) { return this._poll('toBeInViewport', () => { const el = this._el(); if (!el) return false; const r = el.getBoundingClientRect(), p = (PA.root.parentElement || PA.root).getBoundingClientRect(); return r.bottom > p.top && r.top < p.bottom; }, v => v === true, v => `Received: ${v ? 'in viewport' : 'outside viewport'}`, o); }
    toHaveText(exp, o = {}) { return this._textMatch('toHaveText', exp, o, true); }
    toContainText(exp, o = {}) { return this._textMatch('toContainText', exp, o, false); }
    _textMatch(name, exp, o, full) {
      const get = el => o.useInnerText ? el.innerText : (el.tagName === 'INPUT' && /^(submit|button)$/i.test(el.type) ? el.value : textOf(el));
      const one = (t, e) => { if (e instanceof RegExp) { e.lastIndex = 0; return e.test(norm(t)); } let a = norm(t), b = norm(e); if (o.ignoreCase) { a = a.toLowerCase(); b = b.toLowerCase(); } return full ? a === b : a.includes(b); };
      if (Array.isArray(exp)) {
        return this._poll(name, () => this._els().map(get).map(norm), v => full ? v.length === exp.length && v.every((t, i) => one(t, exp[i])) : (() => { let j = 0; for (const t of v) if (j < exp.length && one(t, exp[j])) j++; return j === exp.length; })(), v => `Expected: ${fmt(exp)}\nReceived: ${fmt(v)}`, o);
      }
      return this._poll(name, () => { const el = this._el(); return el ? norm(get(el)) : null; }, v => v !== null && one(v, exp), v => `Expected ${exp instanceof RegExp ? 'pattern' : full ? 'string' : 'substring'}: ${this.neg ? 'not ' : ''}${fmt(exp)}\nReceived string: ${v === null ? '<element(s) not found>' : fmt(v)}`, o);
    }
    toHaveValue(exp, o) { return this._poll('toHaveValue', () => { const el = this._el(); return el ? el.value : null; }, v => v !== null && (exp instanceof RegExp ? exp.test(v) : v === exp), v => `Expected: ${fmt(exp)}\nReceived: ${v === null ? '<element(s) not found>' : fmt(v)}`, o); }
    toHaveValues(exp, o) { return this._poll('toHaveValues', () => { const el = this._el(); return el ? [...el.selectedOptions].map(x => x.value) : null; }, v => v && v.length === exp.length && v.every((x, i) => exp[i] instanceof RegExp ? exp[i].test(x) : x === exp[i]), v => `Expected: ${fmt(exp)}\nReceived: ${fmt(v)}`, o); }
    toHaveAttribute(n, v, o) { if (v && typeof v === 'object' && !(v instanceof RegExp)) { o = v; v = undefined; } return this._poll('toHaveAttribute', () => { const el = this._el(); return el ? el.getAttribute(n) : '<element(s) not found>'; }, a => a !== null && a !== '<element(s) not found>' && (v === undefined || (v instanceof RegExp ? v.test(a) : a === v)), a => `Expected attribute: ${n}${v !== undefined ? '=' + fmt(v) : ''}\nReceived: ${a === null ? '<attribute missing>' : fmt(a)}`, o); }
    toHaveClass(c, o) { return this._poll('toHaveClass', () => { const el = this._el(); return el ? el.className : null; }, v => v !== null && (c instanceof RegExp ? c.test(v) : Array.isArray(c) ? false : norm(v) === norm(c)), v => `Expected: ${fmt(c)}\nReceived: ${fmt(v)}`, o); }
    toContainClass(c, o) { return this._poll('toContainClass', () => { const el = this._el(); return el ? el.className : null; }, v => v !== null && String(c).split(/\s+/).every(x => v.split(/\s+/).includes(x)), v => `Expected class: ${fmt(c)}\nReceived: ${fmt(v)}`, o); }
    toHaveId(id, o) { return this._poll('toHaveId', () => { const el = this._el(); return el ? el.id : null; }, v => v === id, v => `Expected: ${fmt(id)}\nReceived: ${fmt(v)}`, o); }
    toHaveCSS(p, v, o) { return this._poll('toHaveCSS', () => { const el = this._el(); return el ? win(el).getComputedStyle(el).getPropertyValue(p) : null; }, a => a !== null && (v instanceof RegExp ? v.test(a) : a === v), a => `Expected ${p}: ${fmt(v)}\nReceived: ${fmt(a)}`, o); }
    toHaveCount(n, o) { return this._poll('toHaveCount', () => this._els().length, v => v === n, v => `Expected: ${this.neg ? 'not ' : ''}${n}\nReceived: ${v}`, o); }
    toHaveAccessibleName(n, o) { return this._poll('toHaveAccessibleName', () => { const el = this._el(); return el ? accName(el) : null; }, v => v !== null && matchText(v, n, !(n instanceof RegExp) && !(o && o.ignoreCase)), v => `Expected: ${fmt(n)}\nReceived: ${fmt(v)}`, o); }
    toHaveRole(r, o) { return this._poll('toHaveRole', () => { const el = this._el(); return el ? role(el) : null; }, v => v === r, v => `Expected: ${fmt(r)}\nReceived: ${fmt(v)}`, o); }
    toMatchAriaSnapshot(snap, o) { return this._poll('toMatchAriaSnapshot', () => { const el = this._el(); return el ? ariaSnap(el, 0).join('\n') : ''; }, v => snap.split('\n').map(s => s.trim()).filter(Boolean).every(line => v.split('\n').some(x => x.trim() === line || x.trim().startsWith(line.replace(/:$/, '')))), v => `Expected:\n${snap}\nReceived:\n${v}`, o); }
    toHaveURL(u, o) { return this._poll('toHaveURL', () => this.a instanceof Page ? this.a.url() : PA.url, v => typeof u === 'function' ? u(new URL(v)) : u instanceof RegExp ? u.test(v) : v === resolveURL(u), v => `Expected ${u instanceof RegExp ? 'pattern' : 'string'}: ${this.neg ? 'not ' : ''}${fmt(u instanceof RegExp || typeof u === 'function' ? u : resolveURL(u))}\nReceived string: ${fmt(v)}`, o); }
    toHaveTitle(t, o) { return this._poll('toHaveTitle', () => this.a instanceof Page ? this.a._title() : PA.title, v => t instanceof RegExp ? t.test(v) : v === t, v => `Expected ${t instanceof RegExp ? 'pattern' : 'string'}: ${this.neg ? 'not ' : ''}${fmt(t)}\nReceived string: ${fmt(v)}`, o); }
    toHaveScreenshot(n, o) { return step('Expect toHaveScreenshot', 'expect', async () => { log('warn', '📸 toHaveScreenshot: visual comparison needs a real browser — skipped (treated as pass) in the sandbox.'); }); }
    toMatchSnapshot() { return this.toHaveScreenshot(); }
    toPass(o = {}) {
      const timeout = o.timeout ?? R.cfg.expectTimeout, end = Date.now() + timeout, iv = o.intervals || [100, 250, 500];
      return step('Expect toPass', 'expect', async () => {
        let last, i = 0;
        for (;;) {
          try { await this.a(); return; } catch (e) { last = e; }
          if (Date.now() > end) throw new AssertionError(`expect(fn).toPass()\n\nRetried for ${timeout}ms. Last error:\n${last && last.message}`);
          await sleep(iv[Math.min(i++, iv.length - 1)]);
        }
      });
    }
  }
  const expect = makeExpect(false);
  expect.soft = makeExpect(true);
  expect.configure = (o = {}) => { const e = makeExpect(!!o.soft, o.message, o.timeout); e.soft = makeExpect(true, o.message, o.timeout); return e; };
  expect.poll = (fn, o = {}) => {
    const mk = neg => new Proxy({}, { get: (_, name) => name === 'not' ? mk(true) : async (...args) => {
      const timeout = o.timeout ?? R.cfg.expectTimeout, end = Date.now() + timeout; let lastErr;
      for (;;) { try { const v = await fn(); const ex = new Expectation(v, false, false, o.message, 0); const target = neg ? ex.not : ex; const prev = R.cur; const saved = R.cur && R.cur.steps; await target[name](...args); return; } catch (e) { lastErr = e; } if (Date.now() > end) throw lastErr; await sleep(o.intervals ? o.intervals[0] : 100); }
    } });
    return mk(false);
  };
  expect.any = C => ({ __any: v => v != null && (v.constructor === C || v instanceof C || (C === Number && typeof v === 'number') || (C === String && typeof v === 'string') || (C === Boolean && typeof v === 'boolean')), toJSON: () => `Any<${C.name}>` });
  expect.anything = () => ({ __any: v => v != null, toJSON: () => 'Anything' });
  expect.stringContaining = s => ({ __any: v => typeof v === 'string' && v.includes(s), toJSON: () => `StringContaining "${s}"` });
  expect.stringMatching = r => ({ __any: v => typeof v === 'string' && new RegExp(r).test(v), toJSON: () => `StringMatching ${r}` });
  expect.arrayContaining = a => ({ __any: v => Array.isArray(v) && a.every(x => v.some(y => deepEq(y, x))), toJSON: () => 'ArrayContaining ' + fmt(a) });
  expect.objectContaining = o => ({ __any: v => objMatch(v, o), toJSON: () => 'ObjectContaining ' + fmt(o) });
  expect.extend = m => { for (const [k, f] of Object.entries(m)) Expectation.prototype[k] = async function (...a) { const r = await f.call({ isNot: this.neg }, this.a, ...a); return step(`Expect ${k}`, 'expect', async () => { if (r.pass === this.neg) this._fail(k, typeof r.message === 'function' ? r.message() : r.message); }); }; };

  // ================= test API =================
  function newSuite(title, parent) { return { title, parent, suites: [], tests: [], hooks: { beforeAll: [], afterAll: [], beforeEach: [], afterEach: [] }, mode: 'default', only: false, skip: false, use: {} }; }
  let root, curSuite, fixtureDefs;
  function resetRegistry() { root = newSuite('', null); curSuite = root; fixtureDefs = {}; }
  resetRegistry();

  function parseDetails(a) {
    let title = a[0], details = {}, fn;
    if (typeof a[1] === 'function') fn = a[1]; else { details = a[1] || {}; fn = a[2]; }
    return { title, details, fn };
  }
  function makeTest(defs) {
    const t = function (...a) { const { title, details, fn } = parseDetails(a); addTest(title, details, fn, defs); };
    t.only = (...a) => { const { title, details, fn } = parseDetails(a); addTest(title, details, fn, defs).only = true; };
    t.skip = (...a) => {
      if (typeof a[0] === 'string' && (typeof a[1] === 'function' || typeof a[2] === 'function')) { const { title, details, fn } = parseDetails(a); addTest(title, details, fn, defs).skip = 'skipped'; return; }
      if (R.cur) { if (a.length === 0 || a[0]) { const e = new Error('__skip__'); e.skip = a[1] || 'skipped'; throw e; } return; }
      if (a.length === 0 || a[0] === true) curSuite.skip = true;
      else if (typeof a[0] === 'function') curSuite.hooks.beforeEach.push({ fn: (f, i) => { if (a[0](f)) { const e = new Error('__skip__'); e.skip = a[1]; throw e; } }, defs, title: 'skip condition' });
    };
    t.fixme = (...a) => { if (typeof a[0] === 'string') { const { title, details, fn } = parseDetails(a); addTest(title, details, fn, defs).skip = 'fixme'; } else t.skip(...a); };
    t.fail = (...a) => { if (typeof a[0] === 'string') { const { title, details, fn } = parseDetails(a); addTest(title, details, fn, defs).expectFail = true; } else if (R.cur) R.cur.expectFail = true; };
    t.slow = () => { if (R.cur) R.cur.timeout *= 3; };
    t.setTimeout = ms => { if (R.cur) R.cur.timeout = ms; else curSuite.timeout = ms; };
    t.describe = (...a) => describe(a, defs);
    t.describe.only = (...a) => describe(a, defs).only = true;
    t.describe.skip = (...a) => describe(a, defs).skip = true;
    t.describe.fixme = t.describe.skip;
    t.describe.serial = (...a) => describe(a, defs).mode = 'serial';
    t.describe.serial.only = t.describe.only;
    t.describe.parallel = (...a) => describe(a, defs);
    t.describe.configure = (o = {}) => { if (o.mode) curSuite.mode = o.mode; if (o.retries) curSuite.retries = o.retries; if (o.timeout) curSuite.timeout = o.timeout; };
    ['beforeEach', 'afterEach', 'beforeAll', 'afterAll'].forEach(h => { t[h] = (a, b) => curSuite.hooks[h].push({ fn: typeof a === 'function' ? a : b, title: typeof a === 'string' ? a : h, defs }); });
    t.use = o => Object.assign(curSuite.use, o);
    t.step = async (title, fn, o) => { const s = stepStart(title, 'step'); R.cur && R.cur.stack.push(s); try { const v = await fn(); stepEnd(s); return v; } catch (e) { stepEnd(s, e); throw e; } finally { R.cur && R.cur.stack.pop(); } };
    t.step.skip = async title => { const s = stepStart(title + ' (skipped)', 'step'); stepEnd(s); };
    t.info = () => R.cur ? R.cur.info : null;
    t.extend = d => makeTest({ ...defs, ...d });
    t.expect = expect;
    return t;
  }
  function describe(a, defs) {
    let title = a[0], fn = a[1], details = {};
    if (typeof title === 'function') { fn = title; title = ''; }
    if (typeof fn !== 'function') { details = a[1] || {}; fn = a[2]; }
    const s = newSuite(title, curSuite); s.tags = [].concat(details.tag || []); curSuite.suites.push(s);
    const prev = curSuite; curSuite = s;
    try { fn(); } finally { curSuite = prev; }
    return s;
  }
  function addTest(title, details, fn, defs) {
    if (typeof fn !== 'function') throw new Error(`test("${title}") is missing its function`);
    const t = { title, fn, defs, suite: curSuite, tags: [].concat(details.tag || []).concat((title.match(/@[\w-]+/g) || [])), annotations: [].concat(details.annotation || []) };
    curSuite.tests.push(t); return t;
  }
  const test = makeTest({});

  function fullTitle(t) { const p = []; for (let s = t.suite; s; s = s.parent) if (s.title) p.unshift(s.title); return [...p, t.title]; }
  function collect(suite, out = []) { suite.tests.forEach(t => out.push(t)); suite.suites.forEach(s => collect(s, out)); return out; }
  const chainOf = t => { const c = []; for (let s = t.suite; s; s = s.parent) c.unshift(s); return c; };

  // fixture param names
  function paramNames(fn) {
    const src = Function.prototype.toString.call(fn);
    const m = /^(?:async\s*)?(?:function\s*\*?\s*[\w$]*\s*)?\(\s*\{([^]*?)\}\s*(?:,|\))/.exec(src) || /^(?:async\s*)?\(\s*\{([^]*?)\}\s*(?:,|\))/.exec(src);
    if (!m) return [];
    return m[1].split(',').map(x => x.split(':')[0].split('=')[0].replace(/\.\.\./, '').trim()).filter(Boolean);
  }

  // ================= running =================
  let logFn = () => {};
  function log(kind, msg) { logFn(kind, msg); if (R.cur) R.cur.logs.push({ kind, msg }); }

  async function withTimeout(p, ms, what) {
    let t; const to = new Promise((_, rej) => { t = setTimeout(() => rej(new TimeoutError(`Test timeout of ${ms}ms exceeded${what ? ' while ' + what : ''}.`)), ms); });
    try { return await Promise.race([p, to]); } finally { clearTimeout(t); }
  }

  async function buildFixtures(names, defs, info, testInfoObj) {
    const values = {}, teardowns = [];
    const builtins = {
      page: () => R.page, context: () => R.ctx, request: () => R.ctx.request, browserName: () => 'chromium', baseURL: () => R.cfg.baseURL,
      browser: () => ({ newContext: async () => { throw new PWError('browser.newContext() — the sandbox has one context per test.'); }, version: () => 'sandbox', browserType: () => ({ name: () => 'chromium' }) }),
      headless: () => true, viewport: () => ({ width: 1280, height: 720 }), testInfo: () => testInfoObj,
    };
    const resolving = new Set();
    async function get(n) {
      if (n in values) return values[n];
      if (resolving.has(n)) throw new PWError(`Fixtures "${n}" has a circular dependency`);
      resolving.add(n);
      let def = defs[n];
      if (def === undefined) {
        if (builtins[n]) { values[n] = builtins[n](); return values[n]; }
        throw new PWError(`Test has unknown parameter "${n}". Define it with test.extend({ ${n}: ... }).`);
      }
      let opts = {};
      if (Array.isArray(def) && (typeof def[0] === 'function' || def[1] && typeof def[1] === 'object')) { opts = def[1] || {}; def = def[0]; }
      if (typeof def !== 'function') { values[n] = def; return def; }
      const deps = {}; for (const d of paramNames(def)) { if (d === n) { if (!builtins[n]) throw new PWError(`Fixture "${n}" depends on itself`); deps[d] = builtins[n](); } else deps[d] = await get(d); }
      let release, done; const finished = new Promise(r => release = r);
      const valueP = new Promise((resolve, reject) => {
        done = Promise.resolve(def(deps, async v => { resolve(v); await finished; }, testInfoObj)).then(() => resolve(undefined), reject);
      });
      values[n] = await valueP;
      teardowns.unshift(async () => { release(); await done; });
      return values[n];
    }
    for (const n of names) await get(n);
    for (const [k, d] of Object.entries(defs)) if (Array.isArray(d) && d[1] && d[1].auto) await get(k);
    return { values, teardowns };
  }

  async function runOne(t, opts) {
    const info = { workerIndex: 0, parallelIndex: 0, file: t.file || '', line: 0, column: 0, title: t.title, titlePath: fullTitle(t), status: 'passed', annotations: t.annotations.slice(), retry: 0, project: { name: 'chromium' }, timeout: 30000, tags: t.tags, attachments: [], outputPath: (...p) => 'test-results/' + p.join('/'), snapshotPath: n => n, attach: async (n, o) => info.attachments.push({ name: n, ...o }), skip: (c, r) => test.skip(c, r), fixme: (c, r) => test.skip(c, r), slow: () => test.slow(), setTimeout: ms => test.setTimeout(ms), errors: [] };
    const rec = { test: t, title: fullTitle(t).join(' › '), steps: [], stack: [], logs: [], softErrors: [], status: 'running', info, timeout: (t.suite.timeout || R.cfg.timeout), start: performance.now(), expectFail: t.expectFail };
    if (t.skip || chainOf(t).some(s => s.skip)) { rec.status = 'skipped'; rec.ms = 0; return rec; }
    R.cur = rec; R.routes = []; R.listeners = {}; R.initScripts = [];
    PA.reset(); PA.API.init();
    // config from suite use()
    const use = Object.assign({}, ...chainOf(t).map(s => s.use));
    const savedCfg = { ...R.cfg };
    if (use.baseURL) R.cfg.baseURL = use.baseURL; if (use.testIdAttribute) R.cfg.testIdAttribute = use.testIdAttribute; if (use.actionTimeout) R.cfg.actionTimeout = use.actionTimeout;
    R.ctx = new Context(); R.page = new Page(R.ctx);
    if (use.extraHTTPHeaders) R.ctx.request = new APIRequestContext({ extraHTTPHeaders: use.extraHTTPHeaders });
    PA.hooks.dialog = (type, message, def) => new Promise(resolve => {
      const d = new Dialog(type, message, def, resolve);
      const n = emit('dialog', d);
      if (!n) { log('info', `💬 ${type} "${message}" auto-dismissed (no page.on('dialog') handler)`); stepEnd(stepStart(`dialog "${message}" auto-dismissed`, 'pw')); resolve({ accepted: false, value: null }); }
    });
    PA.hooks.fetch = routeFetch;
    PA.hooks.nav = url => emit('framenavigated', url);
    R.popups = [];
    PA.hooks.popup = info => { const pg = new PopupPage(R.ctx, info); R.popups.push(pg); log('info', `🗗 new tab opened: ${info.url}`); emit('popup', pg); emit('page', pg); return pg; };
    PA.hooks.download = info => { const d = new Download(info); log('info', `⬇ download started: ${info.name}`); emit('download', d); return true; };
    PA.root.innerHTML = '<div class="pa-page"><main style="padding:40px;color:#94a3b8;font:14px system-ui">about:blank</main></div>'; PA.url = 'about:blank'; PA.title = ''; if (PA.onChange) PA.onChange();
    const allTeardowns = [];
    let error = null;
    const hooksB = chainOf(t).flatMap(s => s.hooks.beforeEach), hooksA = chainOf(t).reverse().flatMap(s => s.hooks.afterEach);
    const defs = Object.assign({}, ...hooksB.map(h => h.defs), ...hooksA.map(h => h.defs), t.defs);
    const names = [...new Set([...hooksB, ...hooksA].flatMap(h => paramNames(h.fn)).concat(paramNames(t.fn)))];
    let fxv = {};
    try {
      await withTimeout((async () => {
        const fx = await buildFixtures(names, defs, info, info); allTeardowns.push(...fx.teardowns); fxv = fx.values;
        for (const h of hooksB) await step(h.title === 'beforeEach' ? 'beforeEach hook' : h.title, 'hook', () => h.fn(fxv, info));
        await t.fn(fxv, info);
      })(), rec.timeout, 'running test');
    } catch (e) { error = e; }
    for (const h of hooksA) { try { await step(h.title === 'afterEach' ? 'afterEach hook' : h.title, 'hook', () => h.fn(fxv, info)); } catch (e) { error = error || e; } }
    for (const td of allTeardowns) { try { await td(); } catch (e) { error = error || e; } }
    if (error && error.message === '__skip__') { rec.status = 'skipped'; rec.skipReason = error.skip; error = null; }
    else if (error || rec.softErrors.length) { rec.status = 'failed'; rec.error = error || rec.softErrors[0]; rec.errors = [error, ...rec.softErrors].filter(Boolean); }
    else rec.status = 'passed';
    if (rec.expectFail) rec.status = rec.status === 'failed' ? 'passed' : 'failed';
    rec.ms = Math.round(performance.now() - rec.start);
    R.cfg = savedCfg; R.cur = null; PA.hooks.dialog = null; PA.hooks.fetch = null; PA.hooks.nav = null; (R.popups || []).forEach(p => { try { p._info.container.remove(); } catch (e) {} }); R.popups = []; PA.hooks.popup = null; PA.hooks.download = null;
    return rec;
  }

  async function runAll(tests, onTest) {
    R.abort = false;
    const results = [];
    const byFileSuites = new Map();
    // beforeAll / afterAll per suite
    const ran = new Set();
    const only = tests.some(t => t.only || chainOf(t).some(s => s.only));
    const list = only ? tests.filter(t => t.only || chainOf(t).some(s => s.only)) : tests;
    const lastOfSuite = new Map(); list.forEach(t => chainOf(t).forEach(s => lastOfSuite.set(s, t)));
    let serialFailed = new Set();
    for (const t of list) {
      if (R.abort) break;
      for (const s of chainOf(t)) if (!ran.has(s)) { ran.add(s); for (const h of s.hooks.beforeAll) { try { const fx = await buildFixtures(paramNames(h.fn).filter(n => n !== 'page' && n !== 'context'), { ...h.defs }, null, null); await h.fn(fx.values); for (const td of fx.teardowns) await td(); log('info', `beforeAll "${s.title || 'file'}" done`); } catch (e) { log('err', `beforeAll failed: ${e.message}`); } } }
      let rec;
      if (chainOf(t).some(s => s.mode === 'serial' && serialFailed.has(s))) rec = { test: t, title: fullTitle(t).join(' › '), steps: [], logs: [], status: 'skipped', ms: 0, skipReason: 'previous test in serial group failed' };
      else rec = await runOne(t);
      if (rec.status === 'failed') chainOf(t).forEach(s => { if (s.mode === 'serial') serialFailed.add(s); });
      results.push(rec); onTest && onTest(rec);
      for (const s of chainOf(t).reverse()) if (lastOfSuite.get(s) === t) for (const h of s.hooks.afterAll) { try { const fx = await buildFixtures(paramNames(h.fn).filter(n => n !== 'page'), { ...h.defs }, null, null); await h.fn(fx.values); } catch (e) { log('err', `afterAll failed: ${e.message}`); } }
    }
    return results;
  }

  // ================= module loader =================
  const Buf = { from: (s, enc) => { const str = enc === 'base64' ? atob(s) : String(s); const b = new TextEncoder().encode(str); b.bytes = b; b.toString = () => str; return b; }, isBuffer: x => x instanceof Uint8Array, byteLength: s => new TextEncoder().encode(String(s)).length };
  const devices = new Proxy({}, { get: (_, n) => ({ viewport: { width: 390, height: 844 }, userAgent: 'sandbox', deviceScaleFactor: 3, isMobile: true, hasTouch: true, defaultBrowserType: 'chromium', name: n }) });
  // Frameworks (e.g. Cucumber hooks) often launch a browser themselves. In the sandbox that resolves to the current test's page.
  function sandboxBrowserType(name) {
    const ctxObj = () => ({ newPage: async () => { if (!R.page) throw new PWError('No page yet — launch the browser inside a Before hook or a test.'); return R.page; }, pages: () => [R.page], close: async () => {}, route: (...a) => R.page.route(...a), addCookies: async () => {}, cookies: async () => [], storageState: async () => ({ cookies: [], origins: [] }), tracing: { start: async () => {}, stop: async () => {} }, request: R.ctx && R.ctx.request, setDefaultTimeout: () => {}, grantPermissions: async () => {} });
    const browser = { newContext: async () => ctxObj(), newPage: async () => R.page, close: async () => {}, version: () => 'sandbox', isConnected: () => true, contexts: () => [] };
    return { name: () => name, launch: async () => { log('info', `${name}.launch() → using the sandbox browser`); return browser; } };
  }
  const pwModule = () => ({ test, expect, devices, defineConfig: c => c, request: { newContext: async (o) => new APIRequestContext(o) }, chromium: sandboxBrowserType('chromium'), firefox: sandboxBrowserType('firefox'), webkit: sandboxBrowserType('webkit'), selectors: { setTestIdAttribute: a => { R.cfg.testIdAttribute = a; } }, mergeTests: (...ts) => ts.reduce((a, b) => a), mergeExpects: (...e) => e[0], errors: { TimeoutError } });

  R.reset = resetRegistry;
  R.getRoot = () => root;
  R.collect = () => collect(root);
  R.fullTitle = fullTitle;
  R.runAll = runAll;
  R.setLogger = fn => { logFn = fn; };
  R.pwModule = pwModule;
  R.Buffer = Buf;
  R.devices = devices;
  R.selectorEngine = { byRole, byText, byLabel, byTestId, css, role, accName, visible };
  R.makeLocator = sel => { const p = new Page(new Context()); return sel; };
  R.evalLocator = function (expr) {
    // used by the locator tester: evaluates page.<locator chain> against the practice app
    const ctx = new Context(); const page = new Page(ctx);
    const f = new Function('page', 'return (' + expr + ')');
    const l = f(page);
    if (!(l instanceof Locator)) throw new Error('Not a locator');
    return l._resolve();
  };
  R.Locator = Locator; R.Page = Page; R.Context = Context;
})();
