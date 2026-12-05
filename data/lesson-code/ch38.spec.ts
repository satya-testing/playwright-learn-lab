import { test, expect } from '@playwright/test';

// Chapter 38 · Codegen and Debugging Tools — complete code

test.describe('Ch 38 · Debugging', () => {
  test('38.1 Codegen-style test (what a recording looks like)', async ({ page }) => {
    await page.goto('https://practice.qa/todo');
    await page.getByPlaceholder('What needs to be done?').click();
    await page.getByPlaceholder('What needs to be done?').fill('Recorded step');
    await page.getByPlaceholder('What needs to be done?').press('Enter');
    await expect(page.getByTestId('todo-title')).toContainText('Recorded step');
    console.log('In this IDE: use ⌖ (element picker) to generate locators like codegen does');
  });

  test('38.2 page.pause and step-by-step debugging', async ({ page }) => {
    await page.goto('/shop');
    await page.pause();   // opens the Inspector in a real run; logged in the sandbox
    console.log('Turn on Settings → Playwright → "Show browser steps" to watch each action slowly');
  });

  test('38.3 Reading a failure', async ({ page }) => {
    await page.goto('/shop');
    const err = await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible({ timeout: 500 }).catch(e => e);
    console.log('assertion error, first lines:\n' + String(err.message).split('\n').slice(0, 4).join('\n'));
  });

  test('38.4 Debugging checklist', () => {
    ['Read the error: which locator, which state?', 'Check the locator in the locator tester', 'Is an await missing?', 'Is it waiting for the wrong thing (hard wait)?', 'Open Test steps to see where it stopped', 'Trace viewer in CI: npx playwright show-trace trace.zip']
      .forEach((s, i) => console.log(`${i + 1}. ${s}`));
  });
});
