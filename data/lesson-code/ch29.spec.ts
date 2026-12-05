import { test, expect } from '@playwright/test';

// Chapter 29 · Locators — Finding Elements — complete code

test.use({ testIdAttribute: 'data-test' });

test.beforeEach(async ({ page }) => {
  await page.goto('/shop');
  await page.getByTestId('username').fill('standard_user');
  await page.getByTestId('password').fill('secret_sauce');
  await page.getByTestId('login-button').click();
});

test.describe('Ch 29 · Locators', () => {
  test('29.1 getByRole — the first choice', async ({ page }) => {
    const btn = page.getByRole('button', { name: 'Open Menu' });
    await expect(btn).toBeVisible();
    console.log("getByRole('button', { name: 'Open Menu' }) →", await btn.count(), 'match');
    console.log("getByRole('button', { name: 'Add to cart' }) →", await page.getByRole('button', { name: 'Add to cart' }).count(), 'matches');
  });

  test('29.2 getByText, getByLabel, getByPlaceholder, getByAltText', async ({ page }) => {
    console.log("getByText('Products') →", await page.getByText('Products', { exact: true }).count());
    console.log("getByLabel('Sort products') →", await page.getByLabel('Sort products').inputValue());
    console.log("getByAltText('Bike Light') →", await page.getByAltText('Bike Light').count());
  });

  test('29.3 getByTestId, CSS and XPath', async ({ page }) => {
    console.log('getByTestId →', await page.getByTestId('inventory-item').count(), 'items');
    console.log('CSS .inventory_item_name →', await page.locator('.inventory_item_name').first().textContent());
    console.log("XPath //div[@data-test='inventory-item-price'] →", await page.locator("//div[@data-test='inventory-item-price']").count());
  });

  test('29.4 Chaining and filtering', async ({ page }) => {
    const jacket = page.getByTestId('inventory-item').filter({ hasText: 'Fleece Jacket' });
    console.log('filtered card price →', await jacket.getByTestId('inventory-item-price').textContent());
    const notBackpack = page.getByTestId('inventory-item').filter({ hasNotText: 'Backpack' });
    console.log('cards without "Backpack" →', await notBackpack.count());
    const hasRemove = page.getByTestId('inventory-item').filter({ has: page.getByRole('button', { name: 'Remove' }) });
    console.log('cards with a Remove button →', await hasRemove.count());
  });

  test('29.5 nth, first, last, and() / or()', async ({ page }) => {
    const names = page.getByTestId('inventory-item-name');
    console.log('first:', await names.first().textContent(), '| nth(2):', await names.nth(2).textContent(), '| last:', await names.last().textContent());
    const either = page.getByRole('button', { name: 'Checkout' }).or(page.getByRole('button', { name: 'Open Menu' }));
    console.log('or() found →', await either.count());
  });

  test('29.6 Multiple elements — count, all, allTextContents', async ({ page }) => {
    const prices = await page.getByTestId('inventory-item-price').allTextContents();
    console.log('allTextContents →', prices);
    for (const card of (await page.getByTestId('inventory-item').all()).slice(0, 2)) console.log('all() →', await card.getByTestId('inventory-item-name').textContent());
  });

  test('29.7 Strict mode violation', async ({ page }) => {
    const err = await page.getByRole('button', { name: 'Add to cart' }).click({ timeout: 1000 }).catch(e => e);
    console.log('clicking an ambiguous locator →', String(err.message).split('\n')[0]);
    expect(String(err.message)).toContain('strict mode violation');
  });
});
