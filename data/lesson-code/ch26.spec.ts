import { test, expect } from '@playwright/test';

// Chapter 26 · Browser, Context and Page — complete code

test.describe('Ch 26 · Browser, Context and Page', () => {
  test('26.1 Objects you get from fixtures', async ({ page, context, browserName }) => {
    await page.goto('/');
    console.log('browser:', browserName, '| context pages:', context.pages().length, '| page url:', page.url());
  });

  test('26.2 Context state: cookies and storage', async ({ context }) => {
    await context.addCookies([{ name: 'session', value: 'abc123', url: 'https://practice.qa' }]);
    const cookies = await context.cookies();
    console.log('cookies in this context →', cookies.map(c => `${c.name}=${c.value}`));
    const state = await context.storageState();
    console.log('storageState has', state.cookies.length, 'cookie(s) — save it to reuse a login');
    expect(cookies[0].name).toBe('session');
  });

  test('26.3 Every test gets a fresh, isolated context', async ({ page }) => {
    await page.goto('/shop');
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.getByTestId('add-to-cart-bike-light').click();
    console.log('cart badge in this test →', await page.getByTestId('shopping-cart-badge').textContent());
  });

  test('26.4 …so the next test starts empty', async ({ page }) => {
    await page.goto('/shop/inventory');     // not logged in any more
    await expect(page.getByTestId('error')).toContainText('only access');
    console.log('new context → logged out, empty cart (isolation) ✓');
  });

  test('26.5 Two users / multiple tabs (real Playwright)', () => {
    console.log("const admin = await browser.newContext(); const user = await browser.newContext();");
    console.log("const [popup] = await Promise.all([page.waitForEvent('popup'), link.click()]);");
    console.log('The sandbox runs one page per test, so these lines are shown, not run.');
  });
});
