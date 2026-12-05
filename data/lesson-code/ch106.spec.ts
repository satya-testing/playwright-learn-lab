import { test, expect } from '@playwright/test';
import { Wrapper } from '../src/utils/wrapper';
import { LoginLocators as L } from '../src/locators/login.pagelocators';
import { InventoryLocators as I } from '../src/locators/inventory.pagelocators';

// Chapter 106 · Running, Tagging and Debugging Cucumber Tests

test.describe('Ch 106 · Running, tagging, debugging Cucumber', () => {
  test('106.1 Commands', () => {
    [['npx cucumber-js', 'run all features'], ['npx cucumber-js features/login.feature', 'one feature'], ['npx cucumber-js --tags "@smoke"', 'only @smoke scenarios'], ['npx cucumber-js --tags "not @wip"', 'skip work-in-progress'], ['npx cucumber-js --dry-run', 'check every step is defined']]
      .forEach(([c, d]) => console.log(c.padEnd(44), '#', d));
  });

  test('106.2 Tagging — run a subset', () => {
    console.log('@smoke / @regression above a Scenario, then filter with --tags.');
    console.log('Combine: --tags "@regression and not @slow"');
    expect(true).toBe(true);
  });

  test('106.3 A tagged scenario, executed', async ({ page }) => {
    // @smoke  Scenario: Standard user logs in
    const w = new Wrapper(page);
    await w.navigate('/shop');
    await w.fill(L.usernameInput, 'standard_user'); await w.fill(L.passwordInput, 'secret_sauce'); await w.click(L.loginButton);
    await w.verifyText(I.pageTitle, 'Products');
    console.log('ran the @smoke login scenario → passed');
  });

  test('106.4 Debugging undefined/failed steps', () => {
    console.log('Undefined step → Cucumber prints a snippet to paste into your steps file.');
    console.log('Use --dry-run before a big run to catch undefined steps early.');
    console.log('Add a formatter: npx cucumber-js --format html:report.html for a readable report.');
  });

  test('106.5 Reporting', () => {
    console.log('Formatters: progress (CI), html (report.html), json (dashboards).');
    console.log('cucumber.js config: { default: { format: ["progress", "html:report.html"] } }');
  });
});
