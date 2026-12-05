import { test, expect } from '@playwright/test';

// Chapter 19 · Software Testing and Automation Basics — complete code
// One file, three levels of the test pyramid, plus positive / negative / boundary cases.

const applyDiscount = (total: number, pct: number) => {
  if (pct < 0 || pct > 50) throw new Error('Discount must be 0–50%');
  return Math.round(total * (100 - pct)) / 100;
};

test.describe('Ch 19 · Testing and Automation Basics', () => {
  test('19.1 Unit level — a pure function (base of the pyramid)', () => {
    console.log('10% off $100 →', applyDiscount(100, 10));
    expect(applyDiscount(100, 10)).toBe(90);
  });

  test('19.2 Boundary values: 0, 50 valid — 51 invalid', () => {
    for (const pct of [0, 50]) console.log(`boundary ${pct}% →`, applyDiscount(80, pct));
    expect(() => applyDiscount(80, 51)).toThrow('0–50%');
    console.log('51% → rejected ✓');
  });

  test('19.3 API level — fast and stable (middle of the pyramid)', async ({ request }) => {
    const res = await request.get('https://api.practice.qa/products');
    console.log('GET /products →', res.status(), '| items:', (await res.json()).length);
    await expect(res).toBeOK();
  });

  test('19.4 UI level — positive login @smoke', { tag: '@smoke' }, async ({ page }) => {
    await page.goto('/shop');
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/inventory/);
    console.log('positive case: valid user logs in ✓');
  });

  test('19.5 UI level — negative login', { tag: '@negative' }, async ({ page }) => {
    await page.goto('/shop');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page.locator('[data-test="error"]')).toHaveText(/Username is required/);
    console.log('negative case: empty form shows "Username is required" ✓');
  });

  test('19.6 From test case to automation', () => {
    const testCase = { id: 'TC-01', title: 'Verify valid user can log in', steps: ['Open /shop', 'Enter credentials', 'Click Login'], expected: ['URL contains inventory', 'Title is Products'] };
    console.log(`${testCase.id} ${testCase.title}`);
    testCase.steps.forEach((s, i) => console.log(`  step ${i + 1}: ${s}`));
    testCase.expected.forEach((e, i) => console.log(`  expect ${i + 1}: ${e}`));
  });
});
