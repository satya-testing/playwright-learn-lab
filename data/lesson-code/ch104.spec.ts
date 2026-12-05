import { test, expect } from '@playwright/test';
import { Wrapper } from '../src/utils/wrapper';
import { LoginLocators as L } from '../src/locators/login.pagelocators';
import { InventoryLocators as I } from '../src/locators/inventory.pagelocators';

// Chapter 104 · Cucumber Basics — Features, Scenarios and Gherkin
// The .feature file below is what you write in a Cucumber project.
// Here each Given/When/Then is run as a test.step so you can see the flow in the console.
// (Run real .feature files in this lab with ▶ Run on a feature, or: npx cucumber-js)

const feature = `Feature: Shop login
  As a shopper I want to log in so that I can buy items

  Scenario: Standard user logs in
    Given I open the shop login page
    When I log in as "standard_user"
    Then I should see the products page`;

test.describe('Ch 104 · Cucumber basics', () => {
  test('104.1 Anatomy of a feature file', () => {
    console.log(feature);
    console.log('Feature → Scenario → Given/When/Then steps, in plain language.');
    expect(feature).toContain('Scenario:');
  });

  test('104.2 The scenario, executed step by step', async ({ page }) => {
    const w = new Wrapper(page);
    await test.step('Given I open the shop login page', async () => { await w.navigate('/shop'); });
    await test.step('When I log in as "standard_user"', async () => {
      await w.fill(L.usernameInput, 'standard_user');
      await w.fill(L.passwordInput, 'secret_sauce');
      await w.click(L.loginButton);
    });
    await test.step('Then I should see the products page', async () => { await w.verifyText(I.pageTitle, 'Products'); });
    console.log('each Gherkin line maps to one step definition (see chapter 105)');
  });

  test('104.3 Scenario Outline with Examples', async ({ page }) => {
    const examples = [{ order: 'lohi', price: '$7.99' }, { order: 'hilo', price: '$49.99' }];
    const w = new Wrapper(page);
    await w.navigate('/shop');
    await w.fill(L.usernameInput, 'standard_user'); await w.fill(L.passwordInput, 'secret_sauce'); await w.click(L.loginButton);
    for (const ex of examples) {
      await page.locator(I.sortDropdown).selectOption(ex.order);
      const first = await page.locator(I.productPrice).first().textContent();
      console.log(`sort ${ex.order} → first price ${first} (expected ${ex.price})`);
      expect(first).toBe(ex.price);
    }
    console.log('An Outline runs the same steps once per Examples row.');
  });
});
