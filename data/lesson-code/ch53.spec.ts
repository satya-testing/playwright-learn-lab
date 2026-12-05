import { test, expect, Page } from '@playwright/test';

// Chapter 53 · Page Object Model — Complete Implementation — complete code
// The POM classes are defined here so the file runs on its own.

class LoginPage {
  constructor(private page: Page) {}
  user = () => this.page.getByPlaceholder('Username');
  pass = () => this.page.getByPlaceholder('Password');
  submit = () => this.page.getByRole('button', { name: 'Login' });
  error = () => this.page.getByTestId('error');
  async goto() { await this.page.goto('/shop'); }
  async login(u: string, p: string) { await this.user().fill(u); await this.pass().fill(p); await this.submit().click(); }
}
class InventoryPage {
  constructor(private page: Page) {}
  title = () => this.page.getByTestId('title');
  badge = () => this.page.getByTestId('shopping-cart-badge');
  async add(slug: string) { await this.page.getByTestId(`add-to-cart-${slug}`).click(); }
}

test.describe('Ch 53 · Page Object Model', () => {
  test('53.1 Login through the page object', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login('standard_user', 'secret_sauce');
    await expect(new InventoryPage(page).title()).toHaveText('Products');
    console.log('spec stays readable; selectors live in LoginPage');
  });

  test('53.2 Negative login through the page object', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login('locked_out_user', 'secret_sauce');
    await expect(login.error()).toBeVisible();
    console.log('error →', await login.error().textContent());
  });

  test('53.3 Compose page objects for a flow', async ({ page }) => {
    const login = new LoginPage(page), inv = new InventoryPage(page);
    await login.goto();
    await login.login('standard_user', 'secret_sauce');
    await inv.add('bike-light');
    await inv.add('trail-backpack');
    await expect(inv.badge()).toHaveText('2');
    console.log('added 2 items via InventoryPage.add(); badge →', await inv.badge().textContent());
  });

  test('53.4 POM rules of thumb', () => {
    console.log('Return locators or page objects, not raw strings.');
    console.log('No assertions inside page objects — keep them in the spec.');
    console.log('One class per page/feature; reuse via composition.');
  });
});
