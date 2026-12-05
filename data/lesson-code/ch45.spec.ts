import { test, expect } from '@playwright/test';

// Chapter 45 · Parallelism, Sharding and Retries — complete code

test.describe('Ch 45 · Parallelism, sharding, retries', () => {
  test('45.1 Workers run files in parallel', async () => {
    const info = test.info();
    console.log('this test ran on workerIndex', info.workerIndex, '/ parallelIndex', info.parallelIndex);
    console.log('By default Playwright runs test FILES in parallel across workers.');
  });

  test.describe('45.2 Tests in one file, in parallel', () => {
    test.describe.configure({ mode: 'parallel' });
    test('a', async () => { console.log('parallel test a'); });
    test('b', async () => { console.log('parallel test b'); });
  });

  test('45.3 Retries', async () => {
    const info = test.info();
    console.log('retry number for this attempt:', info.retry, '(0 = first try)');
    console.log('Config: retries: process.env.CI ? 2 : 0 — retry only on CI.');
    console.log('A test that passes on retry is reported "flaky".');
    expect(info.retry).toBeGreaterThanOrEqual(0);
  });

  test('45.4 Sharding across machines', () => {
    console.log('npx playwright test --shard=1/3   # machine 1 of 3');
    console.log('npx playwright test --shard=2/3');
    console.log('npx playwright test --shard=3/3');
    console.log('Merge the blob reports afterwards: npx playwright merge-reports ./all-blobs');
  });

  test('45.5 Serial mode when tests depend on each other', () => {
    console.log("test.describe.configure({ mode: 'serial' }) — stop the rest if one fails.");
    console.log('Prefer independent tests; use serial only for a true step-by-step flow.');
  });
});
