/* Explorer + Search views */
(function () {
  const esc = Lab.esc, WS = Lab.ws;
  const I = {
    files: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  };
  const ftIcon = p => p.endsWith('.feature') ? '<span class="fi fi-feat">🥒</span>' : /\.(spec|test)\.ts$/.test(p) ? '<span class="fi fi-test">⚗</span>' : p.endsWith('.ts') ? '<span class="fi fi-ts">TS</span>' : p.endsWith('.json') ? '<span class="fi fi-json">{}</span>' : p.endsWith('.md') ? '<span class="fi fi-md">M↓</span>' : '<span class="fi">≡</span>';

  function tree(paths) {
    const root = {};
    paths.forEach(p => { let n = root; const parts = p.split('/'); parts.forEach((s, i) => { if (i === parts.length - 1) (n.__files = n.__files || []).push(p); else n = n[s] = n[s] || {}; }); });
    return root;
  }
  function renderTree(node, depth, prefix, collapsed) {
    let h = '';
    Object.keys(node).filter(k => k !== '__files').sort().forEach(d => {
      const full = prefix + d, open = !collapsed[full];
      h += `<button class="tr dir" data-dir="${esc(full)}" style="--d:${depth}" aria-expanded="${open}"><span class="chev">${open ? '▾' : '▸'}</span>${esc(d)}</button>`;
      if (open) h += renderTree(node[d], depth + 1, full + '/', collapsed);
    });
    (node.__files || []).sort().forEach(p => {
      const active = Lab.ide.active(); const on = active && active.kind === 'file' && active.id === p;
      h += `<div class="tr file${on ? ' on' : ''}" style="--d:${depth}" data-path="${esc(p)}"><button class="tr-open" data-open="file:${esc(p)}">${ftIcon(p)}<span>${esc(p.split('/').pop())}</span></button><span class="tr-act"><button title="Rename" data-ren="${esc(p)}" aria-label="Rename ${esc(p)}">✎</button><button title="Delete" data-del="${esc(p)}" aria-label="Delete ${esc(p)}">🗑</button></span></div>`;
    });
    return h;
  }
  function explorer(el, { actions }) {
    const collapsed = Lab.store.get('collapsed', {});
    actions.innerHTML = `<button class="ib" data-new="file" title="New file" aria-label="New file">＋</button><button class="ib" data-cmd="run.all" title="Run all tests" aria-label="Run all tests">▶▶</button>`;
    el.innerHTML = `<div class="sec-h">Workspace</div><div id="newrow" hidden><input id="newname" placeholder="tests/my-first.spec.ts" aria-label="New file path"><p class="hint">Type a path like tests/cart.spec.ts — folders are created for you. Enter to create, Esc to cancel.</p></div><div class="tree">${renderTree(tree(WS.list()), 0, '', collapsed)}</div>
<div class="sb-note">Files are saved automatically${Lab.sync.status === 'cloud' ? ' and synced to your account' : ' in this browser'}. <button class="link" data-reset>Reset workspace</button></div>`;
    el.onclick = e => {
      const d = e.target.closest('[data-dir]'); if (d) { const c = Lab.store.get('collapsed', {}); c[d.dataset.dir] = !c[d.dataset.dir]; Lab.store.set('collapsed', c); Lab.ide.refreshView('explorer'); return; }
      const del = e.target.closest('[data-del]'); if (del) { confirmInline(del, `Delete ${del.dataset.del}?`, () => WS.remove(del.dataset.del)); return; }
      const ren = e.target.closest('[data-ren]'); if (ren) { renameInline(ren.dataset.ren); return; }
      if (e.target.closest('[data-reset]')) { confirmInline(e.target, 'Replace all files with the starter workspace?', () => { WS.reset(); Lab.toast('Workspace reset'); }); }
    };
    actions.onclick = e => { if (e.target.closest('[data-new]')) newFile(); };
    el.addEventListener('dblclick', e => { const f = e.target.closest('.tr.file'); if (f) renameInline(f.dataset.path); });
  }
  function newFile() {
    const row = document.getElementById('newrow'), inp = document.getElementById('newname');
    row.hidden = false; inp.value = 'tests/'; inp.focus();
    inp.onkeydown = e => {
      if (e.key === 'Escape') row.hidden = true;
      if (e.key === 'Enter') {
        let p = inp.value.trim().replace(/^\.?\//, ''); if (!p || p.endsWith('/')) return;
        if (!/\.\w+$/.test(p)) p += '.ts';
        if (WS.exists(p)) { Lab.toast('That file already exists', 'err'); return; }
        WS.write(p, /\.(spec|test)\.ts$/.test(p) ? `import { test, expect } from '@playwright/test';\n\ntest('my test', async ({ page }) => {\n  await page.goto('/shop');\n  \n});\n` : '');
        Lab.ide.open('file', p);
      }
    };
  }
  function renameInline(p) {
    const row = document.querySelector(`.tr.file[data-path="${CSS.escape(p)}"]`); if (!row) return;
    row.innerHTML = `<input class="ren" value="${esc(p)}" aria-label="New name">`;
    const inp = row.querySelector('input'); inp.focus(); inp.setSelectionRange(p.lastIndexOf('/') + 1, p.length);
    inp.onkeydown = e => { if (e.key === 'Escape') Lab.ide.refreshView('explorer'); if (e.key === 'Enter') { const n = inp.value.trim(); if (n && n !== p && !WS.rename(p, n)) Lab.toast('Could not rename', 'err'); Lab.ide.refreshView('explorer'); } };
    inp.onblur = () => setTimeout(() => Lab.ide.refreshView('explorer'), 150);
  }
  function confirmInline(anchor, msg, yes) {
    const box = document.createElement('div'); box.className = 'confirm';
    box.innerHTML = `<span>${esc(msg)}</span><button class="btn sm danger">Yes</button><button class="btn sm">Cancel</button>`;
    (anchor.closest('.tr') || anchor.parentElement).after(box);
    const [y, n] = box.querySelectorAll('button'); y.onclick = () => { box.remove(); yes(); }; n.onclick = () => box.remove();
  }
  Lab.confirmInline = confirmInline;

  function search(el) {
    el.innerHTML = `<input id="sq" class="sb-input" placeholder="Search files and lessons" aria-label="Search"><div id="sres"></div>`;
    const inp = el.querySelector('#sq'); inp.value = Lab.store.get('lastSearch', '');
    const run = () => {
      const q = inp.value.trim(); Lab.store.set('lastSearch', q);
      const out = el.querySelector('#sres'); if (q.length < 2) { out.innerHTML = '<p class="muted pad">Type at least 2 characters.</p>'; return; }
      const ql = q.toLowerCase(); let h = '';
      const fileHits = WS.list().map(p => ({ p, lines: WS.read(p).split('\n').map((l, i) => ({ l, i })).filter(x => x.l.toLowerCase().includes(ql)) })).filter(x => x.lines.length || x.p.toLowerCase().includes(ql));
      if (fileHits.length) h += `<div class="sec-h">Files</div>` + fileHits.map(f => `<button class="sr" data-open="file:${esc(f.p)}"><b>${esc(f.p)}</b>${f.lines.slice(0, 3).map(x => `<span>${x.i + 1}: ${esc(x.l.trim().slice(0, 70))}</span>`).join('')}</button>`).join('');
      const b = Lab.content.book;
      if (b) {
        const hits = [];
        b.chapters.forEach(c => { const txt = c.blocks.map(x => (x.h || x.code || (x.items || []).join(' ') || (x.rows || []).flat().join(' ') || '')).join(' ').replace(/<[^>]+>/g, ''); const i = txt.toLowerCase().indexOf(ql); if (i >= 0 || c.title.toLowerCase().includes(ql)) hits.push({ c, snip: i >= 0 ? txt.slice(Math.max(0, i - 40), i + 60) : '' }); });
        if (hits.length) h += `<div class="sec-h">Lessons</div>` + hits.slice(0, 40).map(x => `<button class="sr" data-open="lesson:${x.c.n}"><b>Ch ${x.c.n} · ${esc(x.c.title)}</b><span>…${esc(x.snip)}…</span></button>`).join('');
      }
      out.innerHTML = h || '<p class="muted pad">No results.</p>';
    };
    inp.addEventListener('input', Lab.debounce(run, 200)); run(); setTimeout(() => inp.focus(), 50);
  }

  Lab.registerView({ id: 'explorer', title: 'Explorer', icon: I.files, order: 10, render: explorer });
  Lab.registerView({ id: 'search', title: 'Search', icon: I.search, order: 20, render: search });
  Lab.on('files-changed', () => Lab.ide.refreshView('explorer'));
  Lab.on('tab-activated', () => { const a = Lab.ide.active(); document.querySelectorAll('.tr.file').forEach(r => r.classList.toggle('on', !!a && a.kind === 'file' && a.id === r.dataset.path)); });
})();
