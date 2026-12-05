import { test, expect } from '@playwright/test';

// Chapter 68 · Common Errors and Their Solutions — complete code
// Each test reproduces a real error, then shows the fix.

test.describe('Ch 68 · Common errors and fixes', () => {
  test('68.1 Strict mode violation → make the locator specific', async ({ page }) => {
    await page.goto('/shop');
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();
    const err = await page.getByTestId('inventory-item').click({ timeout: 700 }).catch(e => e);
    console.log('ERROR →', String(err.message).split('\n')[0]);
    // FIX: narrow it
    await page.getByTestId('inventory-item').filter({ hasText: 'Bike Light' }).getByRole('button').click();
    console.log('FIX  → filter({ hasText }) then act; badge =', await page.getByTestId('shopping-cart-badge').textContent());
    expect(String(err.message)).toContain('strict mode');
  });

  test('68.2 Timeout waiting for a locator → wrong/typo selector', async ({ page }) => {
    await page.goto('/shop');
    const err = await page.getByRole('button', { name: 'Signin' }).click({ timeout: 700 }).catch(e => e);
    console.log('ERROR →', String(err.message).split('\n')[0], '(name was wrong)');
    await page.getByRole('button', { name: 'Login' }).click();     // FIX: correct name
    console.log('FIX  → correct accessible name "Login"');
    expect(String(err.message).toLowerCase()).toContain('timeout');
  });

  test('68.3 Assertion too early → use a web-first assertion', async ({ page }) => {
    await page.goto('/widgets/dynamic');
    await page.getByRole('button', { name: 'Start' }).click();
    console.log('BAD: isVisible() right away →', await page.getByText('Hello World!').isVisible(), '(may be false, too early)');
    await expect(page.getByText('Hello World!')).toBeVisible();     // FIX: retries
    console.log('FIX → expect(...).toBeVisible() waits for it');
  });

  test('68.4 Missing await → floating promise', () => {
    console.log('ERROR: forgetting await means the action may not finish before the next line.');
    console.log('FIX: await every action/assertion; enable eslint-plugin-playwright to catch it.');
    expect(true).toBe(true);
  });

  test('68.5 Element not clickable (covered) → auto-wait or scroll', async ({ page }) => {
    console.log('A: Playwright auto-waits for actionability and scrolls into view; if an overlay blocks it,');
    console.log('   close the overlay first rather than using { force: true }.');
    await page.goto('/shop');
    expect(await page.getByRole('button', { name: 'Login' }).isEnabled()).toBe(true);
  });
});
