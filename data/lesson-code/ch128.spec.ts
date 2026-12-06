import { test, expect } from '@playwright/test';

// Chapter 128 · Playwright MCP and Test Agents

test.describe('Ch 128 · Playwright MCP and Test Agents', () => {
  test('128.1 Read a page as an accessibility snapshot', async ({ page }) => {
    await page.goto('/shop');
    const tree = await page.locator('form, main, #root').first().ariaSnapshot();
    expect(tree).toContain('button');
    console.log(tree.split('\n').slice(0, 6).join('\n'));
    console.log('128.1 Read a page as an accessibility snapshot — passed');
  });

  test('128.2 A snapshot suggests role-based locators', async ({ page }) => {
    await page.goto('/shop');
    await expect(page.getByRole('button', { name: /login/i }).first()).toBeVisible();
    console.log('128.2 A snapshot suggests role-based locators — passed');
  });

  test('128.3 Planner → generator → healer is a pipeline', async ({ page }) => {
    const planner = (goal: string) => ['Verify empty login is refused', 'Verify valid login works'];
    const generator = (plan: string[]) => plan.map(p => "test('" + p + "', async () => {})");
    const specs = generator(planner('login'));
    expect(specs).toHaveLength(2);
    expect(specs[0]).toContain('Verify empty login');
    console.log('128.3 Planner → generator → healer is a pipeline — passed');
  });
});
