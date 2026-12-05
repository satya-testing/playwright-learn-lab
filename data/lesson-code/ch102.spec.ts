import { test, expect } from '@playwright/test';
import { LoginLocators as L } from '../src/locators/login.pagelocators';
import { InventoryLocators as I } from '../src/locators/inventory.pagelocators';

// Chapter 102 · pagelocators.ts — One Locator File per Feature

test.describe('Ch 102 · pagelocators', () => {
  test('102.1 Selectors live in one file, no actions', async ({ page }) => {
    console.log('LoginLocators →', L);
    await page.goto('/shop');
    await page.locator(L.usernameInput).fill('standard_user');
    await page.locator(L.passwordInput).fill('secret_sauce');
    await page.locator(L.loginButton).click();
    await expect(page.locator(I.pageTitle)).toHaveText('Products');
  });

  test('102.2 Dynamic locator as a function', async ({ page }) => {
    await page.goto('/shop');
    await page.locator(L.usernameInput).fill('standard_user');
    await page.locator(L.passwordInput).fill('secret_sauce');
    await page.locator(L.loginButton).click();
    // addToCart(slug) builds the selector — one function instead of six near-identical strings.
    console.log('I.addToCart("bike-light") →', I.addToCart('bike-light'));
    await page.locator(I.addToCart('bike-light')).click();
    await expect(page.locator(I.cartBadge)).toHaveText('1');
  });

  test('102.3 Why one file per feature', () => {
    console.log('When a selector changes, you fix it in one place.');
    console.log('Specs and steps read the names (L.loginButton), never raw CSS.');
    expect(Object.keys(L)).toContain('loginButton');
  });
});
