import { test, expect } from '@playwright/test';

// Chapter 67 · Interview Questions — Async, Navigation, Locators — complete code

test.describe('Ch 67 · Interview — async, navigation, locators', () => {
  test('67.1 Why await before most Playwright calls?', async ({ page }) => {
    console.log('A: Most methods return Promises; await makes the next line wait for the real result.');
    const p = page.goto('/shop');
    console.log('before await, goto returns →', typeof p.then === 'function' ? 'a Promise' : typeof p);
    await p; expect(page.url()).toContain('/shop');
  });

  test('67.2 Which calls are synchronous?', async ({ page }) => {
    await page.goto('/shop');
    console.log('sync (no await): creating a locator, page.url(), locator chaining.');
    console.log('async (await): actions, assertions, navigation, anything touching the browser.');
    const loc = page.getByRole('button', { name: 'Login' });   // sync
    expect(page.url()).toContain('/shop');
    await expect(loc).toBeVisible();
  });

  test('67.3 waitForURL vs toHaveURL?', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /Todo App/ }).click();
    await page.waitForURL('**/todo');
    console.log('waitForURL = wait; toHaveURL = assertion (also waits). Prefer the assertion in tests.');
    await expect(page).toHaveURL(/todo/);
  });

  test('67.4 How to wait for an API response?', async ({ page }) => {
    const [res] = await Promise.all([page.waitForResponse('**/api/users'), page.goto('/users')]);
    console.log('waited for response →', res.status());
    expect(res.ok()).toBeTruthy();
  });

  test('67.5 filter / nth / chaining?', async ({ page }) => {
    await page.goto('/shop');
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();
    const jacket = page.getByTestId('inventory-item').filter({ hasText: 'Fleece Jacket' });
    console.log('filtered price →', await jacket.getByTestId('inventory-item-price').textContent());
    await expect(jacket).toHaveCount(1);
  });
});
