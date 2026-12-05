import { test, expect } from '@playwright/test';

// Chapter 24 · Async/Await in Playwright — complete code

test.describe('Ch 24 · Why await everywhere', () => {
  test('24.1 What await does', async ({ page }) => {
    const p = page.goto('/shop');                 // a Promise — nothing finished yet
    console.log('without await → a', Object.prototype.toString.call(p));
    await p;                                      // now the navigation is done
    console.log('after await → url is', page.url());
  });

  test('24.2 Where await goes — and where it does not', async ({ page }) => {
    await page.goto('/shop');
    const loginBtn = page.getByRole('button', { name: 'Login' });   // NO await: creating a locator is sync
    const url = page.url();                                          // NO await: sync getter
    const title = await page.title();                                // await: talks to the browser
    console.log('locator (sync):', String(loginBtn), '| url (sync):', url, '| title (async):', title);
    await expect(loginBtn).toBeVisible();                            // await: assertions are async
  });

  test('24.3 Promise-first pattern with events', async ({ page }) => {
    const responsePromise = page.waitForResponse('**/api/users');   // 1. start waiting (no await)
    await page.goto('/users');                                     // 2. trigger
    const response = await responsePromise;                        // 3. await the result
    console.log('caught response →', response.status(), response.url());
  });

  test('24.4 await in loops', async ({ page }) => {
    await page.goto('/todo');
    const input = page.getByPlaceholder('What needs to be done?');
    for (const item of ['one', 'two', 'three']) { await input.fill(item); await input.press('Enter'); }
    await expect(page.getByTestId('todo-item')).toHaveCount(3);
    console.log('for...of + await adds items in order:', await page.getByTestId('todo-title').allTextContents());
  });

  test('24.5 Sequential vs parallel awaits', async ({ request }) => {
    let t = Date.now();
    for (const id of [1, 2, 3]) await request.get(`https://api.practice.qa/users/${id}`);
    const seq = Date.now() - t; t = Date.now();
    await Promise.all([1, 2, 3].map(id => request.get(`https://api.practice.qa/users/${id}`)));
    console.log(`sequential ≈ ${seq} ms | parallel ≈ ${Date.now() - t} ms (only for independent calls!)`);
  });
});
