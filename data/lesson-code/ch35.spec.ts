import { test, expect } from '@playwright/test';

// Chapter 35 · Special Elements — Dropdowns, Checkboxes, Alerts, Frames and Tabs — complete code

test.describe('Ch 35 · Special elements', () => {
  test('35.1 Native dropdown', async ({ page }) => {
    await page.goto('/widgets/dropdown');
    const dd = page.getByLabel('Choose an option');
    await dd.selectOption('2');                     // by value
    console.log('by value →', await dd.inputValue());
    await dd.selectOption({ label: 'Option 1' });   // by label
    console.log('by label →', await dd.inputValue());
    console.log('all options →', await dd.locator('option').allTextContents());
  });

  test('35.2 Multi-select', async ({ page }) => {
    await page.goto('/widgets/dropdown');
    await page.getByLabel('Favourite colours').selectOption(['green', 'yellow']);
    await expect(page.getByLabel('Favourite colours')).toHaveValues(['green', 'yellow']);
    console.log('selected green + yellow ✓');
  });

  test('35.3 Checkboxes, radios and a switch', async ({ page }) => {
    await page.goto('/widgets/checkboxes');
    await page.getByRole('checkbox', { name: 'checkbox 1' }).setChecked(true);
    await page.getByRole('switch', { name: 'Dark mode' }).click();
    console.log('checkbox 1:', await page.getByRole('checkbox', { name: 'checkbox 1' }).isChecked(), '| switch:', await page.getByRole('switch').getAttribute('aria-checked'));
  });

  test('35.4 Alerts, confirms and prompts', async ({ page }) => {
    await page.goto('/widgets/alerts');
    page.once('dialog', d => { console.log('confirm says:', d.message()); return d.dismiss(); });
    await page.getByRole('button', { name: 'Click for JS Confirm' }).click();
    await expect(page.locator('#result')).toHaveText('You clicked: Cancel');
    page.once('dialog', d => d.accept('Playwright'));
    await page.getByRole('button', { name: 'Click for JS Prompt' }).click();
    console.log('prompt result →', await page.locator('#result').textContent());
  });

  test('35.5 iFrames', async ({ page }) => {
    await page.goto('/widgets/frames');
    const frame = page.frameLocator('#frame1');
    await frame.getByLabel('Your message').fill('Hello from Playwright');
    await frame.getByRole('button', { name: 'Send' }).click();
    console.log('inside the iframe →', await frame.getByRole('status').textContent());
  });

  test('35.6 Tabs and windows (real Playwright)', () => {
    console.log("const pagePromise = context.waitForEvent('page');  await link.click();  const newTab = await pagePromise;");
    console.log('The sandbox has one page per test, so this pattern is shown, not run.');
  });
});
