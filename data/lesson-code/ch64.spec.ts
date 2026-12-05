import { test, expect } from '@playwright/test';

// Chapter 64 · Interview Questions — Playwright Core — complete code

test.describe('Ch 64 · Interview — Playwright core', () => {
  test('64.1 What is auto-waiting?', async ({ page }) => {
    console.log('A: Playwright waits for an element to be actionable (visible, stable, enabled) before acting,');
    console.log('   and assertions retry until they pass or time out — so no manual sleeps.');
    await page.goto('/widgets/dynamic');
    await page.getByRole('button', { name: 'Start' }).click();
    await expect(page.getByText('Hello World!')).toBeVisible();
    console.log('proved: clicked Start, assertion waited for the delayed text');
  });

  test('64.2 Locator vs ElementHandle?', async ({ page }) => {
    console.log('A: A locator is lazy and re-queries each use (never stale); a handle is a one-time reference.');
    await page.goto('/shop');
    expect(await page.getByRole('button', { name: 'Login' }).count()).toBe(1);
  });

  test('64.3 getByRole vs CSS/XPath — which first?', async ({ page }) => {
    console.log('A: Prefer user-facing locators: getByRole/getByLabel/getByText/getByTestId. CSS/XPath last.');
    await page.goto('/shop');
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  });

  test('64.4 What is strict mode?', async ({ page }) => {
    console.log('A: A locator that matches more than one element throws, so ambiguous selectors fail loudly.');
    await page.goto('/shop');
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();
    const err = await page.getByRole('button', { name: 'Add to cart' }).click({ timeout: 800 }).catch(e => e);
    console.log('ambiguous click →', String(err.message).split('\n')[0]);
    expect(String(err.message)).toContain('strict mode');
  });

  test('64.5 fixtures, and the test lifecycle', () => {
    console.log('A: Fixtures provide ready-made objects (page, context, request, custom ones) per test.');
    console.log('   Lifecycle: beforeAll → beforeEach → test → afterEach → afterAll.');
    expect(true).toBe(true);
  });

  test('64.6 How do you handle authentication?', () => {
    console.log('A: Log in once (UI or API), save storageState, then reuse it via use: { storageState } — fast & stable.');
  });
});
