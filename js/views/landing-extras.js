/* Welcome page extras: live test-run hero, stats strip, tip + question of the day, what's-new ticker, confetti.
   Used by landing.js:  Lab.landingExtras.heroHTML() / statsHTML() / dailyHTML() / tickerHTML(), then mount(el) after render, stop() on close.
   Extend: push to Lab.landingExtras.tips, .snippets. */
(() => {
  const C = Lab.content, esc = Lab.esc;
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const X = Lab.landingExtras = { token: 0, timers: [] };

  /* ---- 1. Live test-run hero ---- */
  X.snippets = [
    { title: 'login.spec.ts', lines: [
      ["test('Verify user can log in', async ({ page }) => {", ''],
      ["  await page.goto('/login');", '112ms'],
      ["  await page.getByLabel('Username').fill('satya');", '38ms'],
      ["  await page.getByRole('button', { name: 'Login' }).click();", '64ms'],
      ["  await expect(page).toHaveURL(/dashboard/);", '21ms'],
      ['});', ''] ], done: '1 passed (1.2s)' },
    { title: 'cart.spec.ts', lines: [
      ["test('Verify item can be added to cart', async ({ page }) => {", ''],
      ["  await page.goto('/shop');", '98ms'],
      ["  await page.getByTestId('add-to-cart').first().click();", '45ms'],
      ["  await expect(page.getByTestId('cart-count')).toHaveText('1');", '27ms'],
      ['});', ''] ], done: '1 passed (0.9s)' },
    { title: 'api.spec.ts', lines: [
      ["test('Validate users API returns 200', async ({ request }) => {", ''],
      ["  const res = await request.get('/users');", '73ms'],
      ["  expect(res.status()).toBe(200);", '3ms'],
      ["  expect(await res.json()).toHaveLength(10);", '5ms'],
      ['});', ''] ], done: '1 passed (0.4s)' },
  ];
  X.heroHTML = () => `<div class="ld-term" role="img" aria-label="Animated example: a Playwright test is typed and passes">
      <div class="ld-term-bar" aria-hidden="true"><i></i><i></i><i></i><span id="ldt-title">login.spec.ts</span></div>
      <pre class="ld-term-body" id="ldt" aria-hidden="true"></pre>
      <div class="ld-term-foot" aria-hidden="true"><span class="ld-term-pill" id="ldt-pill" hidden></span></div></div>`;
  const wait = (ms, tok) => new Promise(r => { const t = setTimeout(() => r(tok === X.token), ms); X.timers.push(t); });
  async function runHero(tok) {
    const body = document.getElementById('ldt'), title = document.getElementById('ldt-title'), pill = document.getElementById('ldt-pill');
    if (!body) return;
    const paint = (sn, upto, full) => {
      body.textContent = '';
      sn.lines.forEach((l, i) => {
        if (i > upto) return;
        const row = document.createElement('div'); row.className = 'ld-tl';
        const code = document.createElement('span'); code.textContent = (i === upto && !full) ? l[0].slice(0, X.cut) : l[0]; row.appendChild(code);
        if (l[1] && (i < upto || full)) { const ok = document.createElement('span'); ok.className = 'ld-tok'; ok.textContent = ' ✓ ' + l[1]; row.appendChild(ok); }
        if (i === upto && !full) { const c = document.createElement('span'); c.className = 'ld-caret'; row.appendChild(c); }
        body.appendChild(row);
      });
    };
    let n = 0;
    while (tok === X.token) {
      const sn = X.snippets[n++ % X.snippets.length];
      title.textContent = sn.title; pill.hidden = true; pill.textContent = '';
      if (reduce()) { paint(sn, sn.lines.length - 1, true); pill.hidden = false; pill.textContent = '✓ ' + sn.done; return; }
      for (let i = 0; i < sn.lines.length; i++) {
        const len = sn.lines[i][0].length;
        for (let k = 0; k <= len; k += 2) { X.cut = k; paint(sn, i, false); if (!await wait(26, tok)) return; }
        X.cut = len; paint(sn, i, false); if (!await wait(sn.lines[i][1] ? 260 : 120, tok)) return;
      }
      paint(sn, sn.lines.length - 1, true); pill.hidden = false; pill.textContent = '✓ ' + sn.done;
      if (!await wait(3200, tok)) return;
    }
  }

  /* ---- 4. Stats strip ---- */
  const deckTotal = () => { try { return (Lab.decks ? Lab.decks() : []).reduce((a, d) => a + d.cards.length, 0); } catch (e) { return 0; } };
  const stats = () => [
    ['Lessons', (C.book && C.book.chapters.length) || 0],
    ['Challenges', (C.challenges || []).length],
    ['Interview cards', deckTotal()],
    ['Typing topics', (C.typing || []).length],
  ].filter(s => s[1] > 0);
  X.statsHTML = () => { const s = stats(); return s.length ? `<section class="ld-stats" aria-label="At a glance">${s.map(([l, v]) => `<div class="ld-stat"><b data-count="${v}">${v}</b><span>${esc(l)}</span></div>`).join('')}</section>` : ''; };
  function countUp(root, tok) {
    root.querySelectorAll('[data-count]').forEach(b => {
      const to = +b.dataset.count; if (reduce() || !to) return;
      const t0 = performance.now(), dur = 1000;
      const step = now => { if (tok !== X.token || !b.isConnected) return; const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); b.textContent = Math.round(to * e); if (p < 1) requestAnimationFrame(step); else b.textContent = to; };
      b.textContent = 0; requestAnimationFrame(step);
    });
  }

  /* ---- 3. Tip + question of the day ---- */
  X.tips = [
    ['Prefer user-facing locators', 'Start with getByRole, getByLabel and getByText. They read like the page and survive markup changes.'],
    ['Never sleep in a test', 'Replace waitForTimeout with an assertion such as expect(locator).toBeVisible(). It waits only as long as needed.'],
    ['Use web-first assertions', 'await expect(locator).toHaveText(...) retries until it passes. A plain expect(await locator.textContent()) does not.'],
    ['One behaviour per test', 'Small, independent tests fail with a clear reason and can run in parallel.'],
    ['Reuse login with storageState', 'Log in once in a setup project and save the state, so every test starts already signed in.'],
    ['Debug with the trace viewer', 'Set trace: "on-first-retry", then open the report to step through actions, network and DOM snapshots.'],
    ['Use getByTestId for stable hooks', 'When there is no good role or label, ask for a data-testid. It is a contract between dev and test.'],
    ['Mock only what you must', 'page.route() makes tests fast and deterministic, but keep a few true end-to-end runs for confidence.'],
    ['Check the locator count', 'If a locator matches many elements, strict mode errors. Narrow it with filter() or a parent locator.'],
    ['Group steps with test.step()', 'Named steps make reports and traces readable, especially in long end-to-end flows.'],
    ['Run headed to see it, UI mode to debug', 'npx playwright test --ui gives a time-travel view of every action.'],
    ['Use fixtures instead of beforeEach copies', 'Fixtures set up exactly what a test asks for, and clean up automatically.'],
    ['Soft assertions collect failures', 'expect.soft() lets a test keep going and reports every failed check at the end.'],
    ['Keep test data out of the test', 'Drive tests from arrays or JSON so adding a case is one line, not a new test.'],
    ['Name negative cases first', 'Verify that invalid input is rejected before you verify the happy path. It finds more bugs early.'],
    ['Tag tests for smart runs', 'Add @smoke or @regression to titles and run with --grep to match the pipeline stage.'],
    ['Shard in CI', '--shard=1/4 splits the suite across machines. Merge the blob reports afterwards.'],
    ['Auto-wait is not magic', 'Playwright waits for actionability, not for your data. Assert the result you actually need.'],
    ['Screenshot on failure only', 'screenshot: "only-on-failure" keeps reports light and still shows what went wrong.'],
    ['Wrap repeated actions in one helper', 'A small wrapper.ts with click, fill and getText keeps specs short and fixes land in one place.'],
  ];
  const dayIdx = () => { const d = new Date(); return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 864e5); };
  let tipI = null, qI = null;
  const allQs = () => { try { const d = Lab.decks ? Lab.decks() : []; const prefer = d.filter(x => ['ch63', 'ch64', 'ch65', 'ch66'].includes(x.id)); return prefer.flatMap(x => x.cards).filter(c => c.q && c.a); } catch (e) { return []; } };
  X.dailyHTML = () => {
    const qs = allQs();
    if (tipI === null) tipI = dayIdx() % X.tips.length;
    if (qI === null && qs.length) qI = (dayIdx() * 7) % qs.length;
    const tip = X.tips[tipI];
    return `<section class="ld-daily" aria-label="Daily practice">
      <article class="ld-card" id="ld-tip"><small>Tip of the day</small><h3>${esc(tip[0])}</h3><p>${esc(tip[1])}</p><div class="ld-card-act"><button class="ld-mini" data-x="tip">Another tip</button></div></article>
      ${qs.length ? `<article class="ld-card" id="ld-qcard"><small>Interview question of the day</small><h3>${esc(qs[qI].q)}</h3><div class="ld-ans" id="ld-ans" hidden>${qs[qI].a}</div><div class="ld-card-act"><button class="ld-mini pri" data-x="ans" aria-expanded="false" aria-controls="ld-ans">Show answer</button><button class="ld-mini" data-x="q">Another question</button></div></article>` : ''}
    </section>`;
  };
  function wireDaily(root) {
    const qs = allQs();
    root.querySelectorAll('.ld-daily [data-x]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation(); const k = b.dataset.x;
      if (k === 'tip') { tipI = (tipI + 1) % X.tips.length; const t = X.tips[tipI], c = root.querySelector('#ld-tip'); c.querySelector('h3').textContent = t[0]; c.querySelector('p').textContent = t[1]; }
      if (k === 'q' && qs.length) { qI = (qI + 1) % qs.length; const c = root.querySelector('#ld-qcard'); c.querySelector('h3').textContent = qs[qI].q; const a = c.querySelector('#ld-ans'); a.innerHTML = qs[qI].a; a.hidden = true; const s = c.querySelector('[data-x="ans"]'); s.textContent = 'Show answer'; s.setAttribute('aria-expanded', 'false'); }
      if (k === 'ans') { const a = root.querySelector('#ld-ans'); a.hidden = !a.hidden; b.textContent = a.hidden ? 'Show answer' : 'Hide answer'; b.setAttribute('aria-expanded', String(!a.hidden)); }
    }));
  }

  /* ---- 8. What's new ticker ---- */
  X.tickerHTML = () => {
    const items = (C.changelog || []).slice(0, 6).map(c => c.title); if (!items.length) return '';
    const row = items.map(t => `<span>${esc(t)}</span>`).join('');
    return `<div class="ld-ticker"><span class="ld-tk-l">What’s new</span><div class="ld-tk-w" aria-hidden="true"><div class="ld-tk-t">${row}${row}</div></div><span class="sr-only">${esc(items.join('. '))}</span><button class="ld-mini" data-x="news">See all →</button></div>`;
  };

  /* ---- 8. Confetti ---- */
  X.confetti = (n = 36) => {
    if (reduce()) return;
    const box = document.createElement('div'); box.className = 'ld-confetti'; box.setAttribute('aria-hidden', 'true');
    const cols = ['#45ba4b', '#38bdf8', '#e6a23c', '#ec4899', '#a78bfa'];
    for (let i = 0; i < n; i++) { const s = document.createElement('i'); s.style.cssText = `left:${Math.random() * 100}%;background:${cols[i % cols.length]};--dx:${Math.round((Math.random() - .5) * 240)}px;--r:${Math.round(Math.random() * 720)}deg;animation-delay:${Math.round(Math.random() * 250)}ms;animation-duration:${1100 + Math.round(Math.random() * 700)}ms`; box.appendChild(s); }
    document.body.appendChild(box); setTimeout(() => box.remove(), 2400);
  };
  const fired = new Set();
  Lab.on('progress', e => { if (!e || !e.val || (e.area !== 'read' && e.area !== 'challenges')) return; const k = e.area + ':' + e.id; if (fired.has(k)) return; fired.add(k); X.confetti(); });

  /* ---- mount / stop ---- */
  X.stop = () => { X.token++; X.timers.forEach(clearTimeout); X.timers = []; };
  X.mount = root => {
    X.stop(); const tok = X.token;
    wireDaily(root);
    root.querySelectorAll('.ld-ticker [data-x="news"]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); Lab.landing.hide(); setTimeout(() => Lab.ide.showView('news'), 30); }));
    countUp(root, tok); runHero(tok);
  };
})();
