/* Playwright Commands Cheatsheet — a searchable, copy-friendly version of Satya's one-page cheatsheet.
   Opens as an editor tab (type 'cheatsheet'); linked from the welcome page and the command palette.
   Extend: add an object to SECTIONS ({ n, title, sub?, kind:'cmd'|'code', rows:[...], lesson? }). */
(() => {
  const esc = Lab.esc;
  const SECTIONS = [
    { n: 1, title: 'Basic Commands', kind: 'cmd', rows: [['npx playwright test', 'run all'], ['npx playwright test login.spec.ts', 'one file'], ['npx playwright test --headed', 'show browser'], ['npx playwright test --debug', 'inspector'], ['npx playwright test --ui', 'UI mode'], ['npx playwright test --project=chromium', 'one browser'], ['npx playwright test --workers=4', 'parallel'], ['npx playwright show-report', 'HTML report'], ['npx playwright codegen URL', 'record'], ['npx playwright install', 'browsers']] },
    { n: 2, title: 'Locators', sub: 'find elements easily', kind: 'code', wide: true, rows: ["page.getByRole('button', { name: 'Login' })   // best default", "page.getByText('Welcome')", "page.getByLabel('Email')", "page.getByPlaceholder('Enter email')", "page.getByTestId('login-btn')", "page.getByAltText('Profile')", "page.getByTitle('Close')", "page.locator('#username')        // CSS", "page.locator('//input[@id=\"email\"]')   // XPath", "page.locator('li').filter({ hasText: 'Done' }).first()"], lesson: 102 },
    { n: 3, title: 'Actions', kind: 'cmd', rows: [['.click()', 'click'], ['.dblclick()', 'double click'], ['.fill(\'text\')', 'set input value'], ['.pressSequentially(\'t\')', 'type keys'], ['.press(\'Enter\')', 'press key'], ['.check() / .uncheck()', 'checkbox'], ['.selectOption(\'x\')', 'dropdown'], ['.hover() / .focus()', 'pointer, focus'], ['.clear()', 'empty input'], ['.setInputFiles(\'f\')', 'upload']], lesson: 103 },
    { n: 4, title: 'Assertions', kind: 'code', rows: ['await expect(el).toBeVisible();', 'await expect(el).toBeHidden();', 'await expect(el).toBeEnabled();', 'await expect(el).toBeDisabled();', "await expect(el).toHaveText('Hi');", "await expect(el).toContainText('H');", 'await expect(el).toHaveCount(5);', "await expect(el).toHaveValue('x');", 'await expect(page).toHaveURL(/dash/);', "await expect(page).toHaveTitle('Home');"] },
    { n: 5, title: 'Navigation', kind: 'code', rows: ["await page.goto('https://example.com');", 'await page.goBack();', 'await page.goForward();', 'await page.reload();', 'page.url();', 'await page.title();', "await page.screenshot({ path: 'a.png' });", "await page.waitForLoadState('networkidle');"] },
    { n: 6, title: 'Waits', kind: 'code', rows: ['// auto-waiting handles most cases', "await page.waitForURL('**/dashboard');", 'await page.waitForLoadState();', "await page.waitForResponse('**/api/user');", "await el.waitFor({ state: 'visible' });", '// last resort only', 'await page.waitForTimeout(3000);'] },
    { n: 7, title: 'Select, Check, Radio', kind: 'code', rows: ["await page.locator('#country')\n  .selectOption('India');", "await page.getByLabel('Terms').check();", "await page.getByLabel('Terms').uncheck();", "await page.getByLabel('Male').check();", 'await expect(el).toBeChecked();'], lesson: 107 },
    { n: 8, title: 'Frames & iFrames', kind: 'code', rows: ["const frame =\n  page.frameLocator('#frame');", "await\n  frame.locator('#card').fill('1234');", "await frame.getByRole('button').click();"] },
    { n: 9, title: 'Alerts & Dialogs', kind: 'code', rows: ["page.on('dialog', async d => {\n  console.log(d.message());\n  await d.accept();\n  // or: await d.dismiss();\n});"] },
    { n: 10, title: 'Multiple Tabs', kind: 'code', rows: ["const popupPromise =\n  page.waitForEvent('popup');", "await page.getByText('Open').click();", 'const popup = await popupPromise;', 'await popup.waitForLoadState();'], lesson: 112 },
    { n: 11, title: 'Mouse & Keyboard', kind: 'code', rows: ['await page.mouse.click(100, 200);', 'await page.mouse.wheel(0, 500);', "await page.keyboard.press('Enter');", "await page.keyboard.type('Hello');", 'await a.dragTo(b);'], lesson: 110 },
    { n: 12, title: 'API Testing', kind: 'code', rows: ["const res = await request.get('/api');", 'expect(res.status()).toBe(200);', 'const body = await res.json();', "await request.post('/users', {\n  data: { name: 'Sam' }\n});"] },
    { n: 13, title: 'Hooks & Fixtures', kind: 'code', rows: ["test.describe('Login', () => {\n  test.beforeEach(async ({ page }) => {\n    await page.goto('/login');\n  });\n  test.afterEach(async () => {});\n});"] },
    { n: 14, title: 'Advanced', kind: 'code', rows: ["await page.route('**/api', route =>\n  route.fulfill({ status: 200 }));", "await context.storageState({\n  path: 'auth.json' });", "const dl = page.waitForEvent('download');", "test.use({ trace: 'on' });"], lesson: 113 },
    { n: 15, title: 'Top 15 Commands · Quick Revision', kind: 'cmd', wide: true, note: 'Picked from the sheet above for a quick last-minute read.', rows: [['npx playwright test', 'run all'], ['npx playwright test --ui', 'UI mode'], ["page.goto('https://example.com')", 'open a page'], ["page.getByRole('button', { name: 'Login' })", 'best locator'], ["page.getByLabel('Email')", 'form field'], ['.click()', 'click'], ["fill('text')", 'type a value'], ['.check()', 'tick a box'], ["selectOption('x')", 'dropdown'], ['expect(el).toBeVisible()', 'assert shown'], ["expect(el).toContainText('H')", 'assert text'], ["expect(page).toHaveURL(/dash/)", 'assert URL'], ["page.waitForURL('**/dashboard')", 'wait for page'], ["page.waitForEvent('popup')", 'new tab'], ["request.get('/api')", 'API call']] },
  ];
  const text = s => (Array.isArray(s) ? s.join(' ') : String(s)).toLowerCase();
  const codeOf = r => (Array.isArray(r) ? r[0] : r);

  function card(s, q) {
    const rows = s.rows.filter(r => !q || text(r).includes(q) || s.title.toLowerCase().includes(q));
    if (!rows.length) return '';
    const body = s.kind === 'cmd'
      ? rows.map(r => `<button class="cs-row" data-copy="${esc(r[0])}" title="Click to copy"><code>${esc(r[0])}</code><span>${esc(r[1])}</span></button>`).join('')
      : rows.map(r => `<button class="cs-line" data-copy="${esc(r)}" title="Click to copy"><pre>${esc(r)}</pre></button>`).join('');
    return `<section class="cs-card${s.wide ? ' wide' : ''}"><h3><b>${s.n}</b>${esc(s.title)}${s.sub ? ` <small>${esc(s.sub)}</small>` : ''}</h3>${s.note ? `<p class="muted small">${esc(s.note)}</p>` : ''}${body}${s.lesson ? `<button class="cs-less" data-lesson="${s.lesson}">📖 Learn this: lesson ${s.lesson} →</button>` : ''}</section>`;
  }

  function render(el) {
    let q = '';
    const draw = () => {
      const cards = SECTIONS.map(s => card(s, q)).join('');
      el.querySelector('#cs-grid').innerHTML = cards || '<p class="muted">Nothing matches. Try a shorter word such as "click" or "wait".</p>';
    };
    el.innerHTML = `<div class="cs"><p class="eyebrow">PLAYWRIGHT + TYPESCRIPT</p><h1>Playwright Commands Cheatsheet</h1>
<div class="cs-tip"><b>Pro tip</b> Prefer role-based locators. They survive refactors and mirror how users see the page.</div>
<div class="cs-bar"><input id="cs-q" type="search" placeholder="Search commands, e.g. click, popup, route…" aria-label="Search the cheatsheet"><button class="btn" data-img>🖼 Original image</button><a class="btn" href="data/playwright-cheatsheet.png" download="playwright-cheatsheet.png">⬇ Download image</a><button class="btn" data-print>🖨 Print</button></div>
<p class="muted small">Click any line to copy it. Cards link to the lesson that teaches the topic.</p>
<div id="cs-grid" class="cs-grid"></div><div id="cs-img" hidden><img src="data/playwright-cheatsheet.png" alt="Playwright commands cheatsheet, one-page image" loading="lazy"></div></div>`;
    draw();
    el.querySelector('#cs-q').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); draw(); });
    el.onclick = e => {
      const c = e.target.closest('[data-copy]');
      if (c) { const t = c.dataset.copy; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => Lab.toast('Copied'), () => { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); Lab.toast('Copied'); } catch (x) {} ta.remove(); }); return; }
      const l = e.target.closest('[data-lesson]'); if (l) { Lab.ide.open('lesson', l.dataset.lesson); return; }
      if (e.target.closest('[data-img]')) { const b = el.querySelector('#cs-img'); b.hidden = !b.hidden; if (!b.hidden) b.scrollIntoView({ behavior: 'smooth' }); return; }
      if (e.target.closest('[data-print]')) window.print();
    };
  }
  if (Lab.content && Lab.content.changelog) Lab.content.changelog.unshift({ date: '6 Dec 2026', title: 'Playwright cheatsheet', isNew: true, body: 'A one-page, searchable cheatsheet of everyday commands, linked from the welcome page. Click any line to copy it.', bullets: ['15 sections with links to the matching lessons', 'Search box, copy on click, original image to view or download'] });
  Lab.cheatsheet = { sections: SECTIONS, open: () => Lab.ide.open('cheatsheet', 'main') };
  Lab.registerTabType('cheatsheet', { title: () => 'Cheatsheet', icon: '📋', render });
  Lab.registerCommand('cheatsheet.open', { title: 'Open the Playwright cheatsheet', run: () => Lab.cheatsheet.open() });
})();
