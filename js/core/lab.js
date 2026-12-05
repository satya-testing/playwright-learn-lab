/* ============================================================
   LAB CORE — registries every feature plugs into.
   Add a feature by registering it; never edit the core for it.
     Lab.registerView(...)            sidebar view (activity bar icon)
     Lab.registerTabType(...)         a kind of editor tab (lesson, flashcards…)
     Lab.registerCommand(...)         command palette entry / shortcut
     Lab.registerTerminalCommand(...) terminal command
     Lab.addStarterFiles / addChallenges / mapChapterPractice   content
     Lab.on / Lab.emit                events between modules
   See EXTENDING.md for examples.
   ============================================================ */
(function () {
  const SITE = window.SITE;
  const Lab = {
    site: SITE,
    views: [], tabTypes: {}, commands: {}, terminal: {},
    content: { starter: {}, challenges: [], chapterPractice: {}, book: null },
    _ev: {},
  };
  window.Lab = Lab;

  // ---------- events ----------
  Lab.on = (ev, fn) => { (Lab._ev[ev] = Lab._ev[ev] || []).push(fn); return () => Lab.off(ev, fn); };
  Lab.off = (ev, fn) => { Lab._ev[ev] = (Lab._ev[ev] || []).filter(f => f !== fn); };
  Lab.emit = (ev, data) => { (Lab._ev[ev] || []).slice().forEach(f => { try { f(data); } catch (e) { console.error(`[Lab] ${ev} handler`, e); } }); };

  // ---------- storage (versioned, never throws) ----------
  const mem = {};
  const key = k => `${SITE.storageKey}.${k}`;
  Lab.store = {
    get(k, def) { try { const v = localStorage.getItem(key(k)); return v == null ? (k in mem ? mem[k] : def) : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : def; } },
    set(k, v) { mem[k] = v; try { localStorage.setItem(key(k), JSON.stringify(v)); } catch (e) {} },
    remove(k) { delete mem[k]; try { localStorage.removeItem(key(k)); } catch (e) {} },
  };
  /** migrations[n] upgrades saved data from version n-1 to n */
  const migrations = {
    // 2: () => { const f = Lab.store.get('files', {}); ...; Lab.store.set('files', f); },
  };
  Lab.addMigration = (version, fn) => { migrations[version] = fn; };
  Lab.migrate = () => {
    const have = Lab.store.get('schema', SITE.storageVersion);
    for (let v = have + 1; v <= SITE.storageVersion; v++) if (migrations[v]) { try { migrations[v](); } catch (e) { console.error('migration', v, e); } }
    Lab.store.set('schema', SITE.storageVersion);
  };

  // ---------- registries ----------
  /** { id, title, icon (svg path d), order, feature?, render(el), onShow?(el) } */
  Lab.registerView = def => { if (def.feature && SITE.features[def.feature] === false) return; Lab.views.push(def); Lab.views.sort((a, b) => (a.order || 50) - (b.order || 50)); Lab.emit('views-changed'); };
  /** kind → { title(id), icon?, render(el, id, tab), onClose?(id), onShow?(el,id) } */
  Lab.registerTabType = (kind, def) => { Lab.tabTypes[kind] = def; };
  /** id → { title, key? ('Ctrl+Enter'), run() } */
  Lab.registerCommand = (id, def) => { Lab.commands[id] = { id, ...def }; };
  Lab.runCommand = id => { const c = Lab.commands[id]; if (c) return c.run(); };
  /** name → { help, run(args: string[], term) } */
  Lab.registerTerminalCommand = (name, def) => { Lab.terminal[name] = def; };

  // ---------- content ----------
  Lab.addStarterFiles = files => Object.assign(Lab.content.starter, files);
  Lab.addChallenges = list => { Lab.content.challenges.push(...list); Lab.emit('content-changed'); };
  Lab.mapChapterPractice = map => Object.assign(Lab.content.chapterPractice, map);
  Lab.loadBook = async () => {
    if (Lab.content.book) return Lab.content.book;
    const res = await fetch(SITE.bookUrl);
    if (!res.ok) throw new Error('Could not load lessons (' + res.status + ')');
    const book = await res.json();
    // content packs can add their own parts and chapters (numbered 101+)
    (Lab.content.extraParts || []).forEach(p => { if (!book.parts.some(x => x.n === p.n)) book.parts.push(p); });
    (Lab.content.extraChapters || []).forEach(c => { if (!book.chapters.some(x => x.n === c.n)) book.chapters.push(c); });
    Lab.content.book = book;
    Lab.emit('book-loaded', Lab.content.book);
    return Lab.content.book;
  };

  // ---------- small helpers shared by modules ----------
  Lab.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  Lab.icon = (d, size = 22) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  Lab.debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  Lab.toast = (msg, kind = 'info') => Lab.emit('toast', { msg, kind });
  Lab.progress = {
    get: () => Lab.store.get('progress', { read: {}, challenges: {}, cards: {} }),
    mark(area, id, val = true) { const p = Lab.progress.get(); (p[area] = p[area] || {})[id] = val; Lab.store.set('progress', p); Lab.emit('progress', { area, id, val }); },
  };
})();
