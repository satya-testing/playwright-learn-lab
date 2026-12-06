import { test, expect } from '@playwright/test';
import * as fs from 'fs';

// Chapter 113 · File Downloads
// Practice pages: /widgets/downloads

test.describe('Ch 113 · Downloads', () => {
  test('113.1 Catch a download and read its file name', async ({ page }) => {
    await page.goto('/widgets/downloads');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Download report.csv' }).click(),
    ]);
    expect(download.suggestedFilename()).toBe('report.csv');
    await expect(page.locator('#dl-status')).toHaveText('Last download: report.csv');
    console.log('113.1 Catch a download and read its file name — passed');
  });

  test('113.2 Save the file and check its content', async ({ page }) => {
    await page.goto('/widgets/downloads');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Download report.csv' }).click(),
    ]);
    await download.saveAs('downloads/report.csv');
    const text = fs.readFileSync('downloads/report.csv', 'utf8');
    expect(text).toContain('id,name,status');
    expect(text.trim().split('\n')).toHaveLength(4);     // header + 3 rows
    expect(text).toContain('2,Checkout,Failed');
    console.log('113.2 Save the file and check its content — passed');
  });

  test('113.3 A download link works the same way', async ({ page }) => {
    await page.goto('/widgets/downloads');
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('link', { name: /Download summary/ }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('summary.txt');
    const path = await download.path();                  // a temporary copy of the file
    expect(fs.readFileSync(path, 'utf8')).toContain('3 tests');
    expect(await download.failure()).toBeNull();         // null means the download succeeded
    console.log('113.3 A download link works the same way — passed');
  });

  test('113.4 Parse a downloaded JSON file', async ({ page }) => {
    await page.goto('/widgets/downloads');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.locator('#dl-json').click(),
    ]);
    await download.saveAs('downloads/' + download.suggestedFilename());
    const data = JSON.parse(fs.readFileSync('downloads/data.json', 'utf8'));
    expect(data.tests).toBe(3);
    expect(data.passed).toBe(2);
    console.log('113.4 Parse a downloaded JSON file — passed');
  });
});
