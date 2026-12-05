/* Content packs register through Lab — add more files like this one (see EXTENDING.md). */
Lab.addStarterFiles({
'playwright.config.ts': `import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    // Every page.goto('/shop') resolves against this
    baseURL: 'https://practice.qa',
    // The practice apps use data-test="..." (like Sauce Demo)
    testIdAttribute: 'data-test',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
`,
'tests/login.spec.ts': `import { test, expect } from '@playwright/test';

test.describe('Login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/shop');
  });

  test('locked out user sees an error', { tag: '@negative' }, async ({ page }) => {
    await page.getByPlaceholder('Username').fill('locked_out_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page.getByTestId('error')).toContainText('locked out');
    await expect(page).toHaveURL('/shop');
  });

  test('valid user lands on Products', { tag: '@smoke' }, async ({ page }) => {
    await expect(page).toHaveTitle('Practice Shop');

    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/inventory/);
    await expect(page.getByTestId('title')).toHaveText('Products');
    await expect(page.getByTestId('inventory-item')).toHaveCount(6);
  });
});
`,
'tests/cart.spec.ts': `import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/shop');
  await page.getByTestId('username').fill('standard_user');
  await page.getByTestId('password').fill('secret_sauce');
  await page.getByTestId('login-button').click();
});

test('adding two products updates the cart badge', async ({ page }) => {
  await page.getByTestId('add-to-cart-trail-backpack').click();
  await page.getByTestId('add-to-cart-bike-light').click();
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');

  await page.getByTestId('shopping-cart-link').click();
  await expect(page.getByTestId('inventory-item-name')).toHaveText(['Trail Backpack', 'Bike Light']);
});

test('sort by price, low to high', async ({ page }) => {
  await page.getByTestId('product-sort-container').selectOption('lohi');
  const prices = await page.getByTestId('inventory-item-price').allTextContents();
  const numbers = prices.map(p => Number(p.replace('$', '')));
  expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
});

test('remove a product using filter()', async ({ page }) => {
  const backpack = page.getByTestId('inventory-item').filter({ hasText: 'Trail Backpack' });
  await backpack.getByRole('button', { name: 'Add to cart' }).click();
  await expect(backpack.getByRole('button', { name: 'Remove' })).toBeVisible();
  await backpack.getByRole('button', { name: 'Remove' }).click();
  await expect(page.getByTestId('shopping-cart-badge')).toBeHidden();
});
`,
'tests/checkout.spec.ts': `import { test, expect } from '@playwright/test';

test('complete checkout end to end', { tag: '@e2e' }, async ({ page }) => {
  await test.step('log in', async () => {
    await page.goto('/shop');
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('password').fill('secret_sauce');
    await page.getByTestId('login-button').click();
  });

  await test.step('add the fleece jacket', async () => {
    await page.getByTestId('add-to-cart-fleece-jacket').click();
    await page.getByTestId('shopping-cart-link').click();
    await page.getByTestId('checkout').click();
  });

  await test.step('fill your information', async () => {
    await page.getByTestId('firstName').fill('Asha');
    await page.getByTestId('lastName').fill('Rao');
    await page.getByTestId('postalCode').fill('560001');
    await page.getByTestId('continue').click();
  });

  await test.step('check totals and finish', async () => {
    await expect(page.getByTestId('subtotal-label')).toHaveText('Item total: $49.99');
    await expect(page.getByTestId('tax-label')).toHaveText('Tax: $4.00');
    await expect(page.getByTestId('total-label')).toHaveText('Total: $53.99');
    await page.getByTestId('finish').click();
    await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
  });
});

test('first name is required', async ({ page }) => {
  await page.goto('/shop');
  await page.getByTestId('username').fill('standard_user');
  await page.getByTestId('password').fill('secret_sauce');
  await page.getByTestId('login-button').click();
  await page.getByTestId('shopping-cart-link').click();
  await page.getByTestId('checkout').click();
  await page.getByTestId('continue').click();
  await expect(page.getByTestId('error')).toHaveText('Error: First Name is required');
});
`,
'tests/widgets.spec.ts': `import { test, expect } from '@playwright/test';

test('checkboxes', async ({ page }) => {
  await page.goto('/widgets/checkboxes');
  const first = page.getByRole('checkbox', { name: 'checkbox 1' });
  await first.check();
  await expect(first).toBeChecked();
  await page.getByRole('checkbox', { name: 'checkbox 2' }).uncheck();
  await expect(page.getByRole('checkbox', { name: 'checkbox 2' })).not.toBeChecked();
  await page.getByRole('switch', { name: 'Dark mode' }).click();
  await expect(page.getByRole('switch', { name: 'Dark mode' })).toHaveAttribute('aria-checked', 'true');
});

test('dropdowns', async ({ page }) => {
  await page.goto('/widgets/dropdown');
  await page.getByLabel('Choose an option').selectOption('Option 2');
  await expect(page.getByLabel('Choose an option')).toHaveValue('2');
  await page.getByLabel('Favourite colours').selectOption(['red', 'blue']);
  await expect(page.getByLabel('Favourite colours')).toHaveValues(['red', 'blue']);
});

test('confirm dialog — accept it', async ({ page }) => {
  await page.goto('/widgets/alerts');
  page.once('dialog', async dialog => {
    expect(dialog.message()).toBe('I am a JS Confirm');
    await dialog.accept();
  });
  await page.getByRole('button', { name: 'Click for JS Confirm' }).click();
  await expect(page.locator('#result')).toHaveText('You clicked: Ok');
});

test('iframe', async ({ page }) => {
  await page.goto('/widgets/frames');
  const frame = page.frameLocator('#frame1');
  await frame.getByLabel('Your message').fill('Playwright rocks');
  await frame.getByRole('button', { name: 'Send' }).click();
  await expect(frame.getByRole('status')).toHaveText('Thanks: Playwright rocks');
});

test('dynamic loading — no hard waits', async ({ page }) => {
  await page.goto('/widgets/dynamic');
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByRole('heading', { name: 'Hello World!' })).toBeVisible();
});
`,
'tests/todo.spec.ts': `import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/todo');
});

test('add, complete and count todos', async ({ page }) => {
  const input = page.getByPlaceholder('What needs to be done?');
  for (const item of ['Write a test', 'Run it', 'Fix it']) {
    await input.fill(item);
    await input.press('Enter');
  }
  await expect(page.getByTestId('todo-title')).toHaveText(['Write a test', 'Run it', 'Fix it']);

  await page.getByRole('checkbox', { name: 'Toggle Run it' }).check();
  await expect(page.getByTestId('todo-count')).toHaveText('2 items left');

  await page.getByRole('link', { name: 'Completed' }).click();
  await expect(page.getByTestId('todo-item')).toHaveCount(1);
});
`,
'tests/api.spec.ts': `import { test, expect } from '@playwright/test';

// The sandbox serves a mock REST API at https://api.practice.qa
const API = 'https://api.practice.qa';

test('GET /users returns 10 users', { tag: '@api' }, async ({ request }) => {
  const res = await request.get(\`\${API}/users\`);
  await expect(res).toBeOK();
  const users = await res.json();
  expect(users).toHaveLength(10);
  expect(users[0]).toMatchObject({ id: 1, name: 'Leanne Graham' });
});

test('POST /users creates a user', { tag: '@api' }, async ({ request }) => {
  const res = await request.post(\`\${API}/users\`, { data: { name: 'Asha', job: 'SDET' } });
  expect(res.status()).toBe(201);
  expect(await res.json()).toEqual(expect.objectContaining({ name: 'Asha', id: expect.any(Number) }));
});

test('mock the users API — empty state', async ({ page }) => {
  await page.route('**/api/users', route => route.fulfill({ status: 200, json: [] }));
  await page.goto('/users');
  await expect(page.getByTestId('users-empty')).toHaveText('No users found.');
});

test('mock a server error', async ({ page }) => {
  await page.route('**/api/users', route => route.fulfill({ status: 500, body: 'boom' }));
  await page.goto('/users');
  await expect(page.getByRole('alert')).toContainText('HTTP 500');
});

test('wait for the real response', async ({ page }) => {
  const responsePromise = page.waitForResponse('**/api/users');
  await page.goto('/users');
  const response = await responsePromise;
  expect(response.status()).toBe(200);
  await expect(page.getByTestId('user-row')).toHaveCount(10);
});
`,
'pages/LoginPage.ts': `import { type Page, type Locator, expect } from '@playwright/test';

export class LoginPage {
  readonly username: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;
  readonly error: Locator;

  constructor(private readonly page: Page) {
    this.username = page.getByPlaceholder('Username');
    this.password = page.getByPlaceholder('Password');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.error = page.getByTestId('error');
  }

  async goto() {
    await this.page.goto('/shop');
  }

  async login(user: string, pass = 'secret_sauce') {
    await this.username.fill(user);
    await this.password.fill(pass);
    await this.loginButton.click();
  }

  async expectError(text: string | RegExp) {
    await expect(this.error).toContainText(text);
  }
}
`,
'pages/InventoryPage.ts': `import { type Page, type Locator, expect } from '@playwright/test';

export class InventoryPage {
  readonly title: Locator;
  readonly items: Locator;
  readonly cartBadge: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  async expectLoaded() {
    await expect(this.page).toHaveURL(/inventory/);
    await expect(this.title).toHaveText('Products');
  }

  async addToCart(productName: string) {
    await this.items.filter({ hasText: productName }).getByRole('button', { name: 'Add to cart' }).click();
  }
}
`,
'fixtures/pages.ts': `import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

type Pages = { loginPage: LoginPage; inventoryPage: InventoryPage };

// Page objects as fixtures: tests just ask for { loginPage }
export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
});
export { expect } from '@playwright/test';
`,
'tests/login-pom.spec.ts': `import { test, expect } from '../fixtures/pages';

test('standard user can buy a backpack (POM + fixtures)', async ({ loginPage, inventoryPage }) => {
  await loginPage.login('standard_user');
  await inventoryPage.expectLoaded();
  await inventoryPage.addToCart('Trail Backpack');
  await expect(inventoryPage.cartBadge).toHaveText('1');
});

const badLogins = [
  { user: '', error: 'Username is required' },
  { user: 'locked_out_user', error: 'locked out' },
  { user: 'nobody', error: 'do not match' },
];
for (const { user, error } of badLogins) {
  test(\`login fails for "\${user || 'empty'}"\`, { tag: '@negative' }, async ({ loginPage }) => {
    await loginPage.login(user);
    await loginPage.expectError(error);
  });
}
`,
'test-data/users.json': `[
  { "user": "standard_user", "canLogin": true },
  { "user": "problem_user", "canLogin": true },
  { "user": "locked_out_user", "canLogin": false }
]
`,
'README.md': `# Playwright practice workspace

Everything here runs in the sandbox browser on the right — no install.

- **Run**: ▶ Run (Ctrl+Enter) runs the open file; the Testing view runs single tests.
- **Practice apps**: https://practice.qa — /shop, /widgets, /todo, /users
- **Shop users**: standard_user, locked_out_user, problem_user, performance_glitch_user — password **secret_sauce**
- **Mock API**: https://api.practice.qa — /users, /posts, /auth, /booking, /products
- Files are saved in this browser only.
`,
});

/* chapter number → starter file that practises it */
Lab.mapChapterPractice({
  23: 'tests/login.spec.ts', 26: 'tests/login.spec.ts', 27: 'tests/login.spec.ts', 28: 'tests/cart.spec.ts', 29: 'tests/cart.spec.ts', 30: 'tests/todo.spec.ts', 31: 'tests/cart.spec.ts', 32: 'tests/login.spec.ts', 33: 'tests/widgets.spec.ts', 34: 'tests/checkout.spec.ts', 35: 'tests/widgets.spec.ts', 36: 'tests/widgets.spec.ts', 39: 'fixtures/pages.ts', 41: 'tests/api.spec.ts', 42: 'tests/api.spec.ts', 47: 'tests/login-pom.spec.ts', 53: 'pages/LoginPage.ts', 54: 'fixtures/pages.ts', 55: 'tests/checkout.spec.ts',
});

Lab.addChallenges([
  { id: 'c1', ch: 23, title: 'Your first test', goal: 'Open the shop and assert the page title is "Practice Shop".', needs: [/toHaveTitle\(/], hint: "await expect(page).toHaveTitle('Practice Shop')",
    code: `import { test, expect } from '@playwright/test';

test('shop has a title', async ({ page }) => {
  await page.goto('/shop');
  // TODO: assert the page title is "Practice Shop"
});
` },
  { id: 'c2', ch: 29, title: 'Log in with role locators', goal: 'Log in as standard_user using getByRole / getByPlaceholder only (no CSS), then assert the URL contains "inventory".', needs: [/getByRole\(/, /toHaveURL\(/], ban: [/locator\(\s*['"`][#.\[]/], hint: "page.getByRole('button', { name: 'Login' })",
    code: `import { test, expect } from '@playwright/test';

test('login with user-facing locators', async ({ page }) => {
  await page.goto('/shop');
  // TODO: fill username + password (secret_sauce) and click Login
  // TODO: expect the URL to match /inventory/
});
` },
  { id: 'c3', ch: 32, title: 'The locked-out user', goal: 'Try to log in as locked_out_user and assert the error message says the user is locked out.', needs: [/locked_out_user/, /to(Have|Contain)Text\(/], hint: "expect(page.getByTestId('error')).toContainText('locked out')",
    code: `import { test, expect } from '@playwright/test';

test('locked out user is blocked', async ({ page }) => {
  await page.goto('/shop');
  // TODO
});
` },
  { id: 'c4', ch: 35, title: 'Sort by price', goal: 'After logging in, sort products "Price (high to low)" and assert the first price is $49.99.', needs: [/selectOption\(/], hint: "page.getByTestId('inventory-item-price').first()",
    code: `import { test, expect } from '@playwright/test';

test('sort high to low', async ({ page }) => {
  await page.goto('/shop');
  await page.getByTestId('username').fill('standard_user');
  await page.getByTestId('password').fill('secret_sauce');
  await page.getByTestId('login-button').click();
  // TODO: sort and check the first price
});
` },
  { id: 'c5', ch: 31, title: 'Filter a list item', goal: 'Add the "Baby Onesie" to the cart by filtering inventory items by text — then assert the badge shows 1.', needs: [/filter\(\s*\{\s*hasText/], hint: "items.filter({ hasText: 'Baby Onesie' }).getByRole('button')",
    code: `import { test, expect } from '@playwright/test';

test('add a product found by text', async ({ page }) => {
  await page.goto('/shop');
  await page.getByTestId('username').fill('standard_user');
  await page.getByTestId('password').fill('secret_sauce');
  await page.getByTestId('login-button').click();
  const items = page.getByTestId('inventory-item');
  // TODO
});
` },
  { id: 'c6', ch: 55, title: 'Checkout end to end', goal: 'Buy the Bike Light and assert "Thank you for your order!" — use test.step for each stage.', needs: [/test\.step\(/, /Thank you for your order/], hint: 'Steps: login → add → cart → checkout → info → finish',
    code: `import { test, expect } from '@playwright/test';

test('buy a bike light', async ({ page }) => {
  // TODO: use await test.step('...', async () => { ... }) for each stage
});
` },
  { id: 'c7', ch: 35, title: 'Checkboxes and dropdowns', goal: 'On /widgets/checkboxes check box 1; on /widgets/dropdown pick "Option 1" and assert the value is "1".', needs: [/\.check\(/, /selectOption\(/, /toHaveValue\(/], hint: "getByRole('checkbox', { name: 'checkbox 1' })",
    code: `import { test, expect } from '@playwright/test';

test('form controls', async ({ page }) => {
  await page.goto('/widgets/checkboxes');
  // TODO
  await page.goto('/widgets/dropdown');
  // TODO
});
` },
  { id: 'c8', ch: 35, title: 'Handle a prompt', goal: 'On /widgets/alerts answer the JS Prompt with "Playwright" and assert the result text.', needs: [/page\.(on|once)\(\s*['"]dialog/, /accept\(/], hint: "page.once('dialog', d => d.accept('Playwright')) — before clicking!",
    code: `import { test, expect } from '@playwright/test';

test('answer a prompt', async ({ page }) => {
  await page.goto('/widgets/alerts');
  // TODO: register the dialog handler first, then click "Click for JS Prompt"
  await expect(page.locator('#result')).toHaveText('You entered: Playwright');
});
` },
  { id: 'c9', ch: 35, title: 'Inside an iframe', goal: 'Type a message in the iframe on /widgets/frames, send it and assert the confirmation.', needs: [/frameLocator\(|contentFrame\(/], hint: "page.frameLocator('#frame1').getByLabel('Your message')",
    code: `import { test, expect } from '@playwright/test';

test('iframe feedback', async ({ page }) => {
  await page.goto('/widgets/frames');
  // TODO
});
` },
  { id: 'c10', ch: 33, title: 'Wait the right way', goal: 'On /widgets/dynamic click Start and assert "Hello World!" appears — waitForTimeout is not allowed.', needs: [/toBeVisible\(|toHaveText\(|toContainText\(/], ban: [/waitForTimeout/], hint: 'Web-first assertions retry for 5 s by default.',
    code: `import { test, expect } from '@playwright/test';

test('dynamic content', async ({ page }) => {
  await page.goto('/widgets/dynamic');
  // TODO — no waitForTimeout!
});
` },
  { id: 'c11', ch: 30, title: 'Todo keyboard flow', goal: 'Add 3 todos with the Enter key, complete one, and assert "2 items left".', needs: [/press\(\s*['"]Enter/, /2 items left/], hint: "input.press('Enter')",
    code: `import { test, expect } from '@playwright/test';

test('todo counter', async ({ page }) => {
  await page.goto('/todo');
  // TODO
});
` },
  { id: 'c12', ch: 36, title: 'Find a table row', goal: 'On /widgets/tables find the row for jdoe@example.test and assert the Due cell is $100.00.', needs: [/filter\(|getByRole\(\s*['"]row/], hint: "page.getByRole('row').filter({ hasText: 'jdoe@example.test' })",
    code: `import { test, expect } from '@playwright/test';

test('table lookup', async ({ page }) => {
  await page.goto('/widgets/tables');
  // TODO
});
` },
  { id: 'c13', ch: 41, title: 'API: create a booking', goal: 'POST a booking to https://api.practice.qa/booking and assert the response has a bookingid and the same firstname.', needs: [/request\.post\(/, /bookingid/], hint: "await request.post(url, { data: { firstname: 'Asha', ... } })",
    code: `import { test, expect } from '@playwright/test';

test('create booking', async ({ request }) => {
  // TODO
});
` },
  { id: 'c14', ch: 42, title: 'Mock the network', goal: 'Mock /api/users to return two users of your own and assert the page shows "2 users".', needs: [/page\.route\(/, /fulfill\(/], hint: "route.fulfill({ json: [{ id: 1, name: 'A' }, { id: 2, name: 'B' }] })",
    code: `import { test, expect } from '@playwright/test';

test('mocked users', async ({ page }) => {
  // TODO: route first, then goto('/users')
});
` },
  { id: 'c15', ch: 53, title: 'Your own page object', goal: 'Write a TodoPage class (in this file) with add(text) and expectCount(n) methods and use it in the test.', needs: [/class\s+\w+/, /new\s+\w+\(\s*page\s*\)/], hint: 'constructor(private page: Page) { … }',
    code: `import { test, expect, type Page } from '@playwright/test';

// TODO: class TodoPage { ... }

test('todo via page object', async ({ page }) => {
  // const todo = new TodoPage(page);
});
` },
]);
