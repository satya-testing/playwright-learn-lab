import { test, expect } from '@playwright/test';

// Chapter 30 · Actions — Interacting with Elements — complete code

test.describe('Ch 30 · Actions', () => {
  test('30.1 click and its options', async ({ page }) => {
    await page.goto('/widgets/add-remove');
    const add = page.getByRole('button', { name: 'Add Element' });
    await add.click(); await add.click({ clickCount: 1 }); await add.click({ force: true });
    console.log('added buttons →', await page.getByRole('button', { name: 'Delete' }).count());
    await page.getByRole('button', { name: 'Delete' }).first().click();
    await expect(page.getByRole('button', { name: 'Delete' })).toHaveCount(2);
  });

  test('30.2 fill vs pressSequentially', async ({ page }) => {
    await page.goto('/widgets/form');
    await page.getByLabel('Full name').fill('Asha Rao');                 // sets the value at once
    await page.getByLabel('Email').pressSequentially('asha@qa.test');    // types key by key
    console.log('fill →', await page.getByLabel('Full name').inputValue(), '| pressSequentially →', await page.getByLabel('Email').inputValue());
  });

  test('30.3 Checkbox, radio and dropdown', async ({ page }) => {
    await page.goto('/widgets/form');
    await page.getByLabel('I accept the terms').check();
    await page.getByLabel('Senior').check();
    await page.getByLabel('Country').selectOption({ label: 'India' });
    console.log('terms:', await page.getByLabel('I accept the terms').isChecked(), '| senior:', await page.getByLabel('Senior').isChecked(), '| country:', await page.getByLabel('Country').inputValue());
  });

  test('30.4 Hover', async ({ page }) => {
    await page.goto('/widgets/hover');
    await page.getByTestId('user-2').hover();
    await expect(page.getByText('name: user2')).toBeVisible();
    console.log('hovering user-2 revealed →', await page.getByText('name: user2').textContent());
  });

  test('30.5 Drag and drop', async ({ page }) => {
    await page.goto('/widgets/drag-drop');
    console.log('before:', await page.locator('.column header').allTextContents());
    await page.locator('#column-a').dragTo(page.locator('#column-b'));
    console.log('after :', await page.locator('.column header').allTextContents());
    await expect(page.locator('#column-a header')).toHaveText('B');
  });

  test('30.6 Upload a file', async ({ page }) => {
    await page.goto('/widgets/upload');
    await page.getByLabel('Choose file(s)').setInputFiles({ name: 'report.csv', mimeType: 'text/csv', buffer: Buffer.from('id,name\n1,Asha') });
    await page.getByRole('button', { name: 'Upload' }).click();
    await expect(page.getByRole('heading', { name: 'File Uploaded!' })).toBeVisible();
    console.log('uploaded →', await page.locator('#uploaded-files').textContent());
  });

  test('30.7 Keyboard', async ({ page }) => {
    await page.goto('/todo');
    const input = page.getByPlaceholder('What needs to be done?');
    await input.fill('Learn keyboard actions');
    await input.press('Enter');
    console.log('press Enter added →', await page.getByTestId('todo-title').allTextContents());
  });
});
