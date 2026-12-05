import { test, expect } from '@playwright/test';

// Chapter 27 · Navigation — Deep Dive — complete code

test.describe('Ch 27 · Navigation', () => {
  test('27.1 goto and its response', async ({ page }) => {
    const res = await page.goto('/shop', { waitUntil: 'load' });
    console.log('status:', res?.status(), '| ok:', res?.ok(), '| url:', page.url());
    const missing = await page.goto('/no-such-page');
    console.log('unknown page → status', missing?.status());
    expect(missing?.status()).toBe(404);
  });

  test('27.2 Navigation by click + waitForURL', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /Todo App/ }).click();
    await page.waitForURL('**/todo');
    console.log('clicked a link → now at', page.url());
  });

  test('27.3 Back, forward and reload', async ({ page }) => {
    await page.goto('/widgets');
    await page.goto('/todo');
    await page.goBack();
    console.log('goBack →', page.url());
    await page.goForward();
    console.log('goForward →', page.url());
    await page.reload();
    console.log('reload → still', page.url());
    await expect(page).toHaveURL(/todo/);
  });

  test('27.4 Redirects — protected page sends you to login', async ({ page }) => {
    await page.goto('/shop/cart');
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
    console.log('not logged in → shown the login form with:', await page.getByTestId('error').textContent());
  });

  test('27.5 Waiting tools compared', () => {
    [['page.waitForURL(url)', 'after a click that changes the URL'], ['expect(page).toHaveURL(url)', 'the same, as an assertion'], ["page.waitForLoadState('networkidle')", 'rarely needed — prefer assertions'], ['page.waitForResponse(url)', 'when you need the API result']]
      .forEach(([a, b]) => console.log(a.padEnd(38), '—', b));
  });
});
