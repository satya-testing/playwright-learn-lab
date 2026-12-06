import { test, expect } from '@playwright/test';

// Chapter 119 · Reports, CI and Jira Xray

test.describe('Ch 119 · Reports', () => {
  test('119.1 Turn cucumber.json results into a pass rate', async () => {
    const results = [{ name: 'Login', status: 'passed' }, { name: 'Cart', status: 'failed' }, { name: 'Search', status: 'passed' }, { name: 'Profile', status: 'passed' }];
    const passed = results.filter(r => r.status === 'passed').length;
    const rate = Math.round(passed / results.length * 100);
    expect(rate).toBe(75);
    expect(results.filter(r => r.status === 'failed').map(r => r.name)).toEqual(['Cart']);
    console.log('119.1 Turn cucumber.json results into a pass rate — passed');
  });

  test('119.2 Group results by tag for a dashboard', async () => {
    const sc = [{ tags: ['@smoke'], ok: true }, { tags: ['@smoke', '@cart'], ok: false }, { tags: ['@cart'], ok: true }];
    const byTag: Record<string, { pass: number; fail: number }> = {};
    for (const s of sc) for (const t of s.tags) { byTag[t] ??= { pass: 0, fail: 0 }; s.ok ? byTag[t].pass++ : byTag[t].fail++; }
    expect(byTag['@smoke']).toEqual({ pass: 1, fail: 1 });
    expect(byTag['@cart']).toEqual({ pass: 1, fail: 1 });
    console.log('119.2 Group results by tag for a dashboard — passed');
  });

  test('119.3 A CI gate: fail the job when the pass rate is below the target', async () => {
    const gate = (rate: number, target = 95) => rate >= target;
    expect(gate(94)).toBe(false);       // negative first
    expect(gate(95)).toBe(true);
    expect(gate(100)).toBe(true);
    console.log('119.3 A CI gate: fail the job when the pass rate is below the target — passed');
  });

  test('119.4 Link a scenario to Jira from its tag', async () => {
    const jiraKey = (tags: string[]) => tags.map(t => /^@([A-Z]+-\d+)$/.exec(t)?.[1]).find(Boolean);
    expect(jiraKey(['@smoke'])).toBeUndefined();
    expect(jiraKey(['@smoke', '@SHOP-123'])).toBe('SHOP-123');
    console.log('119.4 Link a scenario to Jira from its tag — passed');
  });
});
