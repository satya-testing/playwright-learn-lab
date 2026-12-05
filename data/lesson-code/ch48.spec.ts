import { test, expect } from '@playwright/test';

// Chapter 48 · Browser-level Tricks — evaluate, Init Scripts, Storage — complete code

test.describe('Ch 48 · Browser-level tricks', () => {
  test('48.1 locator.evaluate — run JS on an element', async ({ page }) => {
    await page.goto('/shop');
    const bg = await page.getByRole('button', { name: 'Login' }).evaluate(el => getComputedStyle(el).backgroundColor);
    console.log('login button background →', bg);
    const count = await page.locator('input').evaluateAll(els => els.length);
    console.log('inputs counted via evaluateAll →', count);
    expect(count).toBeGreaterThan(0);
  });

  test('48.2 addInitScript runs before page scripts', async ({ page }) => {
    await page.addInitScript(() => { (window as any).__flag = 'injected-early'; });
    await page.goto('/shop');
    const flag = await page.evaluate(() => (window as any).__flag);
    console.log('value set by init script →', flag);
  });

  test('48.3 Read and set a value on an element', async ({ page }) => {
    await page.goto('/widgets/form');
    await page.getByLabel('Full name').evaluate((el: any) => { el.value = 'Set via JS'; });
    console.log('input value after JS set →', await page.getByLabel('Full name').inputValue());
  });

  test('48.4 When to reach for evaluate — and when not to', () => {
    console.log('Use evaluate for: computed styles, reading DOM details, tiny setup.');
    console.log('Avoid it for actions (click/type) — the normal locator actions auto-wait and are safer.');
  });
});
