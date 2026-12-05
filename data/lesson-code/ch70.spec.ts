import { test, expect } from '@playwright/test';

// Chapter 70 · Glossary — Important Terms in One Place — complete code

const glossary: [string, string][] = [
  ['Locator', 'A lazy, re-queried pointer to element(s); never goes stale.'],
  ['Auto-wait', 'Playwright waits for actionability/assertions before acting.'],
  ['Web-first assertion', 'expect(locator) that retries until it passes or times out.'],
  ['Fixture', 'A ready-made object handed to a test (page, context, custom).'],
  ['Context', 'An isolated browser session (cookies/storage) — fresh per test.'],
  ['storageState', 'Saved cookies/localStorage used to skip login.'],
  ['Strict mode', 'A locator matching >1 element throws instead of guessing.'],
  ['Trace', 'A recorded timeline of actions, DOM, network for debugging.'],
  ['Sharding', 'Splitting the suite across machines (--shard=1/3).'],
  ['POM', 'Page Object Model — a class per page holding locators + actions.'],
  ['Gherkin', 'Given/When/Then language for Cucumber feature files.'],
  ['Flaky test', 'A test that passes and fails without code changes.'],
];

test.describe('Ch 70 · Glossary', () => {
  test('70.1 Core terms', () => {
    glossary.slice(0, 6).forEach(([t, d]) => console.log(t.padEnd(20), '—', d));
  });
  test('70.2 Framework & CI terms', () => {
    glossary.slice(6).forEach(([t, d]) => console.log(t.padEnd(20), '—', d));
    expect(glossary.length).toBeGreaterThan(10);
  });
  test('70.3 Look one up', () => {
    const find = (k: string) => glossary.find(([t]) => t.toLowerCase() === k.toLowerCase())?.[1];
    console.log('Locator →', find('Locator'));
    console.log('Trace →', find('Trace'));
    expect(find('POM')).toContain('class per page');
  });
});
