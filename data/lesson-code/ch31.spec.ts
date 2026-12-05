import { test, expect } from '@playwright/test';

// Chapter 31 · Getting Information from Elements — complete code

test.use({ testIdAttribute: 'data-test' });

test.describe('Ch 31 · Getting information', () => {
  test('31.1 Methods that return values', async ({ page }) => {
    await page.goto('/shop');
    await page.getByTestId('username').fill('standard_user');
    console.log('inputValue →', await page.getByTestId('username').inputValue());
    console.log('getAttribute(placeholder) →', await page.getByTestId('username').getAttribute('placeholder'));
    console.log('textContent of the logo →', await page.locator('.shop-logo').textContent());
    console.log('innerText of the credentials →', (await page.getByTestId('login-credentials').innerText()).split('\n'));
  });

  test('31.2 State checks (booleans — no waiting!)', async ({ page }) => {
    await page.goto('/widgets/checkboxes');
    const cb2 = page.getByRole('checkbox', { name: 'checkbox 2' });
    console.log('isVisible:', await cb2.isVisible(), '| isChecked:', await cb2.isChecked(), '| isEnabled:', await cb2.isEnabled());
  });

  test('31.3 Verifying the cart total on the overview page', async ({ page }) => {
    await page.goto('/shop');
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('password').fill('secret_sauce');
    await page.getByTestId('login-button').click();
    for (const slug of ['trail-backpack', 'bike-light']) await page.getByTestId(`add-to-cart-${slug}`).click();
    await page.getByTestId('shopping-cart-link').click();
    await page.getByTestId('checkout').click();
    await page.getByTestId('firstName').fill('A'); await page.getByTestId('lastName').fill('B'); await page.getByTestId('postalCode').fill('1');
    await page.getByTestId('continue').click();
    const prices = (await page.getByTestId('inventory-item-price').allTextContents()).map(t => Number(t.replace('$', '')));
    const sum = prices.reduce((a, b) => a + b, 0);
    const shown = Number((await page.getByTestId('subtotal-label').textContent())!.replace('Item total: $', ''));
    console.log('item prices:', prices, '| calculated:', sum.toFixed(2), '| shown:', shown);
    expect(shown).toBeCloseTo(sum, 2);
  });

  test('31.4 locator.evaluate — JavaScript on an element', async ({ page }) => {
    await page.goto('/shop');
    const info = await page.getByRole('button', { name: 'Login' }).evaluate(el => ({ tag: el.tagName, type: (el as HTMLInputElement).type, color: getComputedStyle(el).backgroundColor }));
    console.log('evaluate →', info);
  });
});
