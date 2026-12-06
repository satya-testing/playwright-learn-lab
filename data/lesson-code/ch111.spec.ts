import { test, expect } from '@playwright/test';

// Chapter 111 · Shadow DOM — Testing Web Components
// Practice pages: /widgets/shadow-dom

test.describe('Ch 111 · Shadow DOM', () => {
  test('111.1 Locators see inside an open shadow root', async ({ page }) => {
    await page.goto('/widgets/shadow-dom');
    const card = page.locator('user-card').first();
    await expect(card.locator('h3')).toHaveText('Ada Lovelace');
    await card.getByRole('button', { name: 'Follow' }).click();
    await expect(card.getByRole('status')).toHaveText('Following');
    await expect(card.getByRole('button', { name: 'Unfollow' })).toBeVisible();
    console.log('111.1 Locators see inside an open shadow root — passed');
  });

  test('111.2 getByLabel, getByPlaceholder and getByText also pierce', async ({ page }) => {
    await page.goto('/widgets/shadow-dom');
    await page.getByPlaceholder('Add a note').first().fill('Hello');
    await expect(page.locator('user-card').first().locator('.msg')).toHaveText('Note: Hello');
    await expect(page.getByLabel('Note for Linus Torvalds')).toBeVisible();
    await expect(page.getByText('Kernel maintainer')).toBeVisible();
    console.log('111.2 getByLabel, getByPlaceholder and getByText also pierce — passed');
  });

  test('111.3 Scope to one component with a test id on the host element', async ({ page }) => {
    await page.goto('/widgets/shadow-dom');
    const linus = page.getByTestId('card-linus');            // the host element carries data-test
    await linus.locator('button.follow').click();
    // exact: true — otherwise "Not following" would match too, because getByText ignores case and matches substrings
    await expect(linus.getByText('Following', { exact: true })).toBeVisible();
    // the other card is untouched
    await expect(page.getByTestId('card-ada').getByText('Not following')).toBeVisible();
    console.log('111.3 Scope to one component with a test id on the host element — passed');
  });

  test('111.4 A CSS selector can cross the shadow boundary', async ({ page }) => {
    await page.goto('/widgets/shadow-dom');
    await expect(page.locator('user-card')).toHaveCount(2);
    await expect(page.locator('user-card h3')).toHaveCount(2);           // host → element inside the shadow root
    await expect(page.locator('user-card button.follow').nth(1)).toBeVisible();
    console.log('111.4 A CSS selector can cross the shadow boundary — passed');
  });

  test('111.5 Nested shadow roots need no extra steps', async ({ page }) => {
    await page.goto('/widgets/shadow-dom');
    await page.locator('outer-box inner-box #deep-btn').click();         // two shadow roots deep
    await expect(page.locator('.deep-out')).toHaveText('Deep click registered');
    await expect(page.getByText('Deeply nested text')).toBeVisible();
    console.log('111.5 Nested shadow roots need no extra steps — passed');
  });

  test('111.6 Light DOM still works next to shadow DOM', async ({ page }) => {
    await page.goto('/widgets/shadow-dom');
    await page.locator('#light-btn').click();
    await expect(page.locator('#light-out')).toHaveText('Light click registered');
    console.log('111.6 Light DOM still works next to shadow DOM — passed');
  });
});
