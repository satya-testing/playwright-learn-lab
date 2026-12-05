import { test, expect } from '@playwright/test';

// Chapter 28 · Locator Basics — HTML, DOM and How to Find a Locator — complete code

test.describe('Ch 28 · Locator basics', () => {
  test('28.1 Anatomy of an element', async ({ page }) => {
    await page.goto('/shop');
    const input = page.locator('#user-name');
    for (const attr of ['id', 'name', 'placeholder', 'data-test']) console.log(`${attr.padEnd(12)} = ${await input.getAttribute(attr)}`);
  });

  test('28.2 Common tags you meet daily', async ({ page }) => {
    await page.goto('/widgets/form');
    for (const tag of ['input', 'select', 'textarea', 'button', 'label']) console.log(`<${tag}> count:`, await page.locator(tag).count());
  });

  test('28.3 DOM relationships — parent, child, sibling', async ({ page }) => {
    await page.goto('/widgets/tables');
    const row = page.locator('tbody tr').first();
    console.log('first row → cells:', await row.locator('td').count(), '| text:', (await row.innerText()).replace(/\s+/g, ' '));
    console.log('parent of a cell is the row (xpath ..) →', await page.locator('td').first().locator('xpath=..').evaluate(e => e.tagName));
  });

  test('28.4 Matching rules — substring, exact, regex', async ({ page }) => {
    await page.goto('/widgets/checkboxes');
    console.log("getByText('checkbox') →", await page.getByText('checkbox').count(), 'matches (substring, case-insensitive)');
    console.log("getByText('checkbox 1', { exact: true }) →", await page.getByText('checkbox 1', { exact: true }).count());
    console.log('getByText(/checkbox \\d/) →', await page.getByText(/checkbox \d/).count());
  });

  test('28.5 Use the locator tester', () => {
    console.log("Type a locator in the box above the practice browser, e.g. page.getByRole('button', { name: 'Login' }),");
    console.log('to see how many elements it matches — or pick an element with ⌖ to get one generated.');
  });
});
