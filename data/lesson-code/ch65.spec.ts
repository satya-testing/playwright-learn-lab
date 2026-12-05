import { test, expect } from '@playwright/test';

// Chapter 65 · Interview Questions — Advanced, Framework and CI — complete code

test.describe('Ch 65 · Interview — advanced & framework', () => {
  test('65.1 How do you reduce flakiness?', () => {
    ['Use web-first assertions (auto-retry), never hard waits', 'Role/testid locators, not positional XPath', 'Isolate tests; seed data via API', 'Wait for the real signal (response/URL/state)', 'Enable retries + trace on CI to diagnose']
      .forEach((s, i) => console.log(`${i + 1}. ${s}`));
    expect(true).toBe(true);
  });

  test('65.2 POM vs locators+wrapper style?', () => {
    console.log('A: POM = class per page (locators + actions). Wrapper style = *.pagelocators.ts + shared wrapper.ts.');
    console.log('   Both centralise selectors and keep specs readable; pick one and stay consistent.');
  });

  test('65.3 How do you run tests in parallel / shard?', () => {
    console.log('A: Playwright runs files in parallel across workers by default; mode:"parallel" parallelises within a file.');
    console.log('   Across machines: --shard=1/3 … then merge-reports.');
  });

  test('65.4 How do you design a framework from scratch?', () => {
    ['Decide structure (tests/pages/fixtures/utils/data)', 'Config: envs, baseURL, testIdAttribute, reporters', 'Auth strategy (storageState)', 'API layer + fixtures for setup', 'Lint/format/pre-commit', 'CI with reports and sharding']
      .forEach((s, i) => console.log(`${i + 1}. ${s}`));
  });

  test('65.5 How do you test an API?', async ({ request }) => {
    console.log('A: Use the request fixture; assert status, body and schema; cover negative cases.');
    const res = await request.get('https://api.practice.qa/users/1');
    expect(res.ok()).toBeTruthy();
    console.log('demo GET /users/1 →', res.status());
  });

  test('65.6 Trace viewer — why and how?', () => {
    console.log('A: trace: "on-first-retry" records a timeline of actions, DOM snapshots, network and console.');
    console.log('   Open with: npx playwright show-trace trace.zip — the fastest way to debug a CI failure.');
  });
});
