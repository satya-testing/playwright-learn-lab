import { test, expect } from '@playwright/test';

// Chapter 21 · Selenium vs Playwright — complete code

const mapping: [string, string][] = [
  ['driver.get(url)', "await page.goto(url)"],
  ['driver.findElement(By.id("x"))', "page.locator('#x')"],
  ['element.sendKeys("text")', "await locator.fill('text')"],
  ['element.click()', 'await locator.click()'],
  ['element.getText()', 'await locator.textContent()'],
  ['new WebDriverWait(...).until(visible)', 'await expect(locator).toBeVisible()  // auto-waits'],
  ['Assert.assertEquals(title, "x")', "await expect(page).toHaveTitle('x')"],
  ['@BeforeMethod / @AfterMethod', 'test.beforeEach / test.afterEach'],
];

test.describe('Ch 21 · Selenium vs Playwright', () => {
  test('21.1 Command mapping', () => {
    mapping.forEach(([sel, pw]) => console.log(sel.padEnd(40), '→', pw));
  });

  test('21.2 Waits — no explicit wait needed', async ({ page }) => {
    await page.goto('/widgets/dynamic');
    await page.getByRole('button', { name: 'Start' }).click();
    // Selenium needs WebDriverWait here. Playwright's assertion retries until the text appears (≈2 s).
    await expect(page.getByText('Hello World!')).toBeVisible();
    console.log('text appeared after loading — waited automatically ✓');
  });

  test('21.3 The same login test, Playwright style', async ({ page }) => {
    await page.goto('/shop');
    await page.locator('#user-name').fill('standard_user');
    await page.locator('#password').fill('secret_sauce');
    await page.locator('#login-button').click();
    await expect(page.locator('[data-test="title"]')).toHaveText('Products');
    console.log('same ids as a Selenium test — 6 lines, no waits, no driver setup');
  });

  test('21.4 Exceptions mapping', () => {
    [['NoSuchElementException', 'TimeoutError: waiting for locator'], ['StaleElementReferenceException', 'does not exist — locators re-query every time'], ['ElementClickInterceptedException', 'auto-wait retries until the element receives the click']]
      .forEach(([a, b]) => console.log(a.padEnd(36), '→', b));
  });
});
