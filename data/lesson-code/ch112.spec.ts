import { test, expect } from '@playwright/test';

// Chapter 112 · New Tabs and Popups
// Practice pages: /widgets/popups

test.describe('Ch 112 · Popups', () => {
  test('112.1 Popup from a button — wait for the event while clicking', async ({ page }) => {
    await page.goto('/widgets/popups');
    // Start waiting BEFORE the click, otherwise the event can be missed
    const [popup] = await Promise.all([
      page.waitForEvent('popup'),
      page.getByRole('button', { name: 'Open help window' }).click(),
    ]);
    expect(popup.url()).toBe('https://practice.qa/help');
    await expect(popup.getByRole('heading', { name: 'Help Centre' })).toBeVisible();
    await popup.getByRole('button', { name: 'Got it' }).click();
    await expect(popup.locator('#help-out')).toHaveText('Thanks!');
    console.log('112.1 Popup from a button — wait for the event while clicking — passed');
  });

  test('112.2 Popup from a target=_blank link — keep the promise, then await it', async ({ page }) => {
    await page.goto('/widgets/popups');
    const popupPromise = page.waitForEvent('popup');
    await page.getByRole('link', { name: 'Terms and conditions' }).click();
    const popup = await popupPromise;
    await expect(popup.getByRole('heading')).toHaveText('Terms and conditions');
    await expect(popup).toHaveTitle('Terms and conditions');
    await expect(popup).toHaveURL(/terms/);
    console.log('112.2 Popup from a target=_blank link — keep the promise, then await it — passed');
  });

  test('112.3 Work in the popup, then check the original page', async ({ page }) => {
    await page.goto('/widgets/popups');
    const [popup] = await Promise.all([
      page.waitForEvent('popup'),
      page.getByRole('button', { name: 'Open confirm window' }).click(),
    ]);
    await popup.getByRole('button', { name: 'Confirm' }).click();
    // the popup talks back to the opener
    await expect(page.locator('#popup-result')).toHaveText('Popup answered: confirmed');
    console.log('112.3 Work in the popup, then check the original page — passed');
  });

  test('112.4 context.waitForEvent("page") and context.pages()', async ({ page }) => {
    await page.goto('/widgets/popups');
    const context = page.context();
    expect(context.pages()).toHaveLength(1);
    const [newPage] = await Promise.all([
      context.waitForEvent('page'),
      page.getByRole('button', { name: 'Open help window' }).click(),
    ]);
    expect(context.pages()).toHaveLength(2);
    await newPage.close();
    expect(newPage.isClosed()).toBe(true);
    await expect(page.getByRole('button', { name: 'Open help window' })).toBeVisible();
    console.log('112.4 context.waitForEvent("page") and context.pages() — passed');
  });

  test('112.5 No popup means a clear timeout error', async ({ page }) => {
    await page.goto('/widgets/popups');
    // Nothing opens a window here, so waiting must fail — negative cases prove the test can fail
    await expect(page.waitForEvent('popup', { timeout: 300 })).rejects.toThrow(/Timeout/);
    console.log('112.5 No popup means a clear timeout error — passed');
  });
});
