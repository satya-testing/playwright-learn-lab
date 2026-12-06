import { test, expect } from '@playwright/test';
import { DataTable } from '@cucumber/cucumber';

// Chapter 116 · Background, Data Tables and Doc Strings

test.describe('Ch 116 · Data tables', () => {
  test('116.1 One column → a list', async () => {
    const t = new DataTable([['TITLE'], ['CALENDAR'], ['START']]);
    expect(t.raw().flat()).toEqual(['TITLE', 'CALENDAR', 'START']);
    console.log('116.1 One column → a list — passed');
  });

  test('116.2 Two columns, no header → rowsHash()', async () => {
    const t = new DataTable([['UserName', 'storemanager21'], ['PassWord', 'useruser35']]);
    expect(t.rowsHash()).toEqual({ UserName: 'storemanager21', PassWord: 'useruser35' });
    console.log('116.2 Two columns, no header → rowsHash() — passed');
  });

  test('116.3 Header row → hashes() (a list of objects)', async () => {
    const t = new DataTable([['plate', 'make'], ['AB12', 'BMW'], ['CD34', 'Honda']]);
    expect(t.hashes()).toEqual([{ plate: 'AB12', make: 'BMW' }, { plate: 'CD34', make: 'Honda' }]);
    expect(t.rows()).toEqual([['AB12', 'BMW'], ['CD34', 'Honda']]);
    console.log('116.3 Header row → hashes() (a list of objects) — passed');
  });

  test('116.4 transpose() flips rows and columns', async () => {
    const t = new DataTable([['a', 'b'], ['1', '2']]);
    expect(t.transpose().raw()).toEqual([['a', '1'], ['b', '2']]);
    console.log('116.4 transpose() flips rows and columns — passed');
  });

  test('116.5 Fill a real form from a table', async ({ page }) => {
    await page.goto('/widgets/text-inputs');
    const table = new DataTable([['Email', 'qa@example.com'], ['Quantity (1 to 10)', '7']]);
    for (const [label, value] of Object.entries(table.rowsHash())) await page.getByLabel(label).fill(value);
    await expect(page.getByLabel('Email')).toHaveValue('qa@example.com');
    await expect(page.getByLabel('Quantity (1 to 10)')).toHaveValue('7');
    console.log('116.5 Fill a real form from a table — passed');
  });
});
