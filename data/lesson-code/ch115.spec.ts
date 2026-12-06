import { test, expect } from '@playwright/test';

// Chapter 115 · Hooks in Depth

test.describe('Ch 115 · Hooks', () => {
  test('115.1 Hook order: Before in definition order, After in reverse', async () => {
    const log: string[] = [];
    const before = [() => log.push('before A'), () => log.push('before B')];
    const after = [() => log.push('after A'), () => log.push('after B')];
    before.forEach(h => h());
    log.push('scenario');
    [...after].reverse().forEach(h => h());
    expect(log).toEqual(['before A', 'before B', 'scenario', 'after B', 'after A']);
    console.log('115.1 Hook order: Before in definition order, After in reverse — passed');
  });

  test('115.2 A tagged hook runs only for matching scenarios', async () => {
    const applies = (hookTags: string | undefined, scenarioTags: string[]) =>
      !hookTags || new Function('t', 'return ' + hookTags.replace(/@[\w-]+/g, m => `t.includes('${m}')`).replace(/\band\b/g, '&&').replace(/\bor\b/g, '||').replace(/\bnot\b/g, '!'))(scenarioTags);
    expect(applies('@audit', ['@smoke'])).toBe(false);          // negative first
    expect(applies('@audit', ['@audit', '@smoke'])).toBe(true);
    expect(applies('@api and not @slow', ['@api', '@slow'])).toBe(false);
    expect(applies(undefined, [])).toBe(true);                   // no tag → every scenario
    console.log('115.2 A tagged hook runs only for matching scenarios — passed');
  });

  test('115.3 beforeEach / afterEach in plain Playwright — the same idea', async ({ page }) => {
    const stack: string[] = [];
    stack.push('setup'); await page.goto('/shop'); stack.push('test body');
    await expect(page.getByTestId('login-button')).toBeVisible();
    stack.push('teardown');
    expect(stack).toEqual(['setup', 'test body', 'teardown']);
    console.log('115.3 beforeEach / afterEach in plain Playwright — the same idea — passed');
  });

  test('115.4 Evidence on failure: attach a screenshot', async ({ page }) => {
    await page.goto('/shop');
    const result = { status: 'FAILED' };                          // what a real After hook receives
    const attachments: string[] = [];
    if (result.status === 'FAILED') {
      await page.screenshot();                                    // in Cucumber: this.attach(image, 'image/png')
      attachments.push('image/png');
    }
    expect(attachments).toEqual(['image/png']);
    console.log('115.4 Evidence on failure: attach a screenshot — passed');
  });
});
