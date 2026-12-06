/* Practice pages for Shadow DOM, new tabs / popups and file downloads.
   PA.openWindow(url, title, html) shows a small "browser tab" on top of the page and tells the runner (PA.hooks.popup)
   so tests can use  page.waitForEvent('popup').   PA.download(name, content, mime) triggers a download and tells the
   runner (PA.hooks.download) so tests can use  page.waitForEvent('download').  Outside a test it is a real browser download. */
(() => {
  const PA = window.PA; if (!PA || !PA.addWidget) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = s => PA.root.querySelector(s);
  const host = () => PA.root.parentElement || PA.root;

  /* ---------- popups ---------- */
  PA.openWindow = (url, title, html) => {
    const c = document.createElement('div');
    c.className = 'pa-popup'; c.setAttribute('data-popup', url);
    c.innerHTML = `<div class="pa-popup-bar"><span>🗗 ${esc(url)}</span><button type="button" data-x aria-label="Close tab">✕</button></div><div class="pa-page">${html}</div>`;
    host().appendChild(c);
    const info = { url, title, container: c };
    c.querySelector('[data-x]').addEventListener('click', () => c.remove());
    const pg = PA.hooks.popup ? PA.hooks.popup(info) : null;
    c._pw = pg;
    return c;
  };

  /* ---------- downloads ---------- */
  PA.download = (name, content, mime = 'text/plain') => {
    if (PA.hooks.download && PA.hooks.download({ name, content, mime })) return;
    try {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([content], { type: mime })); a.download = name;
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    } catch (e) {}
  };

  /* ---------- Shadow DOM ---------- */
  const defineCard = () => {
    if (customElements.get('user-card')) return;
    customElements.define('user-card', class extends HTMLElement {
      connectedCallback() {
        if (this.shadowRoot) return;
        const r = this.attachShadow({ mode: 'open' }); const name = this.getAttribute('name') || 'Unknown';
        r.innerHTML = `<style>.c{border:1px solid #cbd5e1;border-radius:10px;padding:12px;margin:8px 0;max-width:340px;font:14px system-ui}h3{margin:0 0 6px}button{padding:5px 12px;border-radius:6px;border:1px solid #2563eb;background:#2563eb;color:#fff;cursor:pointer}input{padding:5px;border:1px solid #94a3b8;border-radius:6px;margin-right:6px}.s{margin-left:8px;color:#475569}</style>
<div class="c"><h3>${esc(name)}</h3><p class="role">${esc(this.getAttribute('role-title') || '')}</p>
<label>Note <input type="text" placeholder="Add a note" aria-label="Note for ${esc(name)}"></label>
<button type="button" class="follow">Follow</button><span class="s" role="status">Not following</span>
<div class="msg" hidden></div></div>`;
        const b = r.querySelector('.follow'), st = r.querySelector('.s');
        b.addEventListener('click', () => { const on = b.textContent === 'Follow'; b.textContent = on ? 'Unfollow' : 'Follow'; st.textContent = on ? 'Following' : 'Not following'; });
        r.querySelector('input').addEventListener('input', e => { const m = r.querySelector('.msg'); m.hidden = !e.target.value; m.textContent = 'Note: ' + e.target.value; });
      }
    });
    customElements.define('outer-box', class extends HTMLElement {
      connectedCallback() {
        if (this.shadowRoot) return;
        const r = this.attachShadow({ mode: 'open' });
        r.innerHTML = `<div style="border:2px dashed #94a3b8;padding:10px;border-radius:8px;font:14px system-ui"><b>Outer shadow</b><inner-box></inner-box></div>`;
      }
    });
    customElements.define('inner-box', class extends HTMLElement {
      connectedCallback() {
        if (this.shadowRoot) return;
        const r = this.attachShadow({ mode: 'open' });
        r.innerHTML = `<div style="margin-top:8px;padding:8px;background:#f1f5f9;border-radius:6px;font:14px system-ui"><span class="deep-text">Deeply nested text</span> <button type="button" id="deep-btn">Deep button</button> <output class="deep-out" role="status"></output></div>`;
        r.querySelector('#deep-btn').addEventListener('click', () => { r.querySelector('.deep-out').textContent = 'Deep click registered'; });
      }
    });
  };
  PA.addWidget('shadow-dom', {
    name: 'Shadow DOM',
    body: () => { defineCard(); return `<p>These cards are web components with an <b>open shadow root</b>. Playwright locators see inside them automatically.</p>
<h2>Light DOM (normal)</h2><button type="button" id="light-btn">Light button</button> <span id="light-out" role="status"></span>
<h2>Shadow DOM cards</h2>
<user-card name="Ada Lovelace" role-title="Mathematician" data-test="card-ada"></user-card>
<user-card name="Linus Torvalds" role-title="Kernel maintainer" data-test="card-linus"></user-card>
<h2>Nested shadow roots</h2><outer-box></outer-box>`; },
    after: () => { $('#light-btn').addEventListener('click', () => { $('#light-out').textContent = 'Light click registered'; }); },
  });

  /* ---------- popups page ---------- */
  const HELP = `<main style="padding:14px;font:14px system-ui"><h1 style="font-size:20px">Help Centre</h1><p>Welcome to the help window.</p><button type="button" id="got-it">Got it</button> <span id="help-out" role="status"></span></main>`;
  PA.addWidget('popups', {
    name: 'New Tabs and Popups',
    body: () => `<p>Some buttons and links open a <b>new tab</b>. In Playwright you wait for the <code>popup</code> event, then work with the new page.</p>
<div class="w-row"><button type="button" id="open-help">Open help window</button>
<a href="https://practice.qa/terms" target="_blank" id="terms-link">Terms and conditions</a>
<button type="button" id="open-confirm">Open confirm window</button></div>
<p id="popup-result" role="status">No answer yet</p>`,
    after: () => {
      $('#open-help').addEventListener('click', () => {
        const c = PA.openWindow('https://practice.qa/help', 'Help Centre', HELP);
        c.querySelector('#got-it').addEventListener('click', () => { c.querySelector('#help-out').textContent = 'Thanks!'; });
      });
      $('#terms-link').addEventListener('click', e => {
        e.preventDefault();
        PA.openWindow('https://practice.qa/terms', 'Terms and conditions', `<main style="padding:14px;font:14px system-ui"><h1 style="font-size:20px">Terms and conditions</h1><p>By using this site you agree to practise automation responsibly.</p></main>`);
      });
      $('#open-confirm').addEventListener('click', () => {
        const c = PA.openWindow('https://practice.qa/confirm', 'Confirm order', `<main style="padding:14px;font:14px system-ui"><h1 style="font-size:20px">Confirm your order</h1><button type="button" id="confirm-yes">Confirm</button> <button type="button" id="confirm-no">Cancel</button></main>`);
        const answer = t => { const r = $('#popup-result'); if (r) r.textContent = t; c.remove(); if (c._pw) c._pw._closed = true; };
        c.querySelector('#confirm-yes').addEventListener('click', () => answer('Popup answered: confirmed'));
        c.querySelector('#confirm-no').addEventListener('click', () => answer('Popup answered: cancelled'));
      });
    },
  });

  /* ---------- downloads page ---------- */
  const CSV = 'id,name,status\n1,Login,Passed\n2,Checkout,Failed\n3,Search,Passed\n';
  PA.addWidget('downloads', {
    name: 'File Downloads',
    body: () => `<p>Click a button to download a file. Playwright catches it with the <code>download</code> event.</p>
<div class="w-row"><button type="button" id="dl-csv">Download report.csv</button><button type="button" id="dl-txt">Download notes.txt</button><button type="button" id="dl-json">Download data.json</button>
<a id="dl-link" href="#" download="summary.txt">Download summary (link)</a></div>
<p id="dl-status" role="status">Last download: none</p>`,
    after: () => {
      const go = (n, c, m) => { PA.download(n, c, m); $('#dl-status').textContent = 'Last download: ' + n; };
      $('#dl-csv').addEventListener('click', () => go('report.csv', CSV, 'text/csv'));
      $('#dl-txt').addEventListener('click', () => go('notes.txt', 'Practice makes automation perfect.\n', 'text/plain'));
      $('#dl-json').addEventListener('click', () => go('data.json', JSON.stringify({ tests: 3, passed: 2 }, null, 2), 'application/json'));
      $('#dl-link').addEventListener('click', e => { e.preventDefault(); go('summary.txt', 'Summary: 3 tests, 2 passed.\n', 'text/plain'); });
    },
  });

  PA.css += `
.pa-popup{position:sticky;bottom:8px;margin:10px 8px 8px auto;width:min(380px,calc(100% - 16px));max-height:55vh;overflow:auto;background:#fff;border:2px solid #334155;border-radius:10px;box-shadow:0 10px 30px #0004;z-index:60}
.pa-popup-bar{display:flex;justify-content:space-between;align-items:center;gap:8px;background:#334155;color:#fff;padding:5px 10px;font:12px system-ui;position:sticky;top:0}
.pa-popup-bar button{background:transparent;color:#fff;border:0;cursor:pointer}
`;
})();
