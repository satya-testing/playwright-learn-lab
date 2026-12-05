import { test, expect } from '@playwright/test';

// Chapter 66 · Scenario-based Questions — complete code (each scenario solved and run)

test.describe('Ch 66 · Scenario-based questions', () => {
  test('66.1 "A button appears only after loading. How do you click it reliably?"', async ({ page }) => {
    console.log('A: Just act on it — the locator auto-waits for it to be actionable. No sleep.');
    await page.goto('/widgets/dynamic');
    await page.getByRole('button', { name: 'Start' }).click();
    await expect(page.getByText('Hello World!')).toBeVisible();
    console.log('solved with one assertion that waited');
  });

  test('66.2 "Verify the cart total equals the sum of item prices."', async ({ page }) => {
    await page.goto('/shop');
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();
    for (const s of ['bike-light', 'trail-backpack']) await page.getByTestId(`add-to-cart-${s}`).click();
    await page.getByTestId('shopping-cart-link').click();
    await page.getByTestId('checkout').click();
    await page.getByTestId('firstName').fill('A'); await page.getByTestId('lastName').fill('B'); await page.getByTestId('postalCode').fill('1');
    await page.getByTestId('continue').click();
    const items = (await page.getByTestId('inventory-item-price').allTextContents()).map(t => +t.replace('$', ''));
    const shown = +(await page.getByTestId('subtotal-label').textContent())!.replace(/[^0-9.]/g, '');
    console.log('items', items, '→ sum', items.reduce((a, b) => a + b, 0), '| shown', shown);
    expect(shown).toBeCloseTo(items.reduce((a, b) => a + b, 0), 2);
  });

  test('66.3 "Handle a confirm dialog and assert the result."', async ({ page }) => {
    await page.goto('/widgets/alerts');
    page.once('dialog', d => d.accept());
    await page.getByRole('button', { name: 'Click for JS Confirm' }).click();
    console.log('result after accept →', await page.locator('#result').textContent());
    await expect(page.locator('#result')).toContainText('Ok');
  });

  test('66.4 "Test a page that loads data from an API you don’t control."', async ({ page }) => {
    console.log('A: Mock it with page.route so the test is deterministic.');
    await page.route('**/api/users', r => r.fulfill({ json: [{ id: 1, name: 'Deterministic' }] }));
    await page.goto('/users');
    await expect(page.getByTestId('user-row')).toHaveText(/Deterministic/);
  });

  test('66.5 "Only the first matching row should be clicked."', async ({ page }) => {
    await page.goto('/widgets/tables');
    const firstRow = page.locator('#table1 tbody tr').first();
    console.log('first row text →', (await firstRow.innerText()).replace(/\s+/g, ' '));
    await expect(firstRow).toBeVisible();
  });
});
