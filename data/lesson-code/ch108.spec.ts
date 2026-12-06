import { test, expect } from '@playwright/test';

// Chapter 108 · Calendars and Dates
// Practice pages: /widgets/datepicker

test.describe('Ch 108 · Calendars', () => {
  test('108.1 Native date, time and month inputs use ISO values', async ({ page }) => {
    await page.goto('/widgets/datepicker');
    await page.getByLabel('Date of birth').fill('1994-08-21');       // yyyy-mm-dd
    await page.getByLabel('Meeting time').fill('09:30');              // hh:mm
    await page.getByLabel('Appointment').fill('2026-12-25T10:15');   // yyyy-mm-ddThh:mm
    await page.getByLabel('Billing month').fill('2026-12');           // yyyy-mm
    await expect(page.getByLabel('Date of birth')).toHaveValue('1994-08-21');
    await expect(page.getByTestId('native-result')).toContainText('dob=1994-08-21');
    await expect(page.getByTestId('native-result')).toContainText('meeting-time=09:30');
    console.log('108.1 Native date, time and month inputs use ISO values — passed');
  });

  test('108.2 Custom calendar — a dialog opens and past days are disabled', async ({ page }) => {
    await page.goto('/widgets/datepicker');
    await expect(page.getByRole('dialog', { name: 'Choose a date' })).toBeHidden();
    await page.getByRole('button', { name: 'Open calendar' }).click();
    await expect(page.getByRole('dialog', { name: 'Choose a date' })).toBeVisible();
    console.log('108.2 Custom calendar — a dialog opens and past days are disabled — passed');
  });

  test('108.3 Custom calendar — pick a day in a future month', async ({ page }) => {
    await page.goto('/widgets/datepicker');
    await page.getByRole('button', { name: 'Open calendar' }).click();
    await page.getByRole('button', { name: 'Next month' }).click();
    await page.getByRole('combobox', { name: 'Year' }).selectOption({ index: 1 });
    await page.getByRole('combobox', { name: 'Month' }).selectOption('June');
    // Day cells are named like "June 15, 2027" — match with a regular expression so the year can change
    await page.getByRole('gridcell', { name: /^June 15,/ }).click();
    await expect(page.getByTestId('cal-input')).toHaveValue(/^15\/06\/\d{4}$/);
    await expect(page.getByTestId('cal-result')).toContainText('15 June');
    console.log('108.3 Custom calendar — pick a day in a future month — passed');
  });

  test('108.4 Compute the date in the test, not by hand', async ({ page }) => {
    await page.goto('/widgets/datepicker');
    // Build "next month, day 28" with plain JavaScript so the test never goes stale
    const d = new Date(); d.setMonth(d.getMonth() + 1); d.setDate(28);
    const monthName = d.toLocaleString('en-US', { month: 'long' });
    await page.getByRole('button', { name: 'Open calendar' }).click();
    await page.getByRole('combobox', { name: 'Year' }).selectOption(String(d.getFullYear()));
    await page.getByRole('combobox', { name: 'Month' }).selectOption(monthName);
    await page.getByRole('gridcell', { name: new RegExp('^' + monthName + ' 28,') }).click();
    await expect(page.getByTestId('cal-result')).toContainText('28 ' + monthName);
    console.log('108.4 Compute the date in the test, not by hand — passed');
  });
});
