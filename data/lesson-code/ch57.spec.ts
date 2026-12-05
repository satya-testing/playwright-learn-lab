import { test, expect } from '@playwright/test';

// Chapter 57 · Best Practices — Do's and Don'ts — complete code

test.describe('Ch 57 · Best practices', () => {
  test('57.1 Prefer role/label locators over brittle CSS', async ({ page }) => {
    await page.goto('/shop');
    const good = page.getByRole('button', { name: 'Login' });   // resilient
    const brittle = page.locator('div.login-box > form > button.btn.btn-primary');  // breaks on restyle
    await expect(good).toBeVisible();
    console.log('good locators describe intent; brittle ones describe markup:', await brittle.count(), 'match for the CSS one today');
  });

  test('57.2 Web-first assertions instead of manual waits', async ({ page }) => {
    await page.goto('/widgets/dynamic');
    await page.getByRole('button', { name: 'Start' }).click();
    // DON'T: await page.waitForTimeout(3000);
    await expect(page.getByText('Hello World!')).toBeVisible();   // DO: auto-retries
    console.log("don't sleep; assert on the thing you expect and let it retry");
  });

  test('57.3 Independent tests, no shared state', async ({ page }) => {
    console.log('Each test gets a fresh context — never rely on order.');
    console.log('Seed data per test (API or fixtures); clean up in teardown if needed.');
    await page.goto('/shop');
    expect(page.url()).toContain('/shop');
  });

  test('57.4 The do / don’t list', () => {
    const dos = ['role/testid locators', 'web-first assertions', 'API for setup', 'small independent tests'];
    const donts = ['hard waits', 'xpath by position', 'logging in via UI every test', 'asserting inside page objects'];
    console.log('DO:   ' + dos.join(', '));
    console.log("DON'T: " + donts.join(', '));
    expect(dos.length).toBe(donts.length);
  });
});
