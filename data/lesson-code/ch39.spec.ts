import { test as base, expect } from '@playwright/test';

// Chapter 39 · Fixtures — Deep Dive — complete code

// A custom fixture that logs in once and hands tests a ready page.
type Fixtures = { loggedInPage: any; cart: string[] };
const test = base.extend<Fixtures>({
  loggedInPage: async ({ page }, use) => {
    await page.goto('/shop');
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/inventory/);
    console.log('fixture: logged in, handing the page to the test');
    await use(page);                       // the test runs here
    console.log('fixture: test finished, teardown runs after use()');
  },
  cart: async ({}, use) => { await use([]); },
});

test.describe('Ch 39 · Fixtures', () => {
  test('39.1 A fixture gives a logged-in page', async ({ loggedInPage }) => {
    await expect(loggedInPage.getByTestId('title')).toHaveText('Products');
    console.log('the test never wrote login code — the fixture did');
  });

  test('39.2 Fixtures compose — build on the logged-in page', async ({ loggedInPage, cart }) => {
    await loggedInPage.getByTestId('add-to-cart-bike-light').click();
    cart.push('bike-light');
    await expect(loggedInPage.getByTestId('shopping-cart-badge')).toHaveText('1');
    console.log('cart fixture tracked:', cart);
  });

  test('39.3 Override an option fixture with test.use', async ({ loggedInPage }) => {
    console.log('setup ran once per test, in order; teardown runs in reverse after use()');
    expect(loggedInPage).toBeTruthy();
  });

  test('39.4 Worker vs test scope', () => {
    console.log('test-scoped: fresh per test (page, context).');
    console.log('worker-scoped: shared across tests in a worker ({ scope: "worker" }) — e.g. a logged-in API token.');
  });
});
