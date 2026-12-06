/* Lessons 107–113 — practice components, Shadow DOM, new tabs / popups and file downloads.
   Each chapter has complete runnable code in data/lesson-code/chNNN.spec.ts (the "complete code" button in the lesson).
   Extend: copy a chapter object, give it the next number, add its number to the module list below. */
(() => {
  const C = Lab.content; if (!C || !C.extraChapters) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const P = h => ({ t: 'p', h }), H2 = h => ({ t: 'h2', h }), CODE = (code, file) => ({ t: 'code', code, file }), UL = items => ({ t: 'ul', items });
  const CALL = (k, label, h) => ({ t: 'call', k, label, h }), TABLE = (head, rows) => ({ t: 'table', head, rows });
  const c = s => `<code>${esc(s)}</code>`;
  const TRY = pages => CALL('tip', 'Try it', `Run the complete code with ▶ Run. Open the practice browser and visit ${pages} to see the page the test controls. Change a value and watch a test fail — failing on purpose is how you learn what each assertion checks.`);

  const chapters = [
    { n: 107, title: 'Forms — Radio Buttons, Text Inputs, Dropdowns and Autocomplete', blocks: [
      P(`Almost every application has forms. This lesson covers the controls you will meet most often and the Playwright call that suits each one. The practice pages live under ${c('/widgets/')}.`),
      TABLE(['Control', 'Use', 'Verify with'], [
        ['Radio button', c('check()') + ' on the radio found by label or role', c('toBeChecked()') + ' / ' + c('not.toBeChecked()')],
        ['Checkbox', c('check()') + ' / ' + c('uncheck()') + ' (never click twice by hand)', c('toBeChecked()')],
        ['Native ' + c('<select>'), c('selectOption(\'India\')'), c('toHaveValue()')],
        ['Custom dropdown (button + list)', 'click the button, then click the option by role', 'the text the page shows'],
        ['Autocomplete', c('fill(\'ger\')') + ', wait for options, click one', c('toHaveCount()') + ', ' + c('toHaveValue()')],
        ['Text input', c('fill()') + ' (clears first) or ' + c('pressSequentially()') + ' for key-by-key typing', c('toHaveValue()') + ', ' + c('toBeEditable()')],
      ]),
      H2('Radio buttons'),
      CODE(`await page.goto('/widgets/radios');
await page.getByLabel('Medium').check();                              // by visible label
await page.getByRole('radio', { name: '4 stars' }).check();           // by role + accessible name
await expect(page.getByRole('radio', { name: /Standard/ })).toBeChecked();
await expect(page.getByLabel('Drone (coming soon)')).toBeDisabled();  // do not click what cannot be chosen`, 'RADIOS'),
      H2('Native select versus custom dropdown'),
      P(`A native ${c('<select>')} understands ${c('selectOption')}. Many design systems build their own dropdown from a button and a list instead. Calling ${c('selectOption')} on those fails — the clue is that the element role is ${c('button')} or ${c('combobox')}, not a real select. Click it, then click the option.`),
      CODE(`// native
await page.getByTestId('country-sel').selectOption('India');
// custom: two clicks
await page.getByRole('button', { name: /Select a framework/ }).click();
await page.getByRole('option', { name: 'Playwright' }).click();`, 'TWO KINDS OF DROPDOWN'),
      H2('Dependent controls and dynamic pages'),
      P(`When a second list unlocks after the first, assert the locked state first, change the first control, then assert the unlocked state. Never add a fixed sleep: ${c('expect(...).toBeEnabled()')} waits by itself.`),
      CODE(`await expect(page.getByTestId('state-sel')).toBeDisabled();   // negative first
await page.getByTestId('country-sel').selectOption('India');
await expect(page.getByTestId('state-sel')).toBeEnabled();`, 'DEPENDENT DROPDOWNS'),
      TRY('<code>/widgets/radios</code>, <code>/widgets/custom-dropdown</code>, <code>/widgets/autocomplete</code> and <code>/widgets/dynamic-controls</code>'),
      CALL('warn', 'Watch out', `${c('fill()')} replaces the whole value. If an autocomplete only reacts to real key presses, use ${c('pressSequentially(\'ger\')')} instead and then wait for the options.`),
      CALL('interview', 'Interview question', `<b>How do you handle a dropdown that is not a select?</b> — Inspect its role. If it is a button or combobox with a listbox, click to open, then click the option by role and name. ${c('selectOption')} only works on native select elements.`),
    ] },
    { n: 108, title: 'Calendars and Date Pickers', blocks: [
      P(`Dates cause many flaky tests. There are two kinds of date control, and each needs a different approach.`),
      H2('1. Native date inputs — fill with an ISO string'),
      TABLE(['Input type', 'Value format', 'Example'], [
        [c('type="date"'), 'yyyy-mm-dd', c('1994-08-21')], [c('type="time"'), 'hh:mm', c('09:30')],
        [c('type="datetime-local"'), 'yyyy-mm-ddThh:mm', c('2026-12-25T10:15')], [c('type="month"'), 'yyyy-mm', c('2026-12')],
      ]),
      P(`The browser shows the date in the user's locale (for example 21/08/1994) but ${c('fill()')} always takes the ISO format above, and ${c('toHaveValue()')} always reads the ISO format.`),
      H2('2. Custom calendars — click like a user'),
      CODE(`await page.getByRole('button', { name: 'Open calendar' }).click();
await expect(page.getByRole('dialog', { name: 'Choose a date' })).toBeVisible();
await page.getByRole('combobox', { name: 'Month' }).selectOption('June');
// Day cells carry the full date in their accessible name: "June 15, 2027"
await page.getByRole('gridcell', { name: /^June 15,/ }).click();`, 'CUSTOM CALENDAR'),
      H2('Never hard-code a date that moves'),
      P(`A test written with "15 June 2026" fails the day after it passes, because past days are disabled. Build the date in the test with plain JavaScript:`),
      CODE(`const d = new Date();
d.setMonth(d.getMonth() + 1);      // next month
d.setDate(28);                     // the 28th
const monthName = d.toLocaleString('en-US', { month: 'long' });
await page.getByRole('gridcell', { name: new RegExp('^' + monthName + ' 28,') }).click();`, 'RELATIVE DATES'),
      CALL('tip', 'Date pickers in your own project', `Look at the attributes first. Good calendars give every day an ${c('aria-label')} such as ${c('"June 15, 2027"')}. If they do not, ask the developers for a ${c('data-test')} attribute on each day — it is much cheaper than a fragile XPath.`),
      TRY('<code>/widgets/datepicker</code>'),
      CALL('interview', 'Interview question', `<b>How do you test a booking date that must be in the future?</b> — Compute it from ${c('new Date()')} inside the test (for example today plus 30 days) so the test never expires. Hard-coded dates are the most common cause of tests that "suddenly" start failing.`),
    ] },
    { n: 109, title: 'Scrolling, Infinite Lists, Pagination and Sliders', blocks: [
      P(`Playwright scrolls for you before every action, so most tests never call a scroll method. You need to scroll yourself only when the <b>page reacts to scrolling</b>: lazy-loaded lists, "back to top" buttons, sticky headers.`),
      TABLE(['Goal', 'Call'], [
        ['Make sure an element is on screen', c('locator.scrollIntoViewIfNeeded()')],
        ['Check an element is visible in the viewport', c('expect(locator).toBeInViewport()')],
        ['Scroll a box with a mouse wheel', c('page.mouse.wheel(0, 500)')],
        ['Scroll an inner container to the bottom', c('locator.evaluate(el => { el.scrollTop = el.scrollHeight })')],
      ]),
      H2('Infinite scroll'),
      CODE(`const items = page.getByTestId('feed-item');
await expect(items).toHaveCount(10);
for (let before = 10; before < 50; ) {
  await items.last().scrollIntoViewIfNeeded();              // bring the last item into view → page loads more
  await expect.poll(() => items.count()).toBeGreaterThan(before);   // wait for "more than before"
  before = await items.count();
}
await expect(items).toHaveCount(50);
await expect(page.getByTestId('feed-status')).toContainText('reached the end');`, 'INFINITE SCROLL'),
      P(`The pattern is always the same: <b>scroll, then wait for the count to grow</b>. Batch sizes can differ between screens, so assert "more than before" in the loop and the exact total only at the end.`),
      H2('Pagination and row selection'),
      UL([`Assert the first page state: ${c('Previous')} is disabled (a negative check first).`, `Use ${c('getByRole(\'cell\', { name })')} to check a row exists; use ${c('getByLabel(\'Select User 07\')')} for its checkbox.`, `A "select all" box on a paged table normally selects <b>this page only</b> — assert the selected count after each page change.`, `Match page-number buttons with ${c('{ name: \'5\', exact: true }')} so "15" is not matched too.`]),
      H2('Sliders'),
      P(`A native ${c('<input type="range">')} accepts ${c('fill(\'70\')')}. A custom slider (role ${c('slider')}) cannot be filled; focus it and use ${c('ArrowRight')}, ${c('Home')}, ${c('End')}, then assert ${c('aria-valuenow')}.`),
      TRY('<code>/widgets/scrolling</code>, <code>/widgets/infinite-scroll</code>, <code>/widgets/pagination</code> and <code>/widgets/sliders</code>'),
      CALL('avoid', 'Avoid this', `Do not scroll with ${c('waitForTimeout')} between steps. Scroll, then use a web-first assertion on what you expect to appear.`),
      CALL('interview', 'Interview question', `<b>How do you test infinite scroll?</b> — Scroll the last loaded item into view, assert the item count grew, repeat until an end marker shows. Assert the final count, not the number of scroll steps.`),
    ] },
    { n: 110, title: 'Tabs, Accordions, Dialogs, Tooltips, Clicks and Keys', blocks: [
      P(`These interactive widgets all follow the WAI-ARIA patterns, so <b>roles</b> are the best way to find them: ${c('tab')}, ${c('tabpanel')}, ${c('dialog')}, ${c('tooltip')}, ${c('progressbar')}, ${c('menuitem')}.`),
      TABLE(['Widget', 'Locate with', 'State to assert'], [
        ['Tabs', c('getByRole(\'tab\', { name })'), c('aria-selected="true"') + ' and ' + c('getByRole(\'tabpanel\')') + ' text'],
        ['Accordion', c('getByRole(\'button\', { name })'), c('aria-expanded') + ' and the panel text visible or hidden'],
        ['Modal', c('getByRole(\'dialog\')'), c('toBeVisible()') + ' then ' + c('toBeHidden()') + ' after closing'],
        ['Tooltip', c('hover()') + ' then ' + c('getByText'), c('toBeVisible()') + ' only while hovered'],
        ['Progress / toast', c('getByRole(\'progressbar\')') + ', ' + c('.locator(\'.toast\')'), c('toHaveAttribute(\'aria-valuenow\', \'100\')') + ', ' + c('toBeHidden()')],
      ]),
      H2('Modals — test the error before the success'),
      CODE(`const dlg = page.getByRole('dialog');
await dlg.getByRole('button', { name: 'Save' }).click();            // empty form
await expect(dlg.getByRole('alert')).toHaveText('Name is required');
await dlg.getByLabel('Project name').fill('Alpha');
await dlg.getByRole('button', { name: 'Save' }).click();
await expect(dlg).toBeHidden();
await page.keyboard.press('Escape');                                // closes it too`, 'MODAL'),
      H2('Click variations'),
      CODE(`await locator.click();                          // normal
await locator.dblclick();                       // double click
await locator.click({ button: 'right' });       // context menu
await locator.click({ modifiers: ['Shift'] });  // Shift + click (multi-select)
await locator.hover();                          // tooltips, hover menus`, 'CLICK TYPES'),
      H2('Keyboard'),
      P(`${c('locator.press(\'Enter\')')} sends a key to one element. ${c('page.keyboard.press(\'Control+K\')')} sends it to whatever has focus. Combine keys with ${c('+')}: ${c('Shift+A')}, ${c('Control+Shift+P')}.`),
      CALL('note', 'Hidden elements and roles', `${c('getByRole')} skips elements that are hidden. A tooltip with the ${c('hidden')} attribute is not found until it appears, so ${c('expect(getByRole(\'tooltip\')).toHaveCount(0)')} is a valid "not shown" check.`),
      TRY('<code>/widgets/tabs</code>, <code>accordion</code>, <code>modal</code>, <code>tooltips</code>, <code>clicks</code>, <code>keys</code>, <code>progress-toasts</code> and <code>carousel</code>'),
      CALL('interview', 'Interview question', `<b>A toast message disappears after 3 seconds. How do you assert it?</b> — Trigger the action and immediately use ${c('await expect(toast).toHaveText(...)')}. The assertion retries until the toast appears. Never wait a fixed time before checking.`),
    ] },
    { n: 111, title: 'Shadow DOM — Testing Web Components', blocks: [
      P(`Web components hide their internals inside a <b>shadow root</b>. Normal ${c('document.querySelector')} cannot see inside, which surprises people coming from Selenium. <b>Playwright locators pierce open shadow roots automatically</b> — you write the same locators as always.`),
      CODE(`<user-card name="Ada Lovelace" data-test="card-ada">
  #shadow-root (open)
    <h3>Ada Lovelace</h3>
    <button class="follow">Follow</button>
    <span role="status">Not following</span>
</user-card>`, 'WHAT THE DOM LOOKS LIKE'),
      H2('What pierces and what does not'),
      TABLE(['Locator', 'Pierces open shadow DOM?'], [
        [c('locator(\'css\')') + ', ' + c('getByRole'), '✅ Yes'],
        [c('getByText') + ', ' + c('getByLabel') + ', ' + c('getByPlaceholder') + ', ' + c('getByTestId'), '✅ Yes'],
        [c('locator(\'host >> inner\')') + ' and descendant CSS such as ' + c('user-card button'), '✅ Yes — the selector crosses the boundary'],
        [c('xpath='), '❌ No. XPath does not pierce shadow roots'],
        ['Closed shadow roots (' + c('mode: \'closed\'') + ')', '❌ No. Ask developers for an open root in test builds'],
      ]),
      H2('Scope to one component'),
      CODE(`const linus = page.getByTestId('card-linus');        // put data-test on the HOST element
await linus.locator('button.follow').click();
await expect(linus.getByText('Following', { exact: true })).toBeVisible();   // exact: "Not following" also contains "following"
await expect(page.getByTestId('card-ada').getByText('Not following')).toBeVisible();

// two levels deep — no special syntax
await page.locator('outer-box inner-box #deep-btn').click();`, 'SCOPING'),
      CALL('tip', 'Where to put the test id', `Ask developers to put ${c('data-test')} on the component's <b>host element</b>. You can then scope everything inside that one component without caring how many shadow roots it contains.`),
      CALL('warn', 'Watch out', `${c('page.evaluate(() => document.querySelector(...))')} does NOT pierce shadow roots. Prefer locators; if you must use ${c('evaluate')}, walk into ${c('element.shadowRoot')} yourself.`),
      TRY('<code>/widgets/shadow-dom</code>'),
      CALL('interview', 'Interview question', `<b>How does Playwright differ from Selenium for shadow DOM?</b> — Playwright's CSS and text engines pierce open shadow roots by default, so no ${c('shadowRoot')} traversal code is needed. Selenium needs extra calls to step into each root.`),
    ] },
    { n: 112, title: 'New Tabs and Popups', blocks: [
      P(`Links with ${c('target="_blank"')}, ${c('window.open()')} and OAuth login windows all open a <b>new page</b>. Playwright tells you through the ${c('popup')} event, and the new page is a full ${c('Page')} object with its own locators and assertions.`),
      H2('The pattern: wait while you click'),
      CODE(`const [popup] = await Promise.all([
  page.waitForEvent('popup'),                                    // start listening first
  page.getByRole('button', { name: 'Open help window' }).click(), // then trigger it
]);
await expect(popup.getByRole('heading', { name: 'Help Centre' })).toBeVisible();
await popup.getByRole('button', { name: 'Got it' }).click();`, 'POPUP'),
      P(`Equivalent form that reads top-to-bottom: create the promise first, click, then ${c('await')} it:`),
      CODE(`const popupPromise = page.waitForEvent('popup');
await page.getByRole('link', { name: 'Terms and conditions' }).click();
const popup = await popupPromise;`, 'PROMISE FIRST'),
      CALL('warn', 'The race condition', `Never write ${c('await click(); const popup = await page.waitForEvent(\'popup\')')}. If the popup opens fast, the event has already happened and you wait until the timeout. Always register the wait <b>before</b> the click.`),
      H2('What you can do with the new page'),
      TABLE(['Call', 'Purpose'], [
        [c('popup.url()') + ', ' + c('await popup.title()'), 'Where did it open and what is it called'],
        [c('expect(popup).toHaveURL(/terms/)') + ', ' + c('toHaveTitle()'), 'Web-first page assertions'],
        [c('popup.locator / getByRole …'), 'Same locators as the main page'],
        [c('popup.close()') + ', ' + c('popup.isClosed()'), 'Close the tab and confirm it'],
        [c('context.waitForEvent(\'page\')') + ', ' + c('context.pages()'), 'Catch any new tab, not only ones opened by this page'],
        [c('page.bringToFront()'), 'Switch focus back (useful when you drive two pages)'],
      ]),
      CALL('note', 'Sandbox note', `The IDE's practice browser shows each new tab as a small window on top of the page. In real Chromium the same code works with real windows.`),
      TRY('<code>/widgets/popups</code>'),
      CALL('interview', 'Interview question', `<b>How do you handle an OAuth login that opens a popup?</b> — Wait for the ${c('popup')} event while clicking the provider button, fill the credentials inside the popup page, and wait for the popup to close (${c('await popup.waitForEvent(\'close\')')}), then continue on the original page.`),
    ] },
    { n: 113, title: 'File Downloads', blocks: [
      P(`Clicking an export button starts a download. Playwright reports it with the ${c('download')} event and gives you a ${c('Download')} object so you can check the file name and its content — not just that "a button was clicked".`),
      CODE(`import * as fs from 'fs';

const [download] = await Promise.all([
  page.waitForEvent('download'),
  page.getByRole('button', { name: 'Download report.csv' }).click(),
]);
expect(download.suggestedFilename()).toBe('report.csv');

await download.saveAs('downloads/report.csv');          // keep a copy
const text = fs.readFileSync('downloads/report.csv', 'utf8');
expect(text).toContain('id,name,status');
expect(text.trim().split('\\n')).toHaveLength(4);        // header + 3 rows`, 'DOWNLOAD A CSV'),
      TABLE(['Download member', 'Meaning'], [
        [c('suggestedFilename()'), 'The file name the page offered'],
        [c('saveAs(path)'), 'Copy the file where you want it'],
        [c('path()'), 'Temporary path of the downloaded file'],
        [c('failure()'), c('null') + ' when the download succeeded, otherwise an error text'],
        [c('url()'), 'Where the file came from'],
      ]),
      H2('Check the content, not only the name'),
      UL([`CSV: split lines, count rows, check the header and a known row.`, `JSON: ${c('JSON.parse')} and assert fields.`, `Text: ${c('toContain')} a key sentence.`, `Excel or PDF: use a parsing library in your real project (for example ${c('xlsx')} or ${c('pdf-parse')}); in this sandbox text formats are supported.`]),
      CALL('tip', 'Same pattern as a popup', `Register ${c('waitForEvent(\'download\')')} <b>before</b> the click. Both events work the same way, which is why they sit in the same part of the course.`),
      CALL('warn', 'Watch out', `A download link that opens the file in the browser (a PDF viewer) is a normal navigation, not a download. Check whether the server sends ${c('Content-Disposition: attachment')}.`),
      TRY('<code>/widgets/downloads</code>'),
      CALL('interview', 'Interview question', `<b>How do you verify an exported report?</b> — Catch the download, save it, read it with ${c('fs')}, parse it and compare rows with what the UI table showed. Verifying only the file name misses empty or wrong exports.`),
    ] },
  ];

  C.extraParts = (C.extraParts || []).concat([{ n: 9, title: 'Practice Components, Shadow DOM, Popups and Downloads', intro: 'Forms, calendars, scrolling, widgets, web components, new tabs and file downloads — each with a practice page to test.' }]);
  C.extraChapters = (C.extraChapters || []).concat(chapters.map(ch => ({ ...ch, part: 9, page: null, extra: true })));
  const iM9 = C.modules.findIndex(m => m.id === 'm9');
  C.modules.splice(iM9 + 1, 0, { id: 'm10', icon: '🧩', title: 'Real-world UI: components, Shadow DOM, popups, downloads', desc: 'Automate the controls you meet on real sites — forms, calendars, infinite scroll, dialogs, web components, new tabs and file downloads.', chapters: [107, 108, 109, 110, 111, 112, 113] });

  Object.assign(C.docs, {
    107: [{ t: 'Playwright — Actions', u: 'https://playwright.dev/docs/input' }, { t: 'Playwright — Locators', u: 'https://playwright.dev/docs/locators' }],
    108: [{ t: 'Playwright — Actions (type, fill)', u: 'https://playwright.dev/docs/input' }, { t: 'Playwright — Clock (fake time)', u: 'https://playwright.dev/docs/clock' }],
    109: [{ t: 'Playwright — Actionability', u: 'https://playwright.dev/docs/actionability' }, { t: 'Playwright — Assertions', u: 'https://playwright.dev/docs/test-assertions' }],
    110: [{ t: 'Playwright — Assertions', u: 'https://playwright.dev/docs/test-assertions' }, { t: 'Playwright — Locate by role', u: 'https://playwright.dev/docs/locators#locate-by-role' }],
    111: [{ t: 'Playwright — Locators (shadow DOM)', u: 'https://playwright.dev/docs/locators#locate-in-shadow-dom' }, { t: 'MDN — Using shadow DOM', u: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM' }],
    112: [{ t: 'Playwright — Pages (popups)', u: 'https://playwright.dev/docs/pages' }],
    113: [{ t: 'Playwright — Downloads', u: 'https://playwright.dev/docs/downloads' }],
  });

  /* ---------------- challenges ---------------- */
  const T = (body, extra = '') => `import { test, expect } from '@playwright/test';${extra}\n\n${body}`;
  Lab.addChallenges([
    { id: 'c20', ch: 107, title: 'Pick size, delivery and rating', goal: 'On /widgets/radios choose Large, Express delivery and 5 stars, then check the result line says "Size: l · Delivery: express · Rating: 5".', needs: [/\.check\(/, /radio-result/], hint: "page.getByLabel('Large').check(); page.getByRole('radio', { name: /Express/ }).check(); page.getByRole('radio', { name: '5 stars' }).check();",
      code: T(`test('Verify size, delivery and rating can be chosen', async ({ page }) => {
  await page.goto('/widgets/radios');
  // TODO: choose Large, Express delivery and 5 stars
  await expect(page.getByTestId('radio-result')).toHaveText('Size: l · Delivery: express · Rating: 5');
});
`) },
    { id: 'c21', ch: 107, title: 'Choose a country with autocomplete', goal: 'On /widgets/autocomplete type "jap", pick Japan from the suggestions and confirm the page says "Selected: Japan".', needs: [/getByRole\('option'/, /fill\(|pressSequentially\(/], hint: "getByRole('combobox', { name: 'Country' }).fill('jap'); then getByRole('option', { name: 'Japan' }).click();",
      code: T(`test('Verify a country can be chosen with autocomplete', async ({ page }) => {
  await page.goto('/widgets/autocomplete');
  // TODO: type "jap" in the Country box, then click the Japan option
  await expect(page.getByTestId('ac-result')).toHaveText('Selected: Japan');
});
`) },
    { id: 'c22', ch: 108, title: 'Book the 28th of next month', goal: 'Use the custom calendar to pick the 28th of next month. Build the date with JavaScript so the test never goes stale.', needs: [/new Date\(/, /gridcell/], hint: "const d = new Date(); d.setMonth(d.getMonth()+1); … getByRole('gridcell', { name: new RegExp('^' + monthName + ' 28,') })",
      code: T(`test('Verify a date next month can be picked', async ({ page }) => {
  await page.goto('/widgets/datepicker');
  // TODO 1: work out next month's year and name with new Date()
  await page.getByRole('button', { name: 'Open calendar' }).click();
  // TODO 2: choose that year and month, then click the 28th
  await expect(page.getByTestId('cal-result')).toContainText('28');
});
`) },
    { id: 'c23', ch: 109, title: 'Load every item in the infinite list', goal: 'Keep scrolling the feed on /widgets/infinite-scroll until it says it has reached the end, then check there are 50 items.', needs: [/scrollIntoViewIfNeeded|mouse\.wheel/], hint: "loop: await items.last().scrollIntoViewIfNeeded(); await expect.poll(() => items.count()).toBeGreaterThan(before); until the count is 50.",
      code: T(`test('Verify all 50 items load while scrolling', async ({ page }) => {
  await page.goto('/widgets/infinite-scroll');
  const items = page.getByTestId('feed-item');
  await expect(items).toHaveCount(10);
  // TODO: scroll the last item into view until all items are loaded
  await expect(items).toHaveCount(50);
  await expect(page.getByTestId('feed-status')).toContainText('reached the end');
});
`) },
    { id: 'c24', ch: 110, title: 'Save a project in the modal', goal: 'Open the modal, first press Save with an empty name and check the error, then enter "Beta", save and confirm "Saved: Beta".', needs: [/getByRole\('dialog'\)/, /Name is required/], hint: "dlg.getByRole('button',{name:'Save'}).click() twice — once empty (alert), once after fill('Beta').",
      code: T(`test('Verify a project name is required and can be saved', async ({ page }) => {
  await page.goto('/widgets/modal');
  await page.getByRole('button', { name: 'Open modal' }).click();
  const dlg = page.getByRole('dialog');
  // TODO: negative first — save with an empty name and check the alert says "Name is required"
  // TODO: fill "Beta", save, and check the dialog is hidden
  await expect(page.getByTestId('modal-result')).toHaveText('Saved: Beta');
});
`) },
    { id: 'c25', ch: 111, title: 'Follow a card inside shadow DOM', goal: 'Follow Linus Torvalds only. His card must say "Following" and Ada Lovelace\'s card must still say "Not following".', needs: [/card-linus|Linus/, /Following/], hint: "const linus = page.getByTestId('card-linus'); await linus.getByRole('button', { name: 'Follow' }).click();",
      code: T(`test('Verify only the chosen card is followed', async ({ page }) => {
  await page.goto('/widgets/shadow-dom');
  // TODO: click Follow on the Linus card only
  await expect(page.getByTestId('card-linus').getByText('Following', { exact: true })).toBeVisible();
  await expect(page.getByTestId('card-ada').getByText('Not following')).toBeVisible();
});
`) },
    { id: 'c26', ch: 112, title: 'Read the terms in a new tab', goal: 'Click the "Terms and conditions" link, wait for the new tab and check its heading says "Terms and conditions".', needs: [/waitForEvent\('popup'\)/], hint: "const popupPromise = page.waitForEvent('popup'); click the link; const popup = await popupPromise;",
      code: T(`test('Verify the terms open in a new tab', async ({ page }) => {
  await page.goto('/widgets/popups');
  // TODO: wait for the popup while clicking the Terms and conditions link
  const popup = page;   // TODO: replace with the popup page
  await expect(popup.getByRole('heading')).toHaveText('Terms and conditions');
});
`) },
    { id: 'c27', ch: 113, title: 'Verify a downloaded CSV', goal: 'Download report.csv, save it, and check the file has a header plus exactly 3 data rows and contains "Checkout,Failed".', needs: [/waitForEvent\('download'\)/, /saveAs|path\(\)/, /readFileSync/], hint: "const [download] = await Promise.all([page.waitForEvent('download'), click]); await download.saveAs('downloads/report.csv'); fs.readFileSync(...)",
      code: T(`test('Verify the exported report has the expected rows', async ({ page }) => {
  await page.goto('/widgets/downloads');
  // TODO: click "Download report.csv" and catch the download
  // TODO: save it and read the text with fs.readFileSync
  const text = '';   // replace with the file content
  expect(text.trim().split('\\n')).toHaveLength(4);
  expect(text).toContain('Checkout,Failed');
});
`, "\nimport * as fs from 'fs';") },
  ]);

  /* ---------------- typing topics ---------------- */
  const imp = ["Start every file with the import.", '// Bring in test and expect from Playwright', "import { test, expect } from '@playwright/test';"];
  const done = ['Close the test and press Run.', '  // Finished', '});'];
  C.typing.push(
    { id: 'shadow-dom', icon: '🫥', title: 'Shadow DOM components', summary: 'Locate and click elements inside open shadow roots, including nested ones.', level: 'Intermediate', file: 'tests/practice/shadow-dom.spec.ts', steps: [
      imp,
      ['Name the test with a verb.', '// One test for web components', "test('Verify buttons inside shadow DOM can be used', async ({ page }) => {"],
      ['Open the shadow DOM practice page.', '  // Open the page', "  await page.goto('https://practice.qa/widgets/shadow-dom');"],
      ['Scope to a single component using the test id on its host element.', '  // The Ada card', "  const ada = page.getByTestId('card-ada');"],
      ['Role locators see inside open shadow roots, so no special syntax is needed.', '  // Click Follow inside the shadow root', "  await ada.getByRole('button', { name: 'Follow' }).click();"],
      ['Assert the status text that lives inside the same shadow root.', '  // Check the state', "  await expect(ada.getByRole('status')).toHaveText('Following');"],
      ['A CSS selector can cross several shadow boundaries.', '  // Two shadow roots deep', "  await page.locator('outer-box inner-box #deep-btn').click();"],
      ['Assert the deep result.', '  // Check the deep click', "  await expect(page.locator('.deep-out')).toHaveText('Deep click registered');"],
      done,
    ] },
    { id: 'new-tab-popup', icon: '🗗', title: 'New tab and popup', summary: 'Wait for a popup while clicking, then work inside the new page.', level: 'Intermediate', file: 'tests/practice/popup.spec.ts', steps: [
      imp,
      ['Name the test with a verb.', '// One test for a popup', "test('Verify the help window opens in a new tab', async ({ page }) => {"],
      ['Open the popups practice page.', '  // Open the page', "  await page.goto('https://practice.qa/widgets/popups');"],
      ['Start waiting for the popup first, then click. Promise.all runs both together.', '  // Wait while clicking', "  const [popup] = await Promise.all([page.waitForEvent('popup'), page.getByRole('button', { name: 'Open help window' }).click()]);"],
      ['The popup is a full page. Check its address.', '  // Where did it open?', "  await expect(popup).toHaveURL(/help/);"],
      ['Use the usual locators on the popup.', '  // Heading inside the popup', "  await expect(popup.getByRole('heading', { name: 'Help Centre' })).toBeVisible();"],
      ['Click inside the popup.', '  // Close the help message', "  await popup.getByRole('button', { name: 'Got it' }).click();"],
      ['Check the popup answered.', '  // Thanks message', "  await expect(popup.locator('#help-out')).toHaveText('Thanks!');"],
      done,
    ] },
    { id: 'file-download', icon: '⬇️', title: 'File download', summary: 'Catch a download, save it and check what is inside the file.', level: 'Intermediate', file: 'tests/practice/download.spec.ts', steps: [
      imp,
      ['fs reads the downloaded file.', '// Node file system', "import * as fs from 'fs';"],
      ['Name the test with a verb.', '// One test for the export', "test('Verify the exported report has three rows', async ({ page }) => {"],
      ['Open the downloads page.', '  // Open the page', "  await page.goto('https://practice.qa/widgets/downloads');"],
      ['Wait for the download while you click the button.', '  // Catch the download', "  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download report.csv' }).click()]);"],
      ['Check the file name the page offered.', '  // File name', "  expect(download.suggestedFilename()).toBe('report.csv');"],
      ['Save the file so the test can read it.', '  // Save a copy', "  await download.saveAs('downloads/report.csv');"],
      ['Read the text.', '  // Read the file', "  const text = fs.readFileSync('downloads/report.csv', 'utf8');"],
      ['Count the lines: a header plus three rows.', '  // Four lines in total', "  expect(text.trim().split('\\n')).toHaveLength(4);"],
      done,
    ] },
  );

  C.changelog.unshift({ date: '6 Dec 2026', title: 'Real-world UI: lessons, challenges, Shadow DOM, popups, downloads', isNew: true, body: 'Seven new lessons turn the practice components into a learning path, and the runner now understands Shadow DOM, new tabs and file downloads.', bullets: ['Lessons 107–113 with complete runnable code', '8 new challenges and 3 typing topics', 'Practice pages: Shadow DOM, New Tabs and Popups, File Downloads', 'Locators pierce open shadow roots; popup, page and download events work'] });
})();
