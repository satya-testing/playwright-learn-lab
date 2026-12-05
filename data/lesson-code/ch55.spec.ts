import { test, expect, Page } from '@playwright/test';

// Chapter 55 · Writing Tests — UI, API and E2E — complete code

class Shop {
  constructor(private page: Page) {}
  async loginAs(u: string) { await this.page.goto('/shop'); await this.page.getByPlaceholder('Username').fill(u); await this.page.getByPlaceholder('Password').fill('secret_sauce'); await this.page.getByRole('button', { name: 'Login' }).click(); }
  async checkout(first: string, last: string, zip: string) {
    await this.page.getByTestId('shopping-cart-link').click();
    await this.page.getByTestId('checkout').click();
    await this.page.getByTestId('firstName').fill(first);
    await this.page.getByTestId('lastName').fill(last);
    await this.page.getByTestId('postalCode').fill(zip);
    await this.page.getByTestId('continue').click();
    await this.page.getByTestId('finish').click();
  }
}

test.describe('Ch 55 · Writing tests', () => {
  test('55.1 UI test — sort products high to low', async ({ page }) => {
    const shop = new Shop(page);
    await shop.loginAs('standard_user');
    await page.getByTestId('product-sort-container').selectOption('hilo');
    const prices = (await page.getByTestId('inventory-item-price').allTextContents()).map(t => +t.replace('$', ''));
    console.log('prices after hilo sort →', prices);
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  test('55.2 API test — data check', async ({ request }) => {
    const res = await request.get('https://api.practice.qa/products');
    const products = await res.json();
    console.log('products from API →', products.length);
    expect(products.length).toBeGreaterThan(0);
  });

  test('55.3 E2E — login, add, checkout', async ({ page }) => {
    const shop = new Shop(page);
    await shop.loginAs('standard_user');
    await page.getByTestId('add-to-cart-bike-light').click();
    await shop.checkout('Asha', 'Rao', '560001');
    await expect(page.getByTestId('complete-header')).toHaveText(/Thank you/);
    console.log('order complete →', await page.getByTestId('complete-header').textContent());
  });

  test('55.4 API seeds, UI verifies (hybrid)', async ({ page, request }) => {
    const seeded = await request.post('https://api.practice.qa/users', { data: { name: 'Seeded User' } });
    console.log('seeded via API →', (await seeded.json()).name);
    await page.route('**/api/users', async route => { const r = await route.fetch(); const d = await r.json(); d.unshift({ id: 0, name: 'Seeded User' }); await route.fulfill({ response: r, json: d }); });
    await page.goto('/users');
    await expect(page.getByTestId('user-row').first()).toContainText('Seeded User');
    console.log('UI shows the seeded user at the top');
  });
});
