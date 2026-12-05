import { test, expect } from '@playwright/test';
import { Wrapper } from '../src/utils/wrapper';
import { LoginLocators as L } from '../src/locators/login.pagelocators';
import { InventoryLocators as I } from '../src/locators/inventory.pagelocators';

// Chapter 103 · wrapper.ts — One Place for Every Reusable Action

test.describe('Ch 103 · wrapper', () => {
  test('103.1 Every action goes through the wrapper', async ({ page }) => {
    const w = new Wrapper(page);
    await w.navigate('/shop');
    await w.fill(L.usernameInput, 'standard_user');
    await w.fill(L.passwordInput, 'secret_sauce');
    await w.click(L.loginButton);
    await w.verifyText(I.pageTitle, 'Products');
    console.log('tests call w.fill / w.click / w.verifyText — never page.* directly');
  });

  test('103.2 Read and verify helpers', async ({ page }) => {
    const w = new Wrapper(page);
    await w.navigate('/shop');
    await w.fill(L.usernameInput, 'standard_user');
    await w.fill(L.passwordInput, 'secret_sauce');
    await w.click(L.loginButton);
    console.log('getText(pageTitle) →', await w.getText(I.pageTitle));
    console.log('first product name →', await w.getText(I.productName));   // getText uses .first()
    await w.verifyUrl('inventory');
    expect((await w.getText(I.productName)).length).toBeGreaterThan(0);
  });

  test('103.3 Negative flow through the wrapper', async ({ page }) => {
    const w = new Wrapper(page);
    await w.navigate('/shop');
    await w.fill(L.usernameInput, 'locked_out_user');
    await w.fill(L.passwordInput, 'secret_sauce');
    await w.click(L.loginButton);
    await w.verifyVisible(L.errorMessage);
    console.log('locked out → error shown:', await w.getText(L.errorMessage));
  });

  test('103.4 Add logging/waits/retries once', () => {
    console.log('Because every action funnels through the wrapper, you can add a test.step log,');
    console.log('a retry, or a better error message in ONE method and every feature benefits.');
    expect(true).toBe(true);
  });
});
