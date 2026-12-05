import { test, expect } from '@playwright/test';

// Chapter 36 · Upload, Download, Mouse, Keyboard, Tables and Dynamic Content — complete code

test.describe('Ch 36 · Rich interactions', () => {
  test('36.1 File upload — several files', async ({ page }) => {
    await page.goto('/widgets/upload');
    await page.getByLabel('Choose file(s)').setInputFiles(['data/users.csv', 'data/photo.png']);
    await page.getByRole('button', { name: 'Upload' }).click();
    console.log('uploaded →', await page.locator('#uploaded-files').textContent());
  });

  test('36.2 Hover and tooltips', async ({ page }) => {
    await page.goto('/widgets/hover');
    await page.getByTestId('user-3').hover();
    console.log('caption →', await page.getByText('name: user3').textContent());
  });

  test('36.3 Drag and drop', async ({ page }) => {
    await page.goto('/widgets/drag-drop');
    await page.locator('#column-a').dragTo(page.locator('#column-b'));
    console.log('order now →', await page.locator('.column header').allTextContents());
  });

  test('36.4 Web tables — read, find, sort', async ({ page }) => {
    await page.goto('/widgets/tables');
    const rows = page.locator('#table1 tbody tr');
    console.log('rows:', await rows.count());
    const jdoe = rows.filter({ hasText: 'jdoe@example.test' });
    console.log('Due for jdoe →', await jdoe.locator('td').nth(3).textContent());
    await page.getByRole('columnheader', { name: 'Due' }).click();
    const dues = await page.locator('#table1 tbody tr td:nth-child(4)').allTextContents();
    console.log('sorted by Due →', dues);
    expect(dues.map(d => Number(d.slice(1)))).toEqual([...dues].map(d => Number(d.slice(1))).sort((a, b) => a - b));
  });

  test('36.5 Dynamic controls — add and remove', async ({ page }) => {
    await page.goto('/widgets/add-remove');
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Add Element' }).click();
    await page.getByRole('button', { name: 'Delete' }).last().click();
    await expect(page.getByRole('button', { name: 'Delete' })).toHaveCount(2);
    console.log('added 3, removed 1 → 2 Delete buttons left');
  });

  test('36.6 Keyboard events', async ({ page }) => {
    await page.goto('/widgets/form');
    await page.getByLabel('Full name').fill('Asha');
    await page.keyboard.press('Tab');
    await page.keyboard.type('asha@qa.test');
    console.log('Tab moved focus, then typed →', await page.getByLabel('Email').inputValue());
  });
});
