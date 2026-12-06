/* ============================================================
   CURRICULUM — how the PDF chapters are arranged in the IDE.
   Add a module, a sample, a live-coding lesson or a typing topic
   by appending to these lists (or calling the Lab.add* helpers
   from a new content file). Chapter numbers refer to data/book.json.
   ============================================================ */
(function () {
  const PW = 'https://playwright.dev/docs/', MDN = 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/', TSH = 'https://www.typescriptlang.org/docs/handbook/';

  /* ---------- roadmap modules (Lessons & Samples → Playwright roadmap) ---------- */
  Lab.content.modules = [
    { id: 'm1', icon: '🧠', title: 'Automation Mindset', desc: 'What to automate, what not to — and how a browser test really works.', chapters: [19, 20, 21, 22] },
    { id: 'm2', icon: '🚀', title: 'Your First Playwright Test', desc: 'Write, run and debug your first test, and understand async/await and the config.', chapters: [23, 24, 25, 26, 27, 38] },
    { id: 'm3', icon: '🎯', title: 'Talking to the Browser', desc: 'Locators, actions, assertions and waits — the language of every UI test.', chapters: [28, 29, 30, 31, 32, 33, 34, 35, 36, 37] },
    { id: 'm4', icon: '🛡️', title: 'TypeScript Through Testing', desc: 'Types, interfaces, classes and generics — the TypeScript your tests need.', chapters: [13, 14, 15, 16, 17, 18] },
    { id: 'm5', icon: '🌐', title: 'Real Web Automation', desc: 'Auth state, APIs, network mocking, emulation, visual and accessibility checks.', chapters: [40, 41, 42, 43, 44, 48, 49] },
    { id: 'm6', icon: '♻️', title: 'Stop Writing Duplicate Tests', desc: 'Fixtures, data-driven tests and a real Page Object Model framework.', chapters: [39, 47, 51, 52, 53, 54, 55, 56, 57] },
    { id: 'm7', icon: '⚙️', title: 'Scale and CI/CD', desc: 'Parallel runs, sharding, reporters, Git, GitHub Actions, Jenkins and Docker.', chapters: [45, 46, 50, 58, 59, 60, 61, 62], extra: true },
    { id: 'm8', icon: '💼', title: 'Interview Prep', desc: '150 interview questions, common errors, cheat sheets and a 30-day plan.', chapters: [63, 64, 65, 66, 67, 68, 69, 70, 71], extra: true },
  ];
  /* JavaScript & TypeScript basics section (the reference's "TypeScript basics") */
  Lab.content.basics = { title: 'JavaScript & TypeScript basics', chapters: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] };

  /* ---------- official docs per chapter (clickable "Go deeper" links) ---------- */
  const d = (t, u) => ({ t, u });
  Lab.content.docs = {
    1: [d('Node.js — introduction', 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs'), d('MDN — JavaScript guide', MDN + 'Guide')],
    2: [d('MDN — Grammar and types', MDN + 'Guide/Grammar_and_types'), d('MDN — Expressions and operators', MDN + 'Guide/Expressions_and_operators')],
    3: [d('MDN — Text formatting', MDN + 'Guide/Text_formatting'), d('MDN — Control flow', MDN + 'Guide/Control_flow_and_error_handling')],
    4: [d('MDN — Loops and iteration', MDN + 'Guide/Loops_and_iteration')],
    5: [d('MDN — Functions', MDN + 'Guide/Functions')],
    6: [d('MDN — Indexed collections (arrays)', MDN + 'Guide/Indexed_collections')],
    7: [d('MDN — Working with objects', MDN + 'Guide/Working_with_objects'), d('MDN — Destructuring', MDN + 'Reference/Operators/Destructuring_assignment')],
    8: [d('MDN — Using classes', MDN + 'Guide/Using_classes')],
    9: [d('MDN — JavaScript modules', MDN + 'Guide/Modules')],
    10: [d('MDN — Using promises', MDN + 'Guide/Using_promises'), d('MDN — async function', MDN + 'Reference/Statements/async_function')],
    11: [d('MDN — Control flow and error handling', MDN + 'Guide/Control_flow_and_error_handling')],
    12: [d('npm — package.json', 'https://docs.npmjs.com/cli/configuring-npm/package-json')],
    13: [d('TypeScript for JS programmers', 'https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html'), d('Playwright — TypeScript', PW + 'test-typescript')],
    14: [d('Handbook — Everyday types', TSH + '2/everyday-types.html')],
    15: [d('Handbook — Object types', TSH + '2/objects.html'), d('Handbook — Enums', TSH + 'enums.html')],
    16: [d('Handbook — Functions', TSH + '2/functions.html'), d('Handbook — Classes', TSH + '2/classes.html')],
    17: [d('Handbook — Generics', TSH + '2/generics.html'), d('Handbook — Narrowing', TSH + '2/narrowing.html'), d('Utility types', TSH + 'utility-types.html')],
    18: [d('TSConfig reference', 'https://www.typescriptlang.org/tsconfig'), d('Handbook — Modules', TSH + '2/modules.html')],
    19: [d('Playwright — Best practices', PW + 'best-practices')],
    20: [d('Playwright — Library and architecture', PW + 'library'), d('Isolation (browser contexts)', PW + 'browser-contexts')],
    21: [d('Playwright — Auto-waiting', PW + 'actionability')],
    22: [d('Playwright — Installation', PW + 'intro'), d('VS Code extension', PW + 'getting-started-vscode')],
    23: [d('Writing tests', PW + 'writing-tests'), d('Running and debugging tests', PW + 'running-tests')],
    24: [d('Playwright — Auto-waiting', PW + 'actionability'), d('MDN — async function', MDN + 'Reference/Statements/async_function')],
    25: [d('Test configuration', PW + 'test-configuration'), d('Configuration (use)', PW + 'test-use-options'), d('Projects', PW + 'test-projects')],
    26: [d('Isolation (browser contexts)', PW + 'browser-contexts'), d('Pages', PW + 'pages')],
    27: [d('Navigations', PW + 'navigations')],
    28: [d('Locators', PW + 'locators')],
    29: [d('Locators', PW + 'locators'), d('Other locators (CSS/XPath)', PW + 'other-locators')],
    30: [d('Actions', PW + 'input')],
    31: [d('Locators — reading text', PW + 'locators'), d('Evaluating JavaScript', PW + 'evaluating')],
    32: [d('Assertions', PW + 'test-assertions')],
    33: [d('Auto-waiting', PW + 'actionability'), d('Timeouts', PW + 'test-timeouts')],
    34: [d('Annotations', PW + 'test-annotations'), d('Writing tests — hooks', PW + 'writing-tests')],
    35: [d('Dialogs', PW + 'dialogs'), d('Frames', PW + 'frames'), d('Pages (tabs)', PW + 'pages')],
    36: [d('Actions — upload, keys, mouse', PW + 'input'), d('Downloads', PW + 'downloads')],
    37: [d('Screenshots', PW + 'screenshots'), d('Videos', PW + 'videos')],
    38: [d('Test generator (codegen)', PW + 'codegen'), d('Debugging tests', PW + 'debug'), d('Trace viewer', PW + 'trace-viewer')],
    39: [d('Fixtures', PW + 'test-fixtures')],
    40: [d('Authentication', PW + 'auth')],
    41: [d('API testing', PW + 'api-testing')],
    42: [d('Mock APIs', PW + 'mock'), d('Network', PW + 'network')],
    43: [d('Emulation', PW + 'emulation'), d('Clock', PW + 'clock')],
    44: [d('Visual comparisons', PW + 'test-snapshots'), d('ARIA snapshots', PW + 'aria-snapshots'), d('Accessibility testing', PW + 'accessibility-testing')],
    45: [d('Parallelism', PW + 'test-parallel'), d('Sharding', PW + 'test-sharding'), d('Retries', PW + 'test-retries')],
    46: [d('Reporters', PW + 'test-reporters')],
    47: [d('Global setup and teardown', PW + 'test-global-setup-teardown'), d('Parameterize tests', PW + 'test-parameterize')],
    48: [d('Evaluating JavaScript', PW + 'evaluating'), d('Mock browser APIs', PW + 'mock-browser-apis')],
    49: [d('Events', PW + 'events'), d('Handles', PW + 'handles')],
    50: [d('Test agents', PW + 'test-agents')],
    51: [d('Page object models', PW + 'pom'), d('Best practices', PW + 'best-practices')],
    52: [d('Test configuration', PW + 'test-configuration')],
    53: [d('Page object models', PW + 'pom')],
    54: [d('Fixtures', PW + 'test-fixtures')],
    55: [d('Writing tests', PW + 'writing-tests'), d('API testing', PW + 'api-testing')],
    56: [d('ESLint — getting started', 'https://eslint.org/docs/latest/use/getting-started'), d('typescript-eslint', 'https://typescript-eslint.io/getting-started'), d('Prettier', 'https://prettier.io/docs/')],
    57: [d('Playwright — Best practices', PW + 'best-practices')],
    58: [d('Pro Git book', 'https://git-scm.com/book/en/v2')],
    59: [d('Setting up CI', PW + 'ci-intro'), d('Continuous integration', PW + 'ci')],
    60: [d('Continuous integration', PW + 'ci')],
    61: [d('Docker', PW + 'docker')],
    62: [d('Continuous integration', PW + 'ci'), d('Sharding', PW + 'test-sharding')],
    68: [d('Debugging tests', PW + 'debug')],
    69: [d('Locators', PW + 'locators'), d('Assertions', PW + 'test-assertions')],
    71: [d('Playwright docs', PW + 'intro'), d('Release notes', PW + 'release-notes')],
  };

  /* ---------- Code explainer samples ---------- */
  Lab.content.explainers = [
    { id: 'first-test', icon: '🚀', level: 'Beginner', title: 'Your first Playwright test', summary: 'Every line of a complete login test — import, test, goto, act, assert.',
      code: `import { test, expect } from '@playwright/test';

test('valid user can log in', async ({ page }) => {
  await page.goto('/shop');

  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page).toHaveURL(/inventory/);
  await expect(page.getByTestId('title')).toHaveText('Products');
});`,
      notes: { 1: 'Import the two things every test needs: test (to declare a test) and expect (to check results).', 3: 'test() takes a name and an async function. { page } is a fixture — Playwright hands you a fresh, isolated browser tab.', 4: 'goto opens a URL. "/shop" is relative — it is added to baseURL from playwright.config.ts.', 6: 'getByPlaceholder finds the input by its placeholder text. fill() clears it and types the value.', 8: 'getByRole is the first-choice locator: the role a user sees (button) plus its accessible name (Login).', 10: 'A web-first assertion: it keeps retrying until the URL matches or 5 seconds pass.', 11: 'getByTestId reads data-test attributes (set via testIdAttribute in the config). toHaveText checks the full text.' } },
    { id: 'architecture', icon: '🏗️', level: 'Beginner', title: 'Playwright architecture: how a command travels', summary: 'What really happens between your await and the browser.',
      code: `// Your test runs in Node.js…
test('one command, end to end', async ({ page }) => {
  // 1. Node sends a message over a WebSocket-style pipe
  // 2. Playwright waits until the button is visible, enabled and stable
  // 3. The browser performs a real click
  // 4. The result travels back and the promise resolves
  await page.getByRole('button', { name: 'Login' }).click();

  // Code inside evaluate() runs in the browser, not in Node
  const title = await page.evaluate(() => document.title);
  console.log(title);
});`,
      notes: { 1: 'Your *.spec.ts file is a Node.js program. It never touches the page directly.', 3: 'Playwright keeps one persistent connection to the browser — no new HTTP call per command (unlike Selenium WebDriver).', 4: 'Before every action Playwright runs actionability checks. This is auto-waiting.', 7: 'await pauses your test until the whole round trip finishes. Forget await and the next line runs too early.', 10: 'evaluate() ships the function to the browser, runs it there, and sends back the serialisable result.' } },
    { id: 'locator', icon: '🎯', level: 'Beginner', title: 'Anatomy of a locator', summary: 'Why role beats CSS, how chaining works, and what strict mode saves you from.',
      code: `import { test, expect } from '@playwright/test';

test('add the right product to the cart', async ({ page }) => {
  await page.goto('/shop');
  await page.getByTestId('username').fill('standard_user');
  await page.getByTestId('password').fill('secret_sauce');
  await page.getByTestId('login-button').click();

  // a locator is a recipe — nothing is searched yet
  const cards = page.getByTestId('inventory-item');

  // narrow to ONE card, then act inside it
  const jacket = cards.filter({ hasText: 'Fleece Jacket' });
  await jacket.getByRole('button', { name: 'Add to cart' }).click();

  // strict mode: this would fail — 6 buttons match
  // await page.getByRole('button', { name: 'Add to cart' }).click();

  await expect(jacket.getByRole('button', { name: 'Remove' })).toBeVisible();
});`,
      notes: { 10: 'Creating a locator is synchronous and lazy. The DOM is searched only when an action or assertion runs — so it never goes stale.', 13: 'filter({ hasText }) keeps only the cards containing that text. Chaining narrows the search step by step.', 14: 'getByRole inside the card finds that card\'s own button.', 17: 'Strict mode: an action on a locator that matches more than one element throws instead of guessing. Try uncommenting it.', 19: 'Assertions auto-wait too: the button text changes after the click, and expect retries until it does.' } },
    { id: 'pom', icon: '🏛️', level: 'Intermediate', title: 'A real Page Object Model', summary: 'Locators in one class, tests that read like a story.',
      code: `import { test, expect, type Page, type Locator } from '@playwright/test';

class LoginPage {
  readonly username: Locator;
  readonly password: Locator;
  readonly submit: Locator;

  constructor(private readonly page: Page) {
    this.username = page.getByPlaceholder('Username');
    this.password = page.getByPlaceholder('Password');
    this.submit = page.getByRole('button', { name: 'Login' });
  }

  async login(user: string, pass = 'secret_sauce') {
    await this.page.goto('/shop');
    await this.username.fill(user);
    await this.password.fill(pass);
    await this.submit.click();
  }
}

test('login through the page object', async ({ page }) => {
  const login = new LoginPage(page);
  await login.login('standard_user');
  await expect(page).toHaveURL(/inventory/);
});`,
      notes: { 3: 'One class per page. If the UI changes, you fix the locator here — not in 40 tests.', 4: 'readonly Locator fields: typed, created once, reused everywhere.', 8: 'private readonly page in the constructor is TypeScript shorthand: it declares and assigns this.page.', 14: 'Methods describe user intent (login), not clicks. Default parameters keep calls short.', 22: 'The test now reads like a story. In a framework you would also expose page objects as fixtures (see fixtures/pages.ts).' } },
    { id: 'mocking', icon: '🕸️', level: 'Intermediate', title: 'Network mocking with page.route', summary: 'Fake the API to test empty and error states you cannot create for real.',
      code: `import { test, expect } from '@playwright/test';

test('shows an empty state', async ({ page }) => {
  await page.route('**/api/users', route =>
    route.fulfill({ status: 200, json: [] })
  );
  await page.goto('/users');
  await expect(page.getByTestId('users-empty')).toBeVisible();
});

test('shows an error banner on 500', async ({ page }) => {
  await page.route('**/api/users', route =>
    route.fulfill({ status: 500, body: 'Server down' })
  );
  await page.goto('/users');
  await expect(page.getByRole('alert')).toContainText('HTTP 500');
});`,
      notes: { 4: 'Register the route BEFORE the navigation that triggers the request. ** matches any host and path prefix.', 5: 'fulfill() answers the request with your own status and JSON — the real server is never called.', 7: 'The app renders whatever the "API" returned. Now the empty state is testable in one second.', 12: 'Same idea for failures: return 500 and check the UI handles it gracefully.' } },
  ];

  /* ---------- Live coding (code types itself, narrated) ---------- */
  Lab.content.liveCoding = [
    { id: 'exceptions', title: 'Exception handling in a Playwright test', summary: 'try / catch / finally — and when NOT to swallow errors in tests.', learn: ['Catch an optional popup without failing the test', 'Why you rethrow real failures', 'finally for clean-up'], parts: [
      ['Today: errors. A test should fail loudly when something is really wrong — but sometimes an element is genuinely optional.', "import { test, expect } from '@playwright/test';\n\n"],
      ['Start a normal test that opens the shop.', "test('optional banner does not break the test', async ({ page }) => {\n  await page.goto('/shop');\n"],
      ['A cookie banner might appear, or not. We give it a short timeout and catch the error if it never shows.', "  try {\n    await page.getByRole('button', { name: 'Accept cookies' }).click({ timeout: 1000 });\n  } catch {\n    console.log('No cookie banner — carrying on');\n  }\n"],
      ['finally always runs — perfect for logging or clean-up.', "  finally {\n    console.log('Banner check done');\n  }\n\n"],
      ['Now the real checks. These must never be wrapped in try/catch — a failure here is a real bug.', "  await page.getByPlaceholder('Username').fill('standard_user');\n  await page.getByPlaceholder('Password').fill('secret_sauce');\n  await page.getByRole('button', { name: 'Login' }).click();\n  await expect(page).toHaveURL(/inventory/);\n});\n"],
      ['Rule of thumb: catch only what is optional, and always rethrow or assert on what matters. Run it and watch the Debug console.', ''],
    ] },
    { id: 'loops', title: 'Loops in TypeScript', summary: 'for…of and the classic for loop — check every price in a list.', learn: ['Repeat a check for every item with for…of', 'Why list positions start at 0', 'Use the classic for loop when you need the index'], parts: [
      ['Loops repeat the same job for every item. Let us check every price in the shop.', "import { test, expect } from '@playwright/test';\n\n"],
      ['Log in first.', "test('every price is valid', async ({ page }) => {\n  await page.goto('/shop');\n  await page.getByTestId('username').fill('standard_user');\n  await page.getByTestId('password').fill('secret_sauce');\n  await page.getByTestId('login-button').click();\n\n"],
      ['allTextContents gives us an array of strings — one per price.', "  const texts = await page.getByTestId('inventory-item-price').allTextContents();\n  const prices: number[] = texts.map(t => Number(t.replace('$', '')));\n\n"],
      ['for…of walks through every value. Use it when you do not care about the position.', "  for (const price of prices) {\n    console.log('Checking price', price);\n    expect(price).toBeGreaterThan(0);\n  }\n\n"],
      ['The classic for loop gives you the index i. Arrays start at 0, so the last index is length − 1.', "  let total = 0;\n  for (let i = 0; i < prices.length; i++) {\n    total = total + prices[i];\n  }\n  expect(total).toBeCloseTo(129.94);\n});\n"],
      ['Six prices, one loop, one assertion each. Run it to see every price in the Debug console.', ''],
    ] },
    { id: 'locator-types', title: 'Types of locators in Playwright', summary: 'Role, label, placeholder, text, test id, CSS and XPath — and when to use each.', learn: ['The recommended priority order', 'Test ids for unstable text', 'CSS and XPath as a last resort'], parts: [
      ['Playwright has many ways to find an element. Here they are, best first.', "import { test, expect } from '@playwright/test';\n\ntest('seven ways to find things', async ({ page }) => {\n  await page.goto('/widgets/form');\n\n"],
      ['1 — getByRole: what a user and a screen reader see. Your default choice.', "  await page.getByRole('button', { name: 'Create account' }).isVisible();\n"],
      ['2 — getByLabel: form fields by their label text.', "  await page.getByLabel('Full name').fill('Satya');\n"],
      ['3 — getByPlaceholder: inputs without a label.', "  await page.getByPlaceholder('you@example.com').fill('satya@example.com');\n"],
      ['4 — getByText: non-interactive text like headings and messages.', "  await expect(page.getByText('Registration Form', { exact: true })).toBeVisible();\n"],
      ['5 — getByTestId: when text changes or repeats. The config maps it to data-test.', "  await page.getByTestId('bio').fill('QA engineer');\n"],
      ['6 and 7 — CSS and XPath. They work, but they break when the markup changes. Use them last.', "  await page.locator('#pwd').fill('secret123');\n  await page.locator('//select[@id=\"country\"]').selectOption('in');\n});\n"],
      ['Try each one in the locator tester above the practice browser — it shows how many elements match.', ''],
    ] },
    { id: 'many', title: 'How to handle when many elements match', summary: 'Strict mode, first/nth, filter, count and all().', learn: ['Why strict mode throws', 'first(), nth() and filter()', 'Looping with all()'], parts: [
      ['Six products, six Add to cart buttons. What happens if we click "the" button?', "import { test, expect } from '@playwright/test';\n\ntest('many matching elements', async ({ page }) => {\n  await page.goto('/shop');\n  await page.getByTestId('username').fill('standard_user');\n  await page.getByTestId('password').fill('secret_sauce');\n  await page.getByTestId('login-button').click();\n\n"],
      ['count() tells you how many match — no waiting, just a number.', "  const buttons = page.getByRole('button', { name: 'Add to cart' });\n  await expect(buttons).toHaveCount(6);\n\n"],
      ['Clicking buttons directly would throw a strict mode violation. Be explicit: first(), last() or nth(i).', "  await buttons.first().click();\n  await buttons.nth(1).click();\n\n"],
      ['Better: filter by the text that makes the row unique.', "  await page.getByTestId('inventory-item')\n    .filter({ hasText: 'Fleece Jacket' })\n    .getByRole('button', { name: 'Add to cart' })\n    .click();\n\n"],
      ['all() returns one locator per element — handy for loops.', "  for (const name of await page.getByTestId('inventory-item-name').all()) {\n    console.log(await name.textContent());\n  }\n  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('3');\n});\n"],
      ['Remember: strict mode is your friend — it stops a test from silently clicking the wrong thing.', ''],
    ] },
    { id: 'network', title: 'Network interception in Playwright', summary: 'Watch, wait for and fake network traffic.', learn: ['page.on("request") to watch traffic', 'waitForResponse to sync with the API', 'route.fulfill to fake responses'], parts: [
      ['The Users page loads its data from /api/users. Let us watch that call.', "import { test, expect } from '@playwright/test';\n\ntest('watch, wait and mock', async ({ page }) => {\n"],
      ['page.on("request") fires for every request the page makes.', "  page.on('request', req => console.log('→', req.method(), req.url()));\n\n"],
      ['Start waiting BEFORE the navigation, then await the promise after.', "  const responsePromise = page.waitForResponse('**/api/users');\n  await page.goto('/users');\n  const response = await responsePromise;\n  expect(response.status()).toBe(200);\n\n"],
      ['Now fake it: route intercepts the call and fulfill sends our own JSON.', "  await page.route('**/api/users', route =>\n    route.fulfill({ json: [{ id: 1, name: 'Satya', email: 'satya@example.test' }] })\n  );\n  await page.reload();\n  await expect(page.getByTestId('user-row')).toHaveCount(1);\n});\n"],
      ['Mocking makes rare states — empty lists, errors, slow servers — easy to test.', ''],
    ] },
    { id: 'api', title: 'API testing with Playwright', summary: 'The request fixture: GET, POST, status codes and JSON checks.', learn: ['Use the request fixture', 'Check status and body', 'Chain calls: create then read'], parts: [
      ['No browser needed for API tests — the request fixture sends HTTP calls directly.', "import { test, expect } from '@playwright/test';\n\nconst API = 'https://api.practice.qa';\n\n"],
      ['GET a list and check status plus shape.', "test('read and create bookings', async ({ request }) => {\n  const list = await request.get(`${API}/booking`);\n  await expect(list).toBeOK();\n  expect((await list.json()).length).toBeGreaterThan(0);\n\n"],
      ['POST sends JSON with the data option.', "  const created = await request.post(`${API}/booking`, {\n    data: { firstname: 'Satya', lastname: 'K', totalprice: 150, depositpaid: true,\n            bookingdates: { checkin: '2026-12-01', checkout: '2026-12-05' } },\n  });\n  const { bookingid } = await created.json();\n\n"],
      ['Read it back to prove it was saved.', "  const one = await request.get(`${API}/booking/${bookingid}`);\n  expect(await one.json()).toMatchObject({ firstname: 'Satya', totalprice: 150 });\n});\n"],
      ['That is a full create-and-verify API test. Fast, stable, and a great way to set up data for UI tests.', ''],
    ] },
  ];
  /* ---------- Learn by typing topics ---------- */
  // Each step: [narration, comment line shown, code line(s) the learner types]
  Lab.content.typing = [
    { id: 'ts-basics', icon: '🔤', title: 'TypeScript basics: variables and types', summary: 'const, let, string, number and arrays: the basics every test uses.', level: 'Beginner', file: 'tests/practice/ts-basics.spec.ts', steps: [
      ['Every test file starts by importing test and expect.', '// Bring in test and expect from Playwright', "import { test, expect } from '@playwright/test';"],
      ['const holds a value that never changes — like a base URL.', '// A constant: it never changes', "const shop: string = '/shop';"],
      ['let is for values that change. Here a counter.', '// A variable that will change', 'let attempts: number = 0;'],
      ['An array of strings, typed with string[].', '// A list of users to try', "const users: string[] = ['standard_user', 'problem_user'];"],
      ['Now open a test that uses them.', '// Declare the test', "test('types in action', async ({ page }) => {"],
      ['Use the constant in goto.', '  // Open the shop', '  await page.goto(shop);'],
      ['Change the variable, then assert on it.', '  // Count one attempt', '  attempts = attempts + 1;'],
      ['expect works on plain values too.', '  // Check our data', '  expect(users).toHaveLength(2);'],
      ['Close the test with }); and press Run.', '  // Done', '});'],
    ] },
    { id: 'login', icon: '🔐', title: 'Log in to the shop', summary: 'Your first full test, from the import line to two checks.', level: 'Beginner', file: 'tests/practice/login.spec.ts', steps: [
      ['Let us write your first test together. Every test file starts with an import.', '// Bring in test and expect from Playwright', "import { test, expect } from '@playwright/test';"],
      ['test() takes a name and an async function that receives page.', '// A test with a clear name', "test('standard user can log in', async ({ page }) => {"],
      ['Open the login page. The path is added to baseURL.', '  // Open the shop', "  await page.goto('/shop');"],
      ['Find the username box by its placeholder and fill it.', '  // Type the username', "  await page.getByPlaceholder('Username').fill('standard_user');"],
      ['Same for the password.', '  // Type the password', "  await page.getByPlaceholder('Password').fill('secret_sauce');"],
      ['Click the Login button, found by role and name.', '  // Press Login', "  await page.getByRole('button', { name: 'Login' }).click();"],
      ['First check: the URL changed.', '  // Check 1: we moved to the products page', '  await expect(page).toHaveURL(/inventory/);'],
      ['Second check: the title says Products. Close the test and run it.', '  // Check 2: the page title', "  await expect(page.getByTestId('title')).toHaveText('Products');\n});"],
    ] },
    { id: 'wrong-password', icon: '🚫', title: 'Wrong password shows an error', summary: 'A negative test: check the error message a user sees.', level: 'Beginner', file: 'tests/practice/wrong-password.spec.ts', steps: [
      ['Negative tests prove the app refuses bad input. Start with the import.', '// Import', "import { test, expect } from '@playwright/test';"],
      ['Name it after the behaviour you expect.', '// A negative test', "test('wrong password shows an error', async ({ page }) => {"],
      ['Open the login page.', '  // Open the shop', "  await page.goto('/shop');"],
      ['A real user name…', '  // Correct user', "  await page.getByPlaceholder('Username').fill('standard_user');"],
      ['…with a wrong password.', '  // Wrong password', "  await page.getByPlaceholder('Password').fill('not-the-password');"],
      ['Try to log in.', '  // Press Login', "  await page.getByRole('button', { name: 'Login' }).click();"],
      ['Check the error a user would read.', '  // The error message', "  await expect(page.getByTestId('error')).toContainText('do not match');"],
      ['And make sure we did NOT move on. Close the test.', '  // Still on the login page', "  await expect(page).toHaveURL('/shop');\n});"],
    ] },
    { id: 'sort', icon: '🔎', title: 'Sort products by price', summary: 'Pick an option in a dropdown and check the result.', level: 'Beginner', file: 'tests/practice/sort.spec.ts', steps: [
      ['Import first.', '// Import', "import { test, expect } from '@playwright/test';"],
      ['Declare the test.', '// Sort low to high', "test('sort by price low to high', async ({ page }) => {"],
      ['Log in — three lines you already know.', '  // Log in', "  await page.goto('/shop');"],
      ['Username by test id this time.', '  // Username', "  await page.getByTestId('username').fill('standard_user');"],
      ['Password.', '  // Password', "  await page.getByTestId('password').fill('secret_sauce');"],
      ['Login button.', '  // Submit', "  await page.getByTestId('login-button').click();"],
      ['selectOption picks a dropdown value — lohi means low to high.', '  // Choose the sort order', "  await page.getByTestId('product-sort-container').selectOption('lohi');"],
      ['The cheapest item should now be first. Close and run.', '  // Cheapest first', "  await expect(page.getByTestId('inventory-item-price').first()).toHaveText('$7.99');\n});"],
    ] },
    { id: 'cart', icon: '🛒', title: 'Add a product to the cart', summary: 'Open a product, add it, and check the cart badge.', level: 'Beginner', file: 'tests/practice/cart.spec.ts', steps: [
      ['Import.', '// Import', "import { test, expect } from '@playwright/test';"],
      ['Declare the test.', '// Add to cart', "test('add the backpack to the cart', async ({ page }) => {"],
      ['Open the shop.', '  // Log in', "  await page.goto('/shop');"],
      ['Username.', '  // Username', "  await page.getByTestId('username').fill('standard_user');"],
      ['Password.', '  // Password', "  await page.getByTestId('password').fill('secret_sauce');"],
      ['Submit.', '  // Submit', "  await page.getByTestId('login-button').click();"],
      ['Open the product by clicking its name.', '  // Open the product page', "  await page.getByText('Trail Backpack').click();"],
      ['Add it to the cart.', '  // Add to cart', "  await page.getByRole('button', { name: 'Add to cart' }).click();"],
      ['The badge on the cart icon should show 1. Close and run.', '  // The badge shows 1', "  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');\n});"],
    ] },
  ];

  /* ---------- What's new (changelog) ---------- */
  Lab.content.changelog = [
    { date: '6 Dec 2026', title: '18 new practice components', isNew: true, body: 'The practice browser now has radio buttons and ratings, a calendar and native date inputs, infinite scroll and a long scrolling page, tabs, accordion, modal dialog, tooltips, sliders, autocomplete, custom dropdowns and menus, click types, key presses, dynamic controls, text inputs, pagination with select-all, progress bars and toasts, and a carousel. Open them at practice.qa/widgets. Five new Learn by typing topics practise them, and the runner now supports Shift-click, mouse wheel scrolling and viewport checks correctly.' },
    { date: '6 Dec 2026', title: 'Close all tabs', body: 'The tab bar now has Close others and Close all buttons (always visible, even when tabs scroll). Both are also in the command palette.' },
    { date: '6 Dec 2026', title: 'Livelier welcome page + typing fix', isNew: true, body: 'The welcome page now has a live test-run animation, count-up stats, a tip and an interview question of the day, a What\u2019s new ticker and confetti when you finish a lesson. Learn by typing now accepts the space bar and keeps keys you type between lines, even if a button had focus.' },
    { date: '5 Dec 2026', title: `${Lab.site.name} launched`, isNew: true, body: 'A VS Code-style Playwright IDE in your browser with real test runs against built-in practice apps.', bullets: ['71 chapters of notes as lessons', 'Live coding, code explainers and learn-by-typing', 'Progress saved and synced — continue where you left off'] },
    { date: '5 Dec 2026', title: 'E2E test cases + export to Excel', isNew: true, body: 'The AI test case generator now has an “E2E for Stories” mode: comprehensive end-to-end coverage ordered negative → edge → boundary (BVA) → backward compatibility → UI → positive, with preconditions, steps, test data and priority, shown as a table. Export the result to Excel (.xlsx) in one click, or copy the prompt to run it in any assistant. Focused mode (concise Markdown cases) is still there.' },
    { date: '5 Dec 2026', title: 'AI test case generator is live', isNew: true, body: 'The AI test case generator now works: describe a feature or paste a user story and get structured manual test cases — negative first, then positive, with numbered expected results — following the house style. One click turns them into a Playwright spec, or saves them as Markdown. Open it from the welcome page tile or the command palette (Ctrl/Cmd+P → “AI test case generator”). It runs in the published app; allow AI when prompted.' },
    { date: '5 Dec 2026', title: 'Learn by typing, rebuilt — and a Siri-style voice', isNew: true, body: 'Learn by typing now checks every character as you go: the next character is highlighted, a wrong key asks you to press Backspace, and a correct line turns green and advances on its own with a one-line “why”. There’s a “Finish the test for me” button and clearer score-bar states. The narrator has a voice picker (Settings → Learn by typing) with a Test button — pick “Auto” for your device’s best voice, which is a Siri-style voice on Apple devices.' },
    { date: '5 Dec 2026', title: 'Runnable complete code for every chapter', isNew: true, body: 'All 77 chapters — core, framework, CI/CD, interview prep and the Cucumber track — now have a complete, runnable file at the end of the lesson. Press Run to see each topic print its result in the console.' },
    { date: '5 Dec 2026', title: 'Welcome page, complete lesson code and a new narrator', isNew: true, body: 'A welcome page with quick links and tiles opens first (click the logo to come back). Every lesson now ends with one complete file you can run and see the console output. The audio tutor has a warmer female voice with natural pauses, tips and transitions.' },
    { date: '5 Dec 2026', title: 'Interview flashcards', isNew: true, body: '150 interview questions from the notes, as flip cards with "Got it" tracking.' },
    { date: '5 Dec 2026', title: 'Locator tester and element picker', body: 'Type a locator above the practice browser to see every match highlighted, or pick an element to get one.' },
  ];
})();
