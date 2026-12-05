import { test, expect } from '@playwright/test';

// Chapter 69 · Cheat Sheets — complete code (printable quick reference)

test.describe('Ch 69 · Cheat sheets', () => {
  test('69.1 Locators', () => {
    ["page.getByRole('button', { name: 'Save' })", "page.getByLabel('Email')", "page.getByPlaceholder('Search')", "page.getByText('Welcome', { exact: true })", "page.getByTestId('submit')", "page.locator('css=.item').filter({ hasText: 'X' })", 'loc.first() / .nth(1) / .last()']
      .forEach(l => console.log(l));
  });

  test('69.2 Actions', () => {
    ['click() / dblclick() / hover()', "fill('text') / pressSequentially('t')", 'check() / uncheck() / setChecked(true)', "selectOption('value' | { label }) ", "press('Enter') / keyboard.type('hi')", 'setInputFiles(path) / dragTo(target)']
      .forEach(l => console.log(l));
  });

  test('69.3 Assertions', () => {
    ['await expect(loc).toBeVisible()', 'await expect(loc).toHaveText(/re/)', 'await expect(loc).toHaveCount(3)', 'await expect(page).toHaveURL(/path/)', 'await expect(page).toHaveTitle("T")', 'expect.soft(...) / expect.poll(fn) / expect(fn).toPass()']
      .forEach(l => console.log(l));
  });

  test('69.4 Runner commands', () => {
    ['npx playwright test', 'npx playwright test -g "name"', 'npx playwright test --headed --ui', 'npx playwright test --project=chromium', 'npx playwright show-report', 'npx playwright codegen <url>']
      .forEach(l => console.log('$ ' + l));
    expect(true).toBe(true);
  });
});
