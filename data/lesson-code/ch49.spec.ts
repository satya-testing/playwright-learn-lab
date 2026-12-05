import { test, expect } from '@playwright/test';

// Chapter 49 · Events, Handles and Legacy APIs — complete code

test.describe('Ch 49 · Events and handles', () => {
  test('49.1 Page events: request and response', async ({ page }) => {
    const reqs: string[] = [];
    page.on('request', r => reqs.push(r.method() + ' ' + r.url()));
    page.on('response', r => { if (r.url().includes('/api/')) console.log('response event →', r.status(), r.url()); });
    await page.goto('/users');
    const apiReqs = reqs.filter(u => u.includes('/api/'));
    console.log('request events for /api/ →', apiReqs);
    expect(apiReqs.length).toBeGreaterThan(0);
  });

  test('49.2 waitForEvent — dialog', async ({ page }) => {
    await page.goto('/widgets/alerts');
    const dialogP = page.waitForEvent('dialog');
    await page.getByRole('button', { name: 'Click for JS Alert' }).click();
    const dialog = await dialogP;
    console.log('dialog:', dialog.type(), '-', dialog.message());
    await dialog.accept();
  });

  test('49.3 Locators vs ElementHandles (legacy)', async ({ page }) => {
    await page.goto('/shop');
    console.log('Modern: const btn = page.getByRole("button") — re-queries every action, never stale.');
    console.log('Legacy: const handle = await page.$("button") — a one-time handle, can go stale.');
    console.log('Rule: use locators. Handles only for rare low-level needs.');
    expect(await page.getByRole('button', { name: 'Login' }).count()).toBe(1);
  });

  test('49.4 Wait for an element to appear', async ({ page }) => {
    await page.goto('/widgets/dynamic');
    await page.getByRole('button', { name: 'Start' }).click();
    await page.locator('#finish').waitFor({ state: 'visible' });
    console.log('waited until #finish appeared →', await page.locator('#finish').innerText());
  });
});
