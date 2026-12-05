import { test, expect } from '@playwright/test';
import { Wrapper } from '../src/utils/wrapper';
import { LoginLocators as L } from '../src/locators/login.pagelocators';
import { InventoryLocators as I } from '../src/locators/inventory.pagelocators';

// Chapter 105 · Step Definitions with Playwright — World, Expressions and Hooks
// In a Cucumber project these live in src/steps/*.ts and use this.wrapper from the World.
// This runnable file shows the same glue code and proves it works.

// A tiny stand-in for the Cucumber World (hooks build this.wrapper in src/support/hooks.ts).
class World { page: any; wrapper!: Wrapper; }

test.describe('Ch 105 · Step definitions', () => {
  test('105.1 A step with a {string} parameter', async ({ page }) => {
    const world = new World(); world.page = page; world.wrapper = new Wrapper(page);
    // When('I log in as {string}', async function (user) { ... })  — {string} captures "standard_user"
    const loginAs = async function (this: World, user: string) {
      await this.wrapper.navigate('/shop');
      await this.wrapper.fill(L.usernameInput, user);
      await this.wrapper.fill(L.passwordInput, 'secret_sauce');
      await this.wrapper.click(L.loginButton);
    };
    await loginAs.call(world, 'standard_user');
    await world.wrapper.verifyText(I.pageTitle, 'Products');
    console.log('{string} → captured "standard_user" and passed it to the step');
  });

  test('105.2 The arrow-function trap', () => {
    console.log('Write steps as: async function () { ... }  — so `this` is the Cucumber World.');
    console.log('NOT as arrow functions: () => {} has no `this`, so this.page / this.wrapper are undefined.');
    expect(true).toBe(true);
  });

  test('105.3 A data table step', async ({ page }) => {
    const world = new World(); world.page = page; world.wrapper = new Wrapper(page);
    await world.wrapper.navigate('/shop');
    await world.wrapper.fill(L.usernameInput, 'standard_user'); await world.wrapper.fill(L.passwordInput, 'secret_sauce'); await world.wrapper.click(L.loginButton);
    // When('I add these items:', async function (table) { for (const row of table.hashes()) ... })
    const rows = [{ item: 'bike-light' }, { item: 'trail-backpack' }];
    for (const row of rows) await page.locator(I.addToCart(row.item)).click();
    await expect(page.locator(I.cartBadge)).toHaveText('2');
    console.log('a DataTable row list added', rows.length, 'items → badge 2');
  });

  test('105.4 Hooks: Before / After', () => {
    console.log('Before(async function(){ this.wrapper = new Wrapper(this.page); })  — runs before each scenario.');
    console.log('After(async function({ result }){ this.log(result.status); })       — runs after each scenario.');
    console.log('setDefaultTimeout(30_000) sets the per-step timeout.');
  });
});
