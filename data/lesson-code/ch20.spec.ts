import { test, expect } from '@playwright/test';

// Chapter 20 · Playwright Introduction and Architecture — complete code

test.describe('Ch 20 · Playwright Architecture', () => {
  test('20.1 Browser → BrowserContext → Page', async ({ browserName, context, page }) => {
    console.log('browserName fixture →', browserName);
    console.log('one context per test, pages in it →', context.pages().length);
    await page.goto('/');
    console.log('page.url() (sync) →', page.url(), '| page.title() (async) →', await page.title());
    expect(page.context()).toBe(context);
  });

  test('20.2 How one command travels', async ({ page }) => {
    await page.goto('/shop');
    const t = Date.now();
    await page.getByRole('button', { name: 'Login' }).click();   // Node → protocol → browser → result back
    console.log(`click round trip ≈ ${Date.now() - t} ms (auto-wait + actionability checks included)`);
  });

  test('20.3 Key features in one test', async ({ page, request }) => {
    const api = await request.get('https://api.practice.qa/users/1');
    console.log('API testing →', (await api.json()).name);
    await page.route('**/api/users', r => r.fulfill({ json: [{ id: 1, name: 'Mocked user' }] }));
    await page.goto('/users');
    await expect(page.getByTestId('user-row')).toHaveText(/Mocked user/);   // auto-wait + web-first assertion
    console.log('network mocking + auto-waiting assertions ✓');
  });
});
