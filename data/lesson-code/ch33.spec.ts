import { test, expect } from '@playwright/test';

// Chapter 33 · Auto-Waiting, Waits and Timeouts — complete code

test.describe('Ch 33 · Waits and timeouts', () => {
  test('33.1 Auto-waiting with a web-first assertion', async ({ page }) => {
    await page.goto('/widgets/dynamic');
    const t = Date.now();
    await page.getByRole('button', { name: 'Start' }).click();
    await expect(page.getByRole('heading', { name: 'Hello World!' })).toBeVisible();
    console.log(`text appeared after ≈ ${Date.now() - t} ms — no sleep in the test`);
  });

  test('33.2 Explicit wait: locator.waitFor', async ({ page }) => {
    await page.goto('/widgets/dynamic');
    await page.getByRole('button', { name: 'Start' }).click();
    await page.locator('#loading').waitFor({ state: 'hidden' });
    console.log('waited for the loader to disappear →', await page.locator('#finish').innerText());
  });

  test('33.3 Waiting for the network', async ({ page }) => {
    const [response] = await Promise.all([page.waitForResponse('**/api/users'), page.goto('/users')]);
    console.log('response arrived →', response.status());
    await expect(page.getByTestId('users-count')).toHaveText('10 users');
  });

  test('33.4 waitForEvent — a dialog', async ({ page }) => {
    await page.goto('/widgets/alerts');
    const dialogPromise = page.waitForEvent('dialog');
    const click = page.getByRole('button', { name: 'Click for JS Alert' }).click();
    const dialog = await dialogPromise;
    console.log('dialog type:', dialog.type(), '| message:', dialog.message());
    await dialog.accept(); await click;
  });

  test('33.5 Timeouts — the full picture', async ({ page }) => {
    await page.goto('/shop');
    const err = await page.getByRole('button', { name: 'Does not exist' }).click({ timeout: 800 }).catch(e => e);
    console.log('action timeout →', String(err.message).split('\n')[0]);
    console.log('test timeout:', test.info().timeout, 'ms | expect timeout: 5000 ms (config) | action timeout: per call');
  });

  test('33.6 Hard waits — why to avoid them', async ({ page }) => {
    await page.goto('/widgets/dynamic');
    await page.getByRole('button', { name: 'Start' }).click();
    await page.waitForTimeout(500);   // ⚠ just for the demo — watch the Terminal warning
    console.log('after a 500 ms sleep the text is visible?', await page.getByText('Hello World!').isVisible(), '← too early = flaky');
  });
});
