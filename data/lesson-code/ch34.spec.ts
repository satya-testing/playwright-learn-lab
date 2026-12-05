import { test, expect } from '@playwright/test';

// Chapter 34 · Test Structure — Hooks, Annotations, Tags and Steps — complete code

test.describe('Ch 34 · Test structure', () => {
  test.beforeAll(async () => { console.log('beforeAll — once for the group'); });
  test.beforeEach(async ({ page }) => { await page.goto('/todo'); console.log('beforeEach — before every test'); });
  test.afterEach(async () => { console.log('afterEach — after every test'); });
  test.afterAll(async () => { console.log('afterAll — once at the end'); });

  test('34.1 test.step makes reports readable', async ({ page }) => {
    await test.step('add a todo', async () => {
      await page.getByPlaceholder('What needs to be done?').fill('Write steps');
      await page.getByPlaceholder('What needs to be done?').press('Enter');
    });
    await test.step('complete it', async () => {
      await page.getByRole('checkbox', { name: 'Toggle Write steps' }).check();
      await expect(page.getByTestId('todo-count')).toHaveText('0 items left');
    });
    console.log('open the Test steps panel to see both named steps');
  });

  test('34.2 Tags', { tag: ['@smoke', '@todo'] }, async ({ page }) => {
    console.log('tags →', test.info().tags, '— run with: npx playwright test --grep @smoke');
    await expect(page.getByPlaceholder('What needs to be done?')).toBeVisible();
  });

  test('34.3 Annotations with details', { annotation: { type: 'issue', description: 'JIRA-123' } }, async () => {
    console.log('annotations →', test.info().annotations);
  });

  test.skip('34.4 test.skip — not run', async () => {});
  test.fixme('34.5 test.fixme — known broken', async () => {});

  test('34.6 Conditional skip inside a test', async ({ browserName }) => {
    test.skip(browserName === 'webkit', 'not supported on WebKit');
    console.log('ran on', browserName);
  });

  test('34.7 TestInfo', async () => {
    const info = test.info();
    console.log('title:', info.title, '| titlePath:', info.titlePath.join(' › '), '| retry:', info.retry);
  });
});
