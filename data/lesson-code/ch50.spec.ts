import { test, expect } from '@playwright/test';

// Chapter 50 · Playwright + AI and New Tools — complete code (concepts + a runnable locator check)

test.describe('Ch 50 · Playwright and AI', () => {
  test('50.1 Where AI helps in automation', () => {
    [['Test design', 'turn a user story into negative + positive cases'], ['Locator suggestions', 'describe an element, get a role-based locator'], ['Codegen boost', 'record, then let AI refactor into POM'], ['Self-healing', 'suggest a new locator when one breaks'], ['Failure triage', 'summarise why a run failed from the trace']]
      .forEach(([a, b]) => console.log(a.padEnd(20), '→', b));
  });

  test('50.2 A good prompt for generating tests', () => {
    console.log('Prompt pattern:');
    console.log('  "Here is the HTML of the login form: <...>. Write Playwright tests in TypeScript.');
    console.log('   Cover negative cases first (empty fields, wrong password), then the positive case.');
    console.log('   Use role-based locators and web-first assertions."');
    console.log('Always review generated locators against the real page.');
  });

  test('50.3 Playwright MCP and agents', () => {
    console.log('Playwright MCP lets an AI agent drive a real browser through tools (navigate, click, snapshot).');
    console.log('Useful for exploratory checks and generating first-draft tests you then harden.');
  });

  test('50.4 AI suggests, you verify — a locator sanity check', async ({ page }) => {
    await page.goto('/shop');
    // Suppose AI suggested this locator — verify it actually resolves to exactly one element.
    const suggested = page.getByRole('button', { name: 'Login' });
    await expect(suggested).toHaveCount(1);
    console.log('AI-suggested locator resolved to 1 element → safe to keep');
  });
});
