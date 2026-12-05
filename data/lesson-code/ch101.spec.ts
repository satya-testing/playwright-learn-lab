import { test, expect, Page } from '@playwright/test';
import { LoginLocators as L } from '../src/locators/login.pagelocators';
import { InventoryLocators as I } from '../src/locators/inventory.pagelocators';

// Chapter 101 · Two Ways to Organise a Framework — Page Objects vs pagelocators + wrapper

// Style A — Page Object Model: locators + actions together in a class.
class LoginPOM {
  constructor(private page: Page) {}
  async login(u: string, p: string) {
    await this.page.goto('/shop');
    await this.page.locator(L.usernameInput).fill(u);
    await this.page.locator(L.passwordInput).fill(p);
    await this.page.locator(L.loginButton).click();
  }
}

test.describe('Ch 101 · POM vs pagelocators + wrapper', () => {
  test('101.1 Style A — Page Object Model', async ({ page }) => {
    await new LoginPOM(page).login('standard_user', 'secret_sauce');
    await expect(page.locator(I.pageTitle)).toHaveText('Products');
    console.log('POM: one class owns both the selectors and the login() action');
  });

  test('101.2 Style B — pagelocators + wrapper', async ({ page }) => {
    // Selectors come from the locators file; actions come from the shared wrapper (see 103).
    await page.goto('/shop');
    await page.locator(L.usernameInput).fill('standard_user');
    await page.locator(L.passwordInput).fill('secret_sauce');
    await page.locator(L.loginButton).click();
    await expect(page.locator(I.pageTitle)).toHaveText('Products');
    console.log('wrapper style: selectors in *.pagelocators.ts, actions in one shared wrapper');
  });

  test('101.3 Same result, different organisation', () => {
    [['New feature', 'A new Page class', 'A new locators file; wrapper unchanged'], ['Reusable actions', 'Per class / BasePage', 'Once in the wrapper'], ['Best with', 'Plain Playwright specs', 'Cucumber / big teams']]
      .forEach(([a, b, c]) => console.log(a.padEnd(16), '| POM:', b.padEnd(22), '| wrapper:', c));
    expect(true).toBe(true);
  });
});
