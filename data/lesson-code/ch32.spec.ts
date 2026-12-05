import { test, expect } from '@playwright/test';

// Chapter 32 · Assertions — The Full Story of expect() — complete code

test.use({ testIdAttribute: 'data-test' });

expect.extend({
  async toBeValidPrice(received: string) {
    const pass = /^\$\d+\.\d{2}$/.test(received);
    return { pass, message: () => `expected "${received}" to look like $12.34` };
  },
});

test.beforeEach(async ({ page }) => {
  await page.goto('/shop');
  await page.getByTestId('username').fill('standard_user');
  await page.getByTestId('password').fill('secret_sauce');
  await page.getByTestId('login-button').click();
});

test.describe('Ch 32 · Assertions', () => {
  test('32.1 Locator and page assertions (auto-retrying)', async ({ page }) => {
    await expect(page).toHaveURL(/inventory/);
    await expect(page).toHaveTitle('Practice Shop');
    await expect(page.getByTestId('title')).toHaveText('Products');
    await expect(page.getByTestId('inventory-item')).toHaveCount(6);
    await expect(page.getByTestId('product-sort-container')).toHaveValue('az');
    await expect(page.getByTestId('shopping-cart-badge')).toBeHidden();
    console.log('URL, title, text, count, value and hidden — all ✓');
  });

  test('32.2 toHaveText details — arrays, regex, ignoreCase', async ({ page }) => {
    const names = page.getByTestId('inventory-item-name');
    await expect(names.first()).toHaveText(/baby/i);
    await expect(names.first()).toHaveText('BABY ONESIE', { ignoreCase: true });
    await expect(names).toContainText(['Baby', 'Bike', 'Trail']);
    console.log('first name matches /baby/i, list contains Baby → Bike → Trail in order ✓');
  });

  test('32.3 Negation, timeout and a custom message', async ({ page }) => {
    await expect(page.getByTestId('error')).not.toBeVisible();
    await expect(page.getByTestId('title'), 'the page title should say Products').toHaveText('Products', { timeout: 2000 });
    console.log('.not, a 2 s timeout and a custom message ✓');
  });

  test('32.4 Soft assertions keep the test running', async ({ page }) => {
    await expect.soft(page.getByTestId('inventory-item')).toHaveCount(6);
    await expect.soft(page.getByTestId('title')).toHaveText('Products');
    console.log('soft assertions record failures but do not stop the test — both passed here');
  });

  test('32.5 expect.poll and expect(fn).toPass', async ({ page, request }) => {
    await expect.poll(async () => (await request.get('https://api.practice.qa/users')).status()).toBe(200);
    let attempts = 0;
    await expect(async () => { attempts++; expect(attempts).toBeGreaterThan(2); }).toPass({ intervals: [50] });
    console.log('poll ✓ | toPass retried the block', attempts, 'times');
  });

  test('32.6 Generic assertions and a custom matcher', async ({ page }) => {
    const prices = await page.getByTestId('inventory-item-price').allTextContents();
    expect(prices).toHaveLength(6);
    expect(prices).toContain('$49.99');
    expect({ name: 'Bike Light', price: 9.99 }).toMatchObject({ name: expect.stringContaining('Bike') });
    await (expect(prices[0]) as any).toBeValidPrice();
    console.log('generic + custom matcher toBeValidPrice →', prices[0], '✓');
  });
});
