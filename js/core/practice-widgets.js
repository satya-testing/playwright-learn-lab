/* Practice widgets — extra UI components to automate: radios, calendars, scrolling, tabs, accordion, modal,
   tooltip, slider, autocomplete, custom dropdowns, clicks, keys, dynamic controls, text inputs, pagination,
   progress + toasts, carousel.  Each page is registered with PA.addWidget(slug, { name, body(), after() }).
   State is created fresh on every page load, so tests always start from the same place.
   Extend: add another PA.addWidget(...) here (or from any file loaded after practice-apps.js). */
(() => {
  const PA = window.PA; if (!PA || !PA.addWidget) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = s => PA.root.querySelector(s), $$ = s => [...PA.root.querySelectorAll(s)];
  const SC = () => PA.root.parentElement || PA.root;          // the scrolling pane that holds the page
  const alive = sel => !!PA.root.querySelector(sel);
  const W = (slug, name, body, after) => PA.addWidget(slug, { name, body, after });

  /* ---------------- Radio buttons ---------------- */
  W('radios', 'Radio Buttons', () => `<p>Radio buttons let you choose exactly one option in a group.</p>
<fieldset><legend>T-shirt size</legend>${[['s', 'Small'], ['m', 'Medium'], ['l', 'Large']].map(([v, t]) => `<label class="w-inline"><input type="radio" name="size" value="${v}" id="size-${v}"> ${t}</label>`).join('')}</fieldset>
<fieldset><legend>Delivery</legend>
 <label class="w-inline"><input type="radio" name="delivery" value="standard" id="del-standard" checked> Standard (3 to 5 days)</label>
 <label class="w-inline"><input type="radio" name="delivery" value="express" id="del-express"> Express (next day)</label>
 <label class="w-inline"><input type="radio" name="delivery" value="drone" id="del-drone" disabled> Drone (coming soon)</label></fieldset>
<fieldset class="w-stars"><legend>Rate this page</legend>${[1, 2, 3, 4, 5].map(n => `<label class="w-inline"><input type="radio" name="rating" value="${n}" aria-label="${n} star${n > 1 ? 's' : ''}"> ${'★'.repeat(n)}</label>`).join('')}</fieldset>
<p id="radio-result" data-test="radio-result" role="status">Size: none · Delivery: standard · Rating: none</p>`,
  () => {
    const upd = () => { const g = n => { const c = $(`input[name=${n}]:checked`); return c ? c.value : 'none'; }; $('#radio-result').textContent = `Size: ${g('size')} · Delivery: ${g('delivery')} · Rating: ${g('rating')}`; };
    $$('input[type=radio]').forEach(r => r.addEventListener('change', upd));
  });

  /* ---------------- Calendar and date inputs ---------------- */
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  W('datepicker', 'Calendar and Dates', () => `<p>A custom calendar (pick a day, change month and year) plus the browser's native date and time inputs.</p>
<label for="cal-input">Departure date</label>
<div class="w-cal-wrap"><input id="cal-input" data-test="cal-input" readonly placeholder="dd/mm/yyyy"><button id="cal-open" type="button" aria-label="Open calendar" aria-expanded="false">📅</button></div>
<div id="cal" class="w-cal" role="dialog" aria-label="Choose a date" hidden></div>
<p id="cal-result" data-test="cal-result" role="status">No date selected</p>
<h3>Native inputs</h3>
<label>Date of birth <input type="date" id="dob" data-test="native-date" min="1950-01-01" max="2035-12-31"></label>
<label>Meeting time <input type="time" id="meeting-time" data-test="native-time"></label>
<label>Appointment <input type="datetime-local" id="appointment" data-test="native-datetime"></label>
<label>Billing month <input type="month" id="billing-month" data-test="native-month"></label>
<label>Favourite colour <input type="color" id="fav-colour" value="#16a34a" data-test="native-color"></label>
<p id="native-result" data-test="native-result" role="status">Nothing chosen yet</p>`,
  () => {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    let y = today.getFullYear(), m = today.getMonth(), sel = null;
    const pad = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const cal = $('#cal'), inp = $('#cal-input'), openBtn = $('#cal-open');
    function draw() {
      const first = new Date(y, m, 1), lead = (first.getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
      let cells = ''; for (let i = 0; i < lead; i++) cells += '<span class="w-cal-blank"></span>';
      for (let d = 1; d <= days; d++) {
        const dt = new Date(y, m, d), past = dt < today, id = iso(dt), isSel = sel && iso(sel) === id, isToday = iso(today) === id;
        cells += `<button type="button" role="gridcell" class="w-day${isSel ? ' sel' : ''}" data-date="${id}" aria-label="${MONTHS[m]} ${d}, ${y}"${isToday ? ' aria-current="date"' : ''}${isSel ? ' aria-selected="true"' : ''}${past ? ' disabled' : ''}>${d}</button>`;
      }
      const years = Array.from({ length: 7 }, (_, i) => today.getFullYear() + i);
      cal.innerHTML = `<div class="w-cal-head"><button type="button" data-nav="-1" aria-label="Previous month">‹</button>
 <select id="cal-month" aria-label="Month">${MONTHS.map((n, i) => `<option value="${i}"${i === m ? ' selected' : ''}>${n}</option>`).join('')}</select>
 <select id="cal-year" aria-label="Year">${years.map(v => `<option${v === y ? ' selected' : ''}>${v}</option>`).join('')}</select>
 <button type="button" data-nav="1" aria-label="Next month">›</button></div>
<div class="w-cal-week" aria-hidden="true">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => `<span>${d}</span>`).join('')}</div><div class="w-cal-grid" role="grid" aria-label="${MONTHS[m]} ${y}">${cells}</div>`;
    }
    const setOpen = v => { cal.hidden = !v; openBtn.setAttribute('aria-expanded', String(v)); if (v) draw(); };
    openBtn.addEventListener('click', () => setOpen(cal.hidden)); inp.addEventListener('click', () => setOpen(true));
    cal.addEventListener('click', e => {
      const nav = e.target.closest('[data-nav]'); if (nav) { m += +nav.dataset.nav; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } draw(); return; }
      const d = e.target.closest('.w-day'); if (!d || d.disabled) return;
      const [Y, M, D] = d.dataset.date.split('-').map(Number); sel = new Date(Y, M - 1, D);
      inp.value = `${pad(D)}/${pad(M)}/${Y}`; $('#cal-result').textContent = `Departure: ${DAYS[sel.getDay()]}, ${D} ${MONTHS[M - 1]} ${Y}`; setOpen(false);
    });
    cal.addEventListener('change', e => { if (e.target.id === 'cal-month') m = +e.target.value; if (e.target.id === 'cal-year') y = +e.target.value; draw(); });
    PA.root.addEventListener('keydown', function esc1(e) { if (!alive('#cal')) return PA.root.removeEventListener('keydown', esc1); if (e.key === 'Escape') setOpen(false); });
    const nat = () => { $('#native-result').textContent = ['dob', 'meeting-time', 'appointment', 'billing-month', 'fav-colour'].map(id => `${id}=${$('#' + id).value || '–'}`).join(' · '); };
    $$('input[type=date],input[type=time],input[type=datetime-local],input[type=month],input[type=color]').forEach(i => { i.addEventListener('input', nat); i.addEventListener('change', nat); });
  });
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  /* ---------------- Infinite scroll (page level) ---------------- */
  W('infinite-scroll', 'Infinite Scroll', () => `<p>Scroll down: ten more items load each time you reach the bottom (up to 50).</p>
<ul id="feed" class="w-feed">${Array.from({ length: 10 }, (_, i) => `<li data-test="feed-item">Item ${i + 1}</li>`).join('')}</ul>
<p id="feed-status" data-test="feed-status" role="status">Showing 10 of 50</p><p id="feed-loading" hidden>Loading more…</p>`,
  () => {
    let busy = false;
    const onScroll = () => {
      if (!alive('#feed')) return SC().removeEventListener('scroll', onScroll);
      const n = $$('#feed li').length; if (busy || n >= 50) return;
      const lastBox = $$('#feed li').pop().getBoundingClientRect(), view = SC().getBoundingClientRect();
      if (lastBox.bottom > view.bottom + 40) return;          // last item not near the bottom yet
      busy = true; $('#feed-loading').hidden = false;
      setTimeout(() => { if (!alive('#feed')) return; $('#feed').insertAdjacentHTML('beforeend', Array.from({ length: 10 }, (_, i) => `<li data-test="feed-item">Item ${n + i + 1}</li>`).join('')); const t = n + 10; $('#feed-status').textContent = t >= 50 ? 'You reached the end (50 of 50)' : `Showing ${t} of 50`; $('#feed-loading').hidden = true; busy = false; }, 450);
    };
    if (SC()._feedH) SC().removeEventListener('scroll', SC()._feedH);   // drop the listener of an earlier visit
    SC()._feedH = onScroll; SC().addEventListener('scroll', onScroll);
  });

  /* ---------------- Scrolling: sections, scroll boxes, sticky, back to top ---------------- */
  W('scrolling', 'Scrolling', () => `<p>A long page with anchors, two scroll boxes, a "Back to top" button and a button hidden at the very bottom.</p>
<div class="w-jump">${[1, 3, 5].map(n => `<button type="button" data-jump="section-${n}">Jump to section ${n}</button>`).join('')}</div>
<h3>Vertical scroll box</h3><div id="scrollbox" class="w-box" data-test="scrollbox" tabindex="0" aria-label="Terms and conditions">${Array.from({ length: 24 }, (_, i) => `<p>Line ${i + 1} of the terms and conditions.</p>`).join('')}<p id="box-end" data-test="box-end"><b>End of the terms.</b></p></div>
<h3>Horizontal scroll box</h3><div id="hbox" class="w-hbox" data-test="hbox" tabindex="0" aria-label="Product row">${Array.from({ length: 12 }, (_, i) => `<span class="w-card">Card ${i + 1}</span>`).join('')}<span class="w-card" id="last-card" data-test="last-card">Last card →</span></div>
${[1, 2, 3, 4, 5, 6].map(n => `<section id="section-${n}" data-test="section-${n}" class="w-sec"><h3>Section ${n}</h3><p>Content for section ${n}. Scroll further to find the next one.</p></section>`).join('')}
<button type="button" id="bottom-btn" data-test="bottom-btn">I am at the very bottom</button><p id="bottom-msg" data-test="bottom-msg" role="status"></p>
<button type="button" id="back-top" class="w-top" data-test="back-top" hidden>↑ Back to top</button>`,
  () => {
    $$('[data-jump]').forEach(b => b.addEventListener('click', () => { const t = $('#' + b.dataset.jump); if (t) t.scrollIntoView({ block: 'start' }); }));
    $('#bottom-btn').addEventListener('click', () => { $('#bottom-msg').textContent = 'You found me!'; });
    $('#back-top').addEventListener('click', () => { SC().scrollTop = 0; });
    const onS = () => { if (!alive('#back-top')) return SC().removeEventListener('scroll', onS); $('#back-top').hidden = SC().scrollTop < 300; };
    if (SC()._scrH) SC().removeEventListener('scroll', SC()._scrH);
    SC()._scrH = onS; SC().addEventListener('scroll', onS);
  });

  /* ---------------- Tabs ---------------- */
  W('tabs', 'Tabs', () => `<div class="w-tabs"><div role="tablist" aria-label="Product details">${['Overview', 'Specs', 'Reviews'].map((t, i) => `<button type="button" role="tab" id="tab-${i}" aria-selected="${i === 0}" aria-controls="panel-${i}" tabindex="${i === 0 ? 0 : -1}">${t}</button>`).join('')}</div>
<div role="tabpanel" id="panel-0" aria-labelledby="tab-0"><p>Overview: a light, waterproof trail backpack.</p></div>
<div role="tabpanel" id="panel-1" aria-labelledby="tab-1" hidden><p>Specs: 20 litres, 640 g, laptop sleeve.</p></div>
<div role="tabpanel" id="panel-2" aria-labelledby="tab-2" hidden><p>Reviews: 4.6 out of 5 from 312 testers.</p></div></div>`,
  () => {
    const tabs = $$('[role=tab]'), pick = i => tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; $('#panel-' + k).hidden = k !== i; });
    tabs.forEach((t, i) => { t.addEventListener('click', () => pick(i)); t.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + 3) % 3; pick(n); tabs[n].focus(); } }); });
  });

  /* ---------------- Accordion ---------------- */
  W('accordion', 'Accordion', () => `<p>Only one section is open at a time.</p><div class="w-acc">${[['Shipping', 'We ship within 2 working days.'], ['Returns', 'Free returns within 30 days.'], ['Warranty', 'Two years on every product.']].map(([t, b], i) => `<h3><button type="button" id="acc-btn-${i}" aria-expanded="${i === 0}" aria-controls="acc-${i}">${t}</button></h3><div id="acc-${i}" role="region" aria-labelledby="acc-btn-${i}"${i === 0 ? '' : ' hidden'}><p>${b}</p></div>`).join('')}</div>`,
  () => { const bs = $$('.w-acc h3 button'); bs.forEach((b, i) => b.addEventListener('click', () => { const open = b.getAttribute('aria-expanded') === 'true'; bs.forEach((x, k) => { const on = k === i && !open; x.setAttribute('aria-expanded', String(on)); $('#acc-' + k).hidden = !on; }); })); });

  /* ---------------- Modal dialog ---------------- */
  W('modal', 'Modal Dialog', () => `<p>Open the dialog, type a name and save. Escape or the overlay closes it.</p><button type="button" id="open-modal" data-test="open-modal">Open modal</button><p id="modal-result" data-test="modal-result" role="status">Nothing saved yet</p><div id="modal-host"></div>`,
  () => {
    const host = $('#modal-host');
    const close = () => { host.innerHTML = ''; const b = $('#open-modal'); if (b) b.focus(); };
    $('#open-modal').addEventListener('click', () => {
      SC().scrollTop = 0;
      host.innerHTML = `<div class="w-overlay" id="overlay"><div class="w-dialog" role="dialog" aria-modal="true" aria-labelledby="dlg-title"><h3 id="dlg-title">Rename project</h3><label for="proj-name">Project name</label><input id="proj-name" data-test="proj-name" autocomplete="off"><div class="w-dlg-act"><button type="button" id="dlg-save" class="shop-btn">Save</button><button type="button" id="dlg-close">Close</button></div></div></div>`;
      $('#proj-name').focus();
      $('#dlg-save').addEventListener('click', () => { const v = $('#proj-name').value.trim(); if (!v) { if (!$('#dlg-err')) $('#proj-name').insertAdjacentHTML('afterend', '<p class="w-err" id="dlg-err" role="alert">Name is required</p>'); return; } $('#modal-result').textContent = 'Saved: ' + v; close(); });
      $('#dlg-close').addEventListener('click', close);
      $('#overlay').addEventListener('click', e => { if (e.target.id === 'overlay') close(); });
    });
    PA.root.addEventListener('keydown', function k(e) { if (!alive('#modal-host')) return PA.root.removeEventListener('keydown', k); if (e.key === 'Escape' && host.innerHTML) close(); });
  });

  /* ---------------- Tooltip ---------------- */
  W('tooltips', 'Tooltips', () => `<p>Hover over, or focus, a button to see its tooltip.</p>
<div class="w-tipwrap"><button type="button" id="tip-btn" data-test="tip-btn" aria-describedby="tip-1">Hover me</button><span id="tip-1" role="tooltip" hidden>I am a tooltip</span></div>
<div class="w-tipwrap"><button type="button" id="tip-help" aria-label="Help" aria-describedby="tip-2">?</button><span id="tip-2" role="tooltip" hidden>Passwords need at least 8 characters</span></div>`,
  () => {
    const pairs = [['tip-btn', 'tip-1'], ['tip-help', 'tip-2']];
    const sync = active => pairs.forEach(([b, t]) => { $('#' + t).hidden = b !== active; });
    PA.root.addEventListener('mouseover', function mo(e) { if (!alive('#tip-btn')) return PA.root.removeEventListener('mouseover', mo); const b = e.target.closest && e.target.closest('#tip-btn,#tip-help'); sync(b ? b.id : null); });
    PA.root.addEventListener('focusin', e => { if (e.target.id === 'tip-btn' || e.target.id === 'tip-help') sync(e.target.id); });
    PA.root.addEventListener('focusout', e => { if (e.target.id === 'tip-btn' || e.target.id === 'tip-help') sync(null); });
    PA.root.addEventListener('mouseout', e => { if (e.target.id === 'tip-btn' || e.target.id === 'tip-help') sync(null); });
  });

  /* ---------------- Sliders ---------------- */
  W('sliders', 'Sliders', () => `<label for="volume">Volume</label><input type="range" id="volume" data-test="volume" min="0" max="100" step="5" value="20"><output id="volume-out" data-test="volume-out" for="volume">20</output>
<h3>Custom ARIA slider</h3><p>Focus it and use the arrow keys, Home and End.</p>
<div id="level" data-test="level" class="w-slider" role="slider" tabindex="0" aria-label="Level" aria-valuemin="0" aria-valuemax="10" aria-valuenow="5"><span class="w-thumb" style="left:50%"></span></div><p>Level: <b id="level-val" data-test="level-val">5</b></p>`,
  () => {
    const v = $('#volume'), o = $('#volume-out'); const f = () => { o.textContent = v.value; }; v.addEventListener('input', f); v.addEventListener('change', f);
    const s = $('#level'); let n = 5; const set = x => { n = Math.max(0, Math.min(10, x)); s.setAttribute('aria-valuenow', String(n)); $('#level-val').textContent = n; s.firstChild.style.left = n * 10 + '%'; };
    s.addEventListener('keydown', e => { const k = { ArrowRight: n + 1, ArrowUp: n + 1, ArrowLeft: n - 1, ArrowDown: n - 1, Home: 0, End: 10 }[e.key]; if (k !== undefined) { e.preventDefault(); set(k); } });
    s.addEventListener('click', e => { const r = s.getBoundingClientRect(); if (r.width) set(Math.round((e.clientX - r.left) / r.width * 10)); });
  });

  /* ---------------- Autocomplete ---------------- */
  const COUNTRIES = ['Argentina', 'Australia', 'Austria', 'Belgium', 'Brazil', 'Canada', 'Chile', 'China', 'Denmark', 'Egypt', 'Finland', 'France', 'Germany', 'Greece', 'India', 'Indonesia', 'Ireland', 'Italy', 'Japan', 'Kenya', 'Mexico', 'Nepal', 'Netherlands', 'Norway', 'Peru', 'Poland', 'Portugal', 'Singapore', 'Spain', 'Sweden', 'Switzerland', 'Thailand', 'Turkey', 'United Kingdom', 'United States', 'Vietnam'];
  W('autocomplete', 'Autocomplete', () => `<p>Type two letters, then pick a country with the mouse or the arrow keys and Enter.</p>
<label for="country-ac">Country</label><div class="w-ac"><input id="country-ac" data-test="country-ac" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="ac-list" autocomplete="off" placeholder="Start typing…"><ul id="ac-list" role="listbox" aria-label="Countries" hidden></ul></div>
<p id="ac-result" data-test="ac-result" role="status">Nothing selected</p>`,
  () => {
    const inp = $('#country-ac'), list = $('#ac-list'); let hi = -1, items = [];
    const open = v => { list.hidden = !v; inp.setAttribute('aria-expanded', String(v)); };
    const show = () => { hi = -1; const q = inp.value.trim().toLowerCase(); if (q.length < 2) { open(false); return; } items = COUNTRIES.filter(c => c.toLowerCase().includes(q)).slice(0, 8); list.innerHTML = items.length ? items.map((c, i) => `<li role="option" id="opt-${i}" aria-selected="false">${esc(c)}</li>`).join('') : '<li role="presentation" class="w-none">No matches</li>'; open(true); };
    const pick = c => { inp.value = c; $('#ac-result').textContent = 'Selected: ' + c; open(false); };
    const mark = () => { $$('#ac-list [role=option]').forEach((li, i) => li.setAttribute('aria-selected', String(i === hi))); if (hi >= 0) inp.setAttribute('aria-activedescendant', 'opt-' + hi); else inp.removeAttribute('aria-activedescendant'); };
    inp.addEventListener('input', show);
    inp.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); if (list.hidden) show(); hi = Math.min(items.length - 1, hi + 1); mark(); } else if (e.key === 'ArrowUp') { e.preventDefault(); hi = Math.max(0, hi - 1); mark(); } else if (e.key === 'Enter' && hi >= 0) { e.preventDefault(); pick(items[hi]); } else if (e.key === 'Escape') open(false); });
    list.addEventListener('click', e => { const li = e.target.closest('[role=option]'); if (li) pick(li.textContent); });
  });

  /* ---------------- Custom dropdowns, menus and dependent selects ---------------- */
  const REGIONS = { India: ['Karnataka', 'Maharashtra', 'Tamil Nadu'], USA: ['California', 'Texas', 'New York'], Germany: ['Bavaria', 'Berlin'] };
  W('custom-dropdown', 'Custom Dropdowns', () => `<h3>Listbox dropdown</h3><div class="w-dd"><button type="button" id="fw-btn" data-test="fw-btn" aria-haspopup="listbox" aria-expanded="false">Select a framework ▾</button>
<ul id="fw-list" role="listbox" aria-label="Frameworks" hidden>${['Playwright', 'Cypress', 'Selenium', 'WebdriverIO', 'Puppeteer'].map(f => `<li role="option" aria-selected="false" data-v="${f}">${f}</li>`).join('')}</ul></div><p id="fw-result" data-test="fw-result" role="status">Nothing chosen</p>
<h3>Action menu</h3><div class="w-dd"><button type="button" id="menu-btn" aria-haspopup="menu" aria-expanded="false">Actions ▾</button><ul id="menu-list" role="menu" aria-label="Actions" hidden>${['New file', 'Rename', 'Delete'].map(a => `<li role="menuitem" tabindex="-1">${a}</li>`).join('')}</ul></div><p id="menu-result" data-test="menu-result" role="status">No action yet</p>
<h3>Dependent dropdowns</h3><label for="country-sel">Country</label><select id="country-sel" data-test="country-sel"><option value="">Choose a country</option>${Object.keys(REGIONS).map(c => `<option>${c}</option>`).join('')}</select>
<label for="state-sel">State or region</label><select id="state-sel" data-test="state-sel" disabled><option value="">Choose a country first</option></select>`,
  () => {
    const wire = (btn, list, onPick) => {
      const set = v => { list.hidden = !v; btn.setAttribute('aria-expanded', String(v)); };
      btn.addEventListener('click', () => set(list.hidden));
      list.addEventListener('click', e => { const li = e.target.closest('li'); if (li) { onPick(li); set(false); } });
      btn.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    };
    wire($('#fw-btn'), $('#fw-list'), li => { $$('#fw-list li').forEach(x => x.setAttribute('aria-selected', String(x === li))); $('#fw-btn').textContent = li.dataset.v + ' ▾'; $('#fw-result').textContent = 'Chosen: ' + li.dataset.v; });
    wire($('#menu-btn'), $('#menu-list'), li => { $('#menu-result').textContent = 'Action: ' + li.textContent; });
    $('#country-sel').addEventListener('change', e => { const s = $('#state-sel'), r = REGIONS[e.target.value]; s.disabled = !r; s.innerHTML = r ? '<option value="">Choose a region</option>' + r.map(x => `<option>${x}</option>`).join('') : '<option value="">Choose a country first</option>'; });
  });

  /* ---------------- Click types ---------------- */
  W('clicks', 'Click Types', () => `<p>Click, double-click, right-click and shift-click targets. The last action shows below.</p>
<div class="w-row"><button type="button" id="click-btn" data-test="click-btn">Click me</button><button type="button" id="dbl-btn" data-test="dbl-btn">Double-click me</button><button type="button" id="shift-btn" data-test="shift-btn">Shift-click me</button><button type="button" id="disabled-btn" disabled>I am disabled</button></div>
<div id="ctx-area" class="w-ctx" data-test="ctx-area" tabindex="0">Right-click here</div><ul id="ctx-menu" role="menu" class="w-menu" hidden>${['Copy', 'Paste', 'Delete'].map(a => `<li role="menuitem" tabindex="-1">${a}</li>`).join('')}</ul>
<div id="late-wrap"><p id="late-note">A button appears after 2 seconds…</p></div>
<p>Clicks so far: <b id="click-count" data-test="click-count">0</b></p><p id="click-result" data-test="click-result" role="status">No action yet</p>`,
  () => {
    const say = t => { $('#click-result').textContent = t; }; let n = 0;
    $('#click-btn').addEventListener('click', () => { n++; $('#click-count').textContent = n; say('Single click'); });
    $('#dbl-btn').addEventListener('dblclick', () => say('Double click'));
    $('#shift-btn').addEventListener('click', e => say(e.shiftKey ? 'Shift+click' : 'Plain click (hold Shift)'));
    const m = $('#ctx-menu');
    $('#ctx-area').addEventListener('contextmenu', e => { e.preventDefault(); m.hidden = false; say('Context menu opened'); });
    m.addEventListener('click', e => { const li = e.target.closest('li'); if (li) { say('Menu: ' + li.textContent); m.hidden = true; } });
    setTimeout(() => { if (!alive('#late-wrap')) return; $('#late-wrap').innerHTML = '<button type="button" id="late-btn" data-test="late-btn">I appeared late</button>'; $('#late-btn').addEventListener('click', () => say('Late button clicked')); }, 2000);
  });

  /* ---------------- Keyboard ---------------- */
  W('keys', 'Key Presses', () => `<p>Press keys inside the box, or use the shortcuts: <kbd>Ctrl+K</kbd> opens search, arrow keys move the square.</p>
<label for="key-input">Type or press a key</label><input id="key-input" data-test="key-input" autocomplete="off"><p id="key-result" data-test="key-result" role="status">You pressed: nothing yet</p>
<div id="pad" data-test="pad" class="w-pad" tabindex="0" aria-label="Move pad"><span id="sq" class="w-sq" style="left:50px;top:50px"></span></div><p>Position: <b id="pos" data-test="pos">50,50</b></p>
<p id="search-state" data-test="search-state" role="status">Search closed</p>`,
  () => {
    $('#key-input').addEventListener('keydown', e => { $('#key-result').textContent = 'You pressed: ' + (e.key === ' ' ? 'Space' : e.key); });
    let x = 50, y = 50; $('#pad').addEventListener('keydown', e => { const d = { ArrowRight: [10, 0], ArrowLeft: [-10, 0], ArrowDown: [0, 10], ArrowUp: [0, -10] }[e.key]; if (!d) return; e.preventDefault(); x = Math.max(0, Math.min(180, x + d[0])); y = Math.max(0, Math.min(100, y + d[1])); const s = $('#sq'); s.style.left = x + 'px'; s.style.top = y + 'px'; $('#pos').textContent = `${x},${y}`; });
    PA.root.addEventListener('keydown', function k(e) { if (!alive('#search-state')) return PA.root.removeEventListener('keydown', k); if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#search-state').textContent = 'Search opened'; } if (e.key === 'Escape') $('#search-state').textContent = 'Search closed'; });
  });

  /* ---------------- Dynamic controls ---------------- */
  W('dynamic-controls', 'Dynamic Controls', () => `<p>Controls that change after a short wait. No <code>waitForTimeout</code> needed.</p>
<div id="chk-box"><label class="w-inline"><input type="checkbox" id="dc-check" data-test="dc-check"> A checkbox</label></div><button type="button" id="dc-remove" data-test="dc-remove">Remove</button>
<div><input id="dc-input" data-test="dc-input" disabled placeholder="I start disabled"><button type="button" id="dc-enable" data-test="dc-enable">Enable</button></div>
<p id="dc-loading" hidden role="status">Wait for it…</p><p id="message" data-test="message" role="status"></p>`,
  () => {
    const busy = (on, msg) => { $('#dc-loading').hidden = !on; $('#dc-remove').disabled = on; $('#dc-enable').disabled = on; if (msg !== undefined) $('#message').textContent = msg; };
    $('#dc-remove').addEventListener('click', e => { const gone = !$('#dc-check'); busy(true, ''); setTimeout(() => { if (!alive('#chk-box')) return; $('#chk-box').innerHTML = gone ? '<label class="w-inline"><input type="checkbox" id="dc-check" data-test="dc-check"> A checkbox</label>' : ''; e.target.textContent = gone ? 'Remove' : 'Add'; busy(false, gone ? "It's back!" : "It's gone!"); }, 1500); });
    $('#dc-enable').addEventListener('click', e => { const was = $('#dc-input').disabled; busy(true, ''); setTimeout(() => { if (!alive('#dc-input')) return; $('#dc-input').disabled = !was; e.target.textContent = was ? 'Disable' : 'Enable'; busy(false, was ? "It's enabled!" : "It's disabled!"); }, 1500); });
  });

  /* ---------------- Text inputs ---------------- */
  W('text-inputs', 'Text Inputs', () => `<form class="w-form" onsubmit="return false"><label for="ti-text">Text</label><input id="ti-text" data-test="ti-text">
<label for="ti-email">Email</label><input id="ti-email" type="email" data-test="ti-email" placeholder="you@example.com">
<label for="ti-num">Quantity (1 to 10)</label><input id="ti-num" type="number" min="1" max="10" value="1" data-test="ti-num">
<label for="ti-pw">Password</label><div class="w-inline"><input id="ti-pw" type="password" data-test="ti-pw"><button type="button" id="ti-show" aria-controls="ti-pw">Show</button></div>
<label for="bio">Bio</label><textarea id="bio" data-test="bio" rows="3" maxlength="100"></textarea><small id="bio-count" data-test="bio-count">0 / 100</small>
<label for="ti-ro">Read-only</label><input id="ti-ro" value="Cannot edit me" readonly><label for="ti-dis">Disabled</label><input id="ti-dis" value="Disabled" disabled>
<label for="notes">Notes (contenteditable)</label><div id="notes" data-test="notes" class="w-ce" contenteditable="true" role="textbox" aria-label="Notes"></div><small id="notes-echo" data-test="notes-echo">Echo: </small></form>`,
  () => {
    $('#ti-show').addEventListener('click', e => { const p = $('#ti-pw'), show = p.type === 'password'; p.type = show ? 'text' : 'password'; e.target.textContent = show ? 'Hide' : 'Show'; });
    $('#bio').addEventListener('input', e => { $('#bio-count').textContent = `${e.target.value.length} / 100`; });
    $('#notes').addEventListener('input', e => { $('#notes-echo').textContent = 'Echo: ' + e.target.textContent; });
  });

  /* ---------------- Pagination, select-all and page size ---------------- */
  W('pagination', 'Pagination and Selection', () => `<div id="pg-root"></div>`,
  () => {
    const ROLES = ['Tester', 'Developer', 'Designer', 'Manager'], CITIES = ['Pune', 'Berlin', 'Austin', 'Lagos', 'Oslo'];
    const rows = Array.from({ length: 47 }, (_, i) => ({ id: i + 1, name: `User ${String(i + 1).padStart(2, '0')}`, role: ROLES[i % 4], city: CITIES[i % 5] }));
    let page = 1, size = 5; const sel = new Set();
    const draw = () => {
      const pages = Math.ceil(rows.length / size); page = Math.min(page, pages); const cur = rows.slice((page - 1) * size, page * size);
      PA.root.querySelector('#pg-root').innerHTML = `<label for="page-size">Rows per page</label><select id="page-size" data-test="page-size">${[5, 10, 20].map(n => `<option${n === size ? ' selected' : ''}>${n}</option>`).join('')}</select>
<table class="w-table" id="pg-table" data-test="pg-table"><thead><tr><th><input type="checkbox" id="select-all" aria-label="Select all rows on this page"></th><th>ID</th><th>Name</th><th>Role</th><th>City</th></tr></thead><tbody>${cur.map(r => `<tr><td><input type="checkbox" data-id="${r.id}" aria-label="Select ${r.name}"${sel.has(r.id) ? ' checked' : ''}></td><td>${r.id}</td><td>${r.name}</td><td>${r.role}</td><td>${r.city}</td></tr>`).join('')}</tbody></table>
<nav class="w-pager" aria-label="Pagination"><button type="button" data-p="prev"${page === 1 ? ' disabled' : ''}>Previous</button>${Array.from({ length: pages }, (_, i) => `<button type="button" data-p="${i + 1}"${i + 1 === page ? ' aria-current="page"' : ''}>${i + 1}</button>`).join('')}<button type="button" data-p="next"${page === pages ? ' disabled' : ''}>Next</button></nav>
<p id="sel-count" data-test="sel-count" role="status">${sel.size} selected · Page ${page} of ${pages}</p>`;
      const all = $('#select-all'), n = cur.filter(r => sel.has(r.id)).length; all.checked = n === cur.length; all.indeterminate = n > 0 && n < cur.length;
    };
    PA.root.addEventListener('click', function c(e) { if (!alive('#pg-root')) return PA.root.removeEventListener('click', c); const b = e.target.closest('[data-p]'); if (!b || b.disabled) return; const p = b.dataset.p; page = p === 'prev' ? page - 1 : p === 'next' ? page + 1 : +p; draw(); });
    PA.root.addEventListener('change', function ch(e) {
      if (!alive('#pg-root')) return PA.root.removeEventListener('change', ch); const t = e.target;
      if (t.id === 'page-size') { size = +t.value; page = 1; draw(); }
      else if (t.id === 'select-all') { rows.slice((page - 1) * size, page * size).forEach(r => t.checked ? sel.add(r.id) : sel.delete(r.id)); draw(); }
      else if (t.dataset && t.dataset.id) { t.checked ? sel.add(+t.dataset.id) : sel.delete(+t.dataset.id); draw(); }
    });
    draw();
  });

  /* ---------------- Progress bar, toasts and spinners ---------------- */
  W('progress-toasts', 'Progress and Toasts', () => `<p>Things that appear and disappear on their own: wait for them with assertions.</p>
<button type="button" id="dl-start" data-test="dl-start">Start download</button><div id="dl-bar" role="progressbar" aria-label="Download" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" class="w-prog" hidden><i style="width:0%"></i></div><p id="dl-text" data-test="dl-text" role="status"></p>
<button type="button" id="toast-btn" data-test="toast-btn">Show toast</button><div id="toasts" class="w-toasts" aria-live="polite"></div>
<button type="button" id="spin-btn" data-test="spin-btn">Load data</button><p id="spin" hidden aria-busy="true">⏳ Loading…</p><p id="spin-done" data-test="spin-done" role="status" hidden>Data loaded</p>`,
  () => {
    $('#dl-start').addEventListener('click', () => { const bar = $('#dl-bar'); bar.hidden = false; let v = 0; $('#dl-text').textContent = 'Downloading…'; const iv = setInterval(() => { if (!alive('#dl-bar')) return clearInterval(iv); v = Math.min(100, v + 5); bar.setAttribute('aria-valuenow', String(v)); bar.firstChild.style.width = v + '%'; if (v >= 100) { clearInterval(iv); $('#dl-text').textContent = 'Download complete'; } }, 120); });
    let tn = 0; $('#toast-btn').addEventListener('click', () => { const t = document.createElement('div'); t.className = 'w-toast'; t.setAttribute('role', 'status'); t.textContent = 'Saved successfully' + (tn++ ? ' #' + tn : ''); $('#toasts').appendChild(t); setTimeout(() => t.remove(), 3000); });
    $('#spin-btn').addEventListener('click', () => { $('#spin').hidden = false; $('#spin-done').hidden = true; setTimeout(() => { if (!alive('#spin')) return; $('#spin').hidden = true; $('#spin-done').hidden = false; }, 1800); });
  });

  /* ---------------- Carousel ---------------- */
  W('carousel', 'Carousel', () => `<div class="w-car" role="region" aria-roledescription="carousel" aria-label="Featured products"><div id="slide" class="w-slide" data-test="slide" aria-live="polite" style="background:#dbeafe">Slide 1 of 4: Trail Backpack</div>
<div class="w-dlg-act"><button type="button" id="car-prev" aria-label="Previous slide">‹ Prev</button><button type="button" id="car-next" aria-label="Next slide">Next ›</button></div>
<div id="dots">${[1, 2, 3, 4].map(n => `<button type="button" class="w-dot" data-n="${n - 1}" aria-label="Go to slide ${n}"${n === 1 ? ' aria-current="true"' : ''}></button>`).join('')}</div></div>`,
  () => {
    const S = [['Trail Backpack', '#dbeafe'], ['Bike Light', '#fef9c3'], ['Classic T-Shirt', '#dcfce7'], ['Fleece Jacket', '#fce7f3']]; let i = 0;
    const go = n => { i = (n + 4) % 4; const s = $('#slide'); s.textContent = `Slide ${i + 1} of 4: ${S[i][0]}`; s.style.background = S[i][1]; $$('#dots button').forEach((d, k) => { if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); }); };
    $('#car-prev').addEventListener('click', () => go(i - 1)); $('#car-next').addEventListener('click', () => go(i + 1));
    $('#dots').addEventListener('click', e => { const d = e.target.closest('[data-n]'); if (d) go(+d.dataset.n); });
  });

  // Update the card on the practice home page.
  const app = PA.apps.find(a => a.path === '/widgets');
  if (app) app.desc = 'Checkboxes, radios, dropdowns, calendar, scrolling, tabs, modal, autocomplete, sliders, clicks, keys, tables, upload, drag and drop, Shadow DOM, new tabs and popups, file downloads and more.';

  PA.css += `
.w-page fieldset{border:1px solid #e2e8f0;border-radius:8px;margin:10px 0;padding:8px 12px}.w-page fieldset legend{font-weight:600;padding:0 4px}.w-inline{display:flex;gap:6px;align-items:center;margin-top:4px}
.w-page h3{margin:16px 0 4px;font-size:16px}.w-page kbd{font:12px ui-monospace,monospace;background:#f1f5f9;border:1px solid #cbd5e1;border-radius:4px;padding:1px 5px}
.w-cal-wrap{display:flex;gap:6px;align-items:center}.w-cal{border:1px solid #cbd5e1;border-radius:10px;padding:10px;width:max-content;max-width:100%;background:#fff;box-shadow:0 6px 18px #0002;margin:6px 0}.w-cal[hidden]{display:none}
.w-cal-head{display:flex;gap:6px;align-items:center;justify-content:space-between;margin-bottom:6px}.w-cal-head select{margin:0!important}.w-cal-week,.w-cal-grid{display:grid;grid-template-columns:repeat(7,34px);gap:2px;text-align:center}.w-cal-week span{font-size:12px;color:#64748b}
.w-day{width:34px;height:32px;padding:0!important;margin:0!important;border:1px solid transparent!important;border-radius:6px!important;background:#fff!important}.w-day:hover:not([disabled]){background:#e0f2fe!important}.w-day[aria-current=date]{border-color:#2563eb!important}.w-day.sel{background:#2563eb!important;color:#fff}.w-day[disabled]{color:#cbd5e1;cursor:not-allowed}
.w-feed{list-style:none;padding:0;margin:0}.w-feed li{height:84px;display:grid;align-items:center;padding:0 14px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:8px;background:#f8fafc}
.w-box{height:150px;overflow:auto;border:1px solid #cbd5e1;border-radius:8px;padding:6px 12px}.w-hbox{display:flex;gap:8px;overflow-x:auto;border:1px solid #cbd5e1;border-radius:8px;padding:8px;width:100%;box-sizing:border-box}.w-card{flex:none;width:130px;height:70px;display:grid;place-items:center;background:#f1f5f9;border-radius:8px}
.w-sec{min-height:360px;border-top:1px dashed #cbd5e1;margin-top:10px}.w-top{position:sticky;bottom:10px;float:right}.w-top[hidden]{display:none}.w-jump{display:flex;gap:6px;flex-wrap:wrap;position:sticky;top:0;background:#fff;padding:4px 0;z-index:2}
.w-tabs [role=tablist]{display:flex;gap:4px;border-bottom:1px solid #e2e8f0}.w-tabs [role=tab]{border:0;border-bottom:3px solid transparent;border-radius:0;margin:0}.w-tabs [role=tab][aria-selected=true]{border-bottom-color:#2563eb;font-weight:700}[role=tabpanel]{padding:10px 2px}[role=tabpanel][hidden]{display:none}
.w-acc h3{margin:0}.w-acc h3 button{width:100%;text-align:left;margin:4px 0;border-radius:6px;background:#f8fafc}.w-acc [role=region]{padding:4px 10px}.w-acc [hidden]{display:none}
.w-overlay{position:absolute;inset:0;background:#0007;display:grid;place-items:center;z-index:9}.w-dialog{background:#fff;border-radius:10px;padding:16px;width:min(320px,90%)}.w-dialog input{width:100%;box-sizing:border-box}.w-dlg-act{display:flex;gap:8px;margin-top:10px}
.w-tipwrap{position:relative;display:inline-block;margin:14px 18px 40px 0}[role=tooltip]{position:absolute;top:100%;left:0;margin-top:6px;background:#0f172a;color:#fff;font-size:13px;padding:5px 9px;border-radius:6px;white-space:nowrap;z-index:5}[role=tooltip][hidden]{display:none}
.w-page input[type=range]{width:220px;vertical-align:middle;padding:0}.w-slider{position:relative;width:240px;height:8px;background:#cbd5e1;border-radius:4px;margin:16px 0}.w-thumb{position:absolute;top:-6px;width:20px;height:20px;margin-left:-10px;border-radius:50%;background:#2563eb}.w-slider:focus-visible{outline:2px solid #2563eb;outline-offset:6px}
.w-ac,.w-dd{position:relative;display:inline-block}.w-ac input{width:260px}[role=listbox],[role=menu]{list-style:none;margin:2px 0 0;padding:4px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;box-shadow:0 6px 18px #0002;min-width:160px;position:absolute;z-index:6}[role=listbox][hidden],[role=menu][hidden]{display:none}
[role=option],[role=menuitem]{padding:6px 10px;border-radius:6px;cursor:pointer}[role=option]:hover,[role=option][aria-selected=true],[role=menuitem]:hover{background:#e0f2fe}.w-none{padding:6px 10px;color:#64748b}
.w-row{display:flex;gap:8px;flex-wrap:wrap}.w-ctx{border:2px dashed #94a3b8;border-radius:8px;padding:22px;text-align:center;margin:10px 0;user-select:none}.w-menu{position:relative!important;display:inline-block}
.w-pad{position:relative;width:200px;height:120px;border:2px solid #334155;border-radius:8px;margin:8px 0}.w-pad:focus-visible{outline:2px solid #2563eb}.w-sq{position:absolute;width:20px;height:20px;background:#16a34a;border-radius:4px}
.w-ce{min-height:60px;border:1px solid #cbd5e1;border-radius:6px;padding:7px}.w-pager{display:flex;gap:4px;flex-wrap:wrap;margin:10px 0}.w-pager button[aria-current=page]{background:#2563eb;color:#fff;border-color:#2563eb}.w-pager button[disabled]{opacity:.45;cursor:not-allowed}
.w-prog{height:14px;background:#e2e8f0;border-radius:7px;overflow:hidden;margin:8px 0}.w-prog[hidden]{display:none}.w-prog i{display:block;height:100%;background:#16a34a;transition:width .1s}
.w-toasts{position:sticky;bottom:8px;display:grid;gap:6px;justify-items:end;min-height:4px}.w-toast{background:#0f172a;color:#fff;padding:8px 14px;border-radius:8px;font-size:14px}
.w-car{max-width:360px}.w-slide{height:140px;display:grid;place-items:center;border-radius:10px;font-weight:600;text-align:center;padding:8px}.w-dot{width:12px;height:12px;padding:0!important;border-radius:50%!important;background:#cbd5e1!important;border:0!important;margin:8px 4px 0 0!important}.w-dot[aria-current=true]{background:#2563eb!important}
.w-ac li.w-none{cursor:default}
`;
})();
