import { test, expect } from '@playwright/test';

// Chapter 23 · The First Test and Running Tests — complete code

test.describe('Ch 23 · The First Test', () => {
  test('23.1 Understanding the generated example', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Practice/);
    await page.getByRole('link', { name: /Practice Shop/ }).click();
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
    console.log('goto → assert title → click link → assert button — the shape of every test');
  });

  test('23.2 Your first real test — shop login', async ({ page }) => {
    await page.goto('/shop');
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/inventory/);
    await expect(page.getByTestId('title')).toHaveText('Products');
    console.log('logged in — URL:', page.url());
  });

  test('23.3 Commands to run tests', () => {
    [['npx playwright test', 'all tests, headless'], ['npx playwright test tests/login.spec.ts', 'one file'], ['npx playwright test -g "login"', 'by title'], ['npx playwright test --headed', 'see the browser'], ['npx playwright test --ui', 'UI mode'], ['npx playwright show-report', 'open the HTML report']]
      .forEach(([c, d]) => console.log(c.padEnd(44), '—', d));
  });
});
