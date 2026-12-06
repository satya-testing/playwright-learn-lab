import { test, expect } from '@playwright/test';

// Chapter 130 · Guardrails, Risks and Review Rules

const RED_FLAGS: [RegExp, string][] = [
  [/\.skip\(|test\.fixme|\.only\(/, 'skips or focuses tests'],
  [/waitForTimeout\(/, 'fixed sleep'],
  [/force:\s*true/, 'force click hides a real problem'],
  [/timeout:\s*\d{5,}/, 'very long timeout'],
  [/^-\s*(await\s+)?expect\(/m, 'an assertion was removed'],
];
function scanDiff(diff: string): string[] {
  return RED_FLAGS.filter(([re]) => re.test(diff)).map(([, why]) => why);
}

test.describe('Ch 130 · Guardrails, Risks and Review Rules', () => {
  test('130.1 A clean diff has no red flags', async () => {
    expect(scanDiff('+ await page.getByRole("button", { name: "Save" }).click();')).toEqual([]);
    console.log('130.1 A clean diff has no red flags — passed');
  });

  test('130.2 Each red flag is found', async () => {
    expect(scanDiff('+ test.skip("a", async () => {});')).toEqual(['skips or focuses tests']);
    expect(scanDiff('+ await page.waitForTimeout(3000);')).toEqual(['fixed sleep']);
    expect(scanDiff('+ await b.click({ force: true });')).toEqual(['force click hides a real problem']);
    expect(scanDiff('+ await x.click({ timeout: 120000 });')).toEqual(['very long timeout']);
    expect(scanDiff('- await expect(page).toHaveURL("/home");')).toEqual(['an assertion was removed']);
    console.log('130.2 Each red flag is found — passed');
  });

  test('130.3 Two flags in one diff give two reasons', async () => {
    expect(scanDiff('+ await page.waitForTimeout(500);\n+ await b.click({ force: true });')).toHaveLength(2);
    console.log('130.3 Two flags in one diff give two reasons — passed');
  });

  test('130.4 A repeated-run gate catches flaky tests', async () => {
    const gate = (runs: boolean[], need = 3) => runs.length >= need && runs.every(Boolean);
    expect(gate([true, false, true])).toBe(false);
    expect(gate([true, true])).toBe(false);
    expect(gate([true, true, true])).toBe(true);
    console.log('130.4 A repeated-run gate catches flaky tests — passed');
  });
});
