import { test, expect } from '@playwright/test';

// Chapter 46 · Reporters — complete code

test.describe('Ch 46 · Reporters', () => {
  test('46.1 Built-in reporters', () => {
    [['list', 'one line per test (good locally)'], ['dot', 'one char per test (good on CI)'], ['line', 'compact progress'], ['html', 'rich report with traces, open with show-report'], ['json', 'machine-readable results'], ['junit', 'XML for CI dashboards'], ['blob', 'for merging sharded runs']]
      .forEach(([r, d]) => console.log(r.padEnd(7), '—', d));
  });

  test('46.2 Configure more than one', () => {
    console.log("reporter: [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'results.xml' }]]");
    console.log('Each reporter writes independently from the same run.');
  });

  test('46.3 Attachments show up in the HTML report', async ({ page }, testInfo) => {
    await page.goto('/shop');
    await testInfo.attach('note', { body: 'login page loaded', contentType: 'text/plain' });
    console.log('attachments on this test →', testInfo.attachments.map(a => a.name));
    expect(testInfo.attachments.length).toBeGreaterThan(0);
  });

  test('46.4 A custom reporter (shape)', () => {
    console.log('class MyReporter implements Reporter {');
    console.log('  onTestEnd(test, result) { console.log(test.title, result.status); }');
    console.log('}');
    console.log("reporter: './my-reporter.ts'");
  });
});
