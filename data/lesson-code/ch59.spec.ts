import { test, expect } from '@playwright/test';

// Chapter 59 · GitHub Actions — complete code (workflow shown and sanity-checked)

const workflow = `name: Playwright Tests
on:
  push: { branches: [main] }
  pull_request:
jobs:
  test:
    timeout-minutes: 30
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: \${{ !cancelled() }}
        with: { name: playwright-report, path: playwright-report/ }`;

test.describe('Ch 59 · GitHub Actions', () => {
  test('59.1 The workflow file (.github/workflows/ci.yml)', () => {
    console.log(workflow);
  });

  test('59.2 The build steps explained', () => {
    [['checkout', 'get the code'], ['setup-node', 'install Node 20'], ['npm ci', 'clean install from lockfile'], ['playwright install --with-deps', 'browsers + OS libs'], ['playwright test', 'run the suite'], ['upload-artifact', 'keep the HTML report']]
      .forEach(([s, d]) => console.log(s.padEnd(30), '→', d));
  });

  test('59.3 Basic validity checks', () => {
    expect(workflow).toContain('runs-on: ubuntu-latest');
    expect(workflow).toContain('npx playwright test');
    expect(workflow).toContain('upload-artifact');
    console.log('workflow has a runner, the test step and report upload ✓');
  });

  test('59.4 Matrix and sharding', () => {
    console.log('strategy: { matrix: { shard: [1, 2, 3] } }');
    console.log('run: npx playwright test --shard=\${{ matrix.shard }}/3');
    console.log('Then a final job merges the blob reports.');
  });
});
