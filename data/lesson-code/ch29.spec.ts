import { test, expect } from '@playwright/test';

// Chapter 29 · Playwright Locators — Finding Elements Reliably — complete code
// Runs against the shop app and the Locator lab practice page (/widgets/locator-lab).

test.use({ testIdAttribute: 'data-test' });

test.describe('Ch 29 · Locators', () => {
  test.describe('Shop page', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/shop');
      await page.getByTestId('username').fill('standard_user');
      await page.getByTestId('password').fill('secret_sauce');
      await page.getByTestId('login-button').click();
    });

    test('29.1 getByRole — the first choice', async ({ page }) => {
      const btn = page.getByRole('button', { name: 'Open Menu' });
      await expect(btn).toBeVisible();
      console.log("getByRole('button', { name: 'Open Menu' }) →", await btn.count(), 'match');
      console.log("getByRole('button', { name: 'Add to cart' }) →", await page.getByRole('button', { name: 'Add to cart' }).count(), 'matches');
    });

    test('29.2 Strict mode: several matches stop an action', async ({ page }) => {
      const many = page.getByRole('button', { name: 'Add to cart' });
      expect(await many.count()).toBeGreaterThan(1);
      await expect(many.click({ timeout: 1000 })).rejects.toThrow(/strict mode violation/);
      await many.first().click();                 // position was NOT the requirement here: fine for a demo
      console.log('strict mode refused the ambiguous click, first() allowed it');
    });

    test('29.3 getByText, getByLabel, getByAltText, getByTestId', async ({ page }) => {
      console.log("getByText('Products') →", await page.getByText('Products', { exact: true }).count());
      console.log("getByLabel('Sort products') →", await page.getByLabel('Sort products').inputValue());
      console.log("getByAltText('Bike Light') →", await page.getByAltText('Bike Light').count());
      console.log('getByTestId →', await page.getByTestId('inventory-item').count(), 'items');
    });

    test('29.4 CSS and XPath are the last resort', async ({ page }) => {
      console.log('CSS .inventory_item_name →', await page.locator('.inventory_item_name').first().textContent());
      console.log('XPath →', await page.locator('xpath=//button[normalize-space()="Open Menu"]').count());
    });

    test('29.5 Scope first: filter an item card, then act inside it', async ({ page }) => {
      const card = page.getByTestId('inventory-item').filter({ hasText: 'Bike Light' });
      await expect(card).toHaveCount(1);
      await card.getByRole('button', { name: 'Add to cart' }).click();
      await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
    });

    test('29.6 Counting: wait with an assertion, then read', async ({ page }) => {
      await expect(page.getByTestId('inventory-item')).toHaveCount(6);
      const names = await page.locator('.inventory_item_name').allInnerTexts();
      expect(names.length).toBe(6);
      console.log(names.join(' | '));
    });
  });

  test.describe('Locator lab', () => {
    test.beforeEach(async ({ page }) => { await page.goto('/widgets/locator-lab'); });

    test('29.7 Drills 1–3: link, cart button, cart count', async ({ page }) => {
      await expect(page.getByRole('link', { name: 'Products' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Open cart' })).toBeVisible();
      await expect(page.getByTestId('cart-count')).toHaveText('2');
    });

    test('29.8 Drills 4–8: form controls and the heading', async ({ page }) => {
      await page.getByLabel('Email').fill('govind@example.com');
      await page.getByRole('radio', { name: 'Express' }).check();
      await expect(page.getByRole('radio', { name: 'Express' })).toBeChecked();
      await page.getByRole('checkbox', { name: 'I agree to terms' }).check();
      await expect(page.getByRole('heading', { name: 'Checkout', level: 1 })).toBeVisible();
      await page.getByRole('button', { name: 'Place order' }).click();
      await expect(page.getByText('Order placed')).toBeVisible();
    });

    test('29.9 Validation: a bad email shows an error (negative first)', async ({ page }) => {
      await page.getByLabel('Email').fill('not-an-email');
      await page.getByRole('button', { name: 'Place order' }).click();
      await expect(page.getByLabel('Email')).toHaveAttribute('aria-invalid', 'true');
      await expect(page.getByText('Enter valid email')).toBeVisible();
    });

    test('29.10 The terms checkbox is required', async ({ page }) => {
      await page.getByLabel('Email').fill('a@b.co');
      await page.getByRole('button', { name: 'Place order' }).click();
      await expect(page.getByText('Please accept the terms')).toBeVisible();
    });

    test('29.11 Placeholder and alt text', async ({ page }) => {
      await page.getByPlaceholder('Search products').fill('headphones');
      await expect(page.getByPlaceholder('Search products')).toHaveValue('headphones');
      await expect(page.getByAltText('Company logo')).toBeVisible();
    });

    test('29.12 Drills 9–11: table row, delete button, price cell', async ({ page }) => {
      const usb = page.getByRole('row', { name: /USB-C Cable/ });
      await expect(usb.getByRole('cell').nth(1)).toHaveText('$9');
      await expect(page.getByRole('row', { name: /Headphones X1/ }).getByRole('cell').nth(1)).toHaveText('$99');
      await usb.getByRole('button', { name: 'Delete' }).click();
      await expect(page.getByRole('row', { name: /USB-C Cable/ })).toHaveCount(0);
      await expect(page.getByRole('row', { name: /Headphones X1/ })).toHaveCount(1);
    });

    test('29.13 and / or / filter', async ({ page }) => {
      const del = page.getByRole('button', { name: 'Delete' });
      await expect(del).toHaveCount(2);
      await expect(del.filter({ visible: true })).toHaveCount(2);
      const either = page.getByText('Order placed').or(page.getByText('Enter valid email'));
      await page.getByRole('button', { name: 'Place order' }).click();
      await expect(either).toBeVisible();
      const both = page.getByRole('button').and(page.getByTitle('Cart'));
      await expect(both).toHaveCount(1);
    });

    test('29.14 Regex names', async ({ page }) => {
      await expect(page.getByRole('button', { name: /^Place order$/ })).toBeVisible();
      await expect(page.getByRole('link', { name: /home|products/i })).toHaveCount(2);
    });

    test('29.15 ARIA snapshot of a form', async ({ page }) => {
      const snap = await page.locator('form').ariaSnapshot();
      console.log(snap);
      expect(snap).toContain('button');
      expect(snap).toContain('Place order');
    });
  });
});
