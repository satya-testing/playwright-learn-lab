import { test, expect } from '@playwright/test';

// Chapter 107 · Forms: Radios, Text Inputs, Dropdowns and Autocomplete
// Practice pages: /widgets/radios, text-inputs, custom-dropdown, autocomplete, dynamic-controls

test.describe('Ch 107 · Forms', () => {
  test('107.1 Radio buttons — check one, the others clear', async ({ page }) => {
    await page.goto('/widgets/radios');
    await page.getByLabel('Medium').check();
    await page.getByRole('radio', { name: '4 stars' }).check();
    await expect(page.getByTestId('radio-result')).toHaveText('Size: m · Delivery: standard · Rating: 4');
    // A disabled radio cannot be chosen — assert it instead of clicking it
    await expect(page.getByLabel('Drone (coming soon)')).toBeDisabled();
    await page.getByRole('radio', { name: /Express/ }).check();
    await expect(page.getByRole('radio', { name: /Express/ })).toBeChecked();
    await expect(page.getByRole('radio', { name: /Standard/ })).not.toBeChecked();
    console.log('107.1 Radio buttons — check one, the others clear — passed');
  });

  test('107.2 Text inputs — fill, type, read-only and disabled', async ({ page }) => {
    await page.goto('/widgets/text-inputs');
    await page.getByLabel('Email').fill('qa@example.com');
    await page.getByLabel('Quantity (1 to 10)').fill('7');
    await expect(page.getByLabel('Quantity (1 to 10)')).toHaveValue('7');
    await page.getByLabel('Password').fill('secret123');
    await page.getByRole('button', { name: 'Show' }).click();
    await expect(page.getByLabel('Password')).toHaveAttribute('type', 'text');
    await page.getByLabel('Bio').fill('Hello there');
    await expect(page.getByTestId('bio-count')).toHaveText('11 / 100');
    await expect(page.getByLabel('Read-only')).not.toBeEditable();
    await expect(page.getByLabel('Disabled')).toBeDisabled();
    console.log('107.2 Text inputs — fill, type, read-only and disabled — passed');
  });

  test('107.3 Native select — dependent dropdowns', async ({ page }) => {
    await page.goto('/widgets/custom-dropdown');
    // the state list stays disabled until a country is chosen
    await expect(page.getByTestId('state-sel')).toBeDisabled();
    await page.getByTestId('country-sel').selectOption('India');
    await expect(page.getByTestId('state-sel')).toBeEnabled();
    await page.getByTestId('state-sel').selectOption('Karnataka');
    await expect(page.getByTestId('state-sel')).toHaveValue('Karnataka');
    console.log('107.3 Native select — dependent dropdowns — passed');
  });

  test('107.4 Custom dropdown and menu — click, then pick an option', async ({ page }) => {
    await page.goto('/widgets/custom-dropdown');
    // Not a <select>: it is a button that opens a list, so click twice
    await page.getByRole('button', { name: /Select a framework/ }).click();
    await page.getByRole('option', { name: 'Playwright' }).click();
    await expect(page.getByTestId('fw-result')).toHaveText('Chosen: Playwright');
    await page.getByRole('button', { name: /Actions/ }).click();
    await page.getByRole('menuitem', { name: 'Rename' }).click();
    await expect(page.getByTestId('menu-result')).toHaveText('Action: Rename');
    console.log('107.4 Custom dropdown and menu — click, then pick an option — passed');
  });

  test('107.5 Autocomplete — type, wait for suggestions, choose', async ({ page }) => {
    await page.goto('/widgets/autocomplete');
    const box = page.getByRole('combobox', { name: 'Country' });
    await box.fill('ger');
    await expect(page.getByRole('option')).toHaveCount(1);
    await page.getByRole('option', { name: 'Germany' }).click();
    await expect(box).toHaveValue('Germany');
    await expect(page.getByTestId('ac-result')).toHaveText('Selected: Germany');
    // keyboard route
    await box.fill('in');
    await box.press('ArrowDown');
    await box.press('ArrowDown');
    await box.press('Enter');
    await expect(page.getByTestId('ac-result')).toContainText('Selected:');
    console.log('107.5 Autocomplete — type, wait for suggestions, choose — passed');
  });

  test('107.6 Dynamic controls — wait for elements to appear and enable', async ({ page }) => {
    await page.goto('/widgets/dynamic-controls');
    await page.getByTestId('dc-check').check();
    await page.getByRole('button', { name: 'Remove' }).click();
    await expect(page.getByTestId('message')).toHaveText("It's gone!");   // web-first assertion waits for the 1.5 s request
    await expect(page.getByTestId('dc-check')).toHaveCount(0);
    await page.getByRole('button', { name: 'Add' }).click();
    await expect(page.getByTestId('dc-check')).toBeVisible();
    await expect(page.getByTestId('dc-input')).toBeDisabled();
    await page.getByRole('button', { name: 'Enable' }).click();
    await expect(page.getByTestId('dc-input')).toBeEnabled();
    await page.getByTestId('dc-input').fill('hello');
    await expect(page.getByTestId('dc-input')).toHaveValue('hello');
    console.log('107.6 Dynamic controls — wait for elements to appear and enable — passed');
  });
});
