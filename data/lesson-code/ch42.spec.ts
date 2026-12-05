import { test, expect } from '@playwright/test';

// Chapter 42 · Network Interception and Mocking — complete code

test.describe('Ch 42 · Network interception', () => {
  test('42.1 Mock an API response (fulfill)', async ({ page }) => {
    await page.route('**/api/users', route => route.fulfill({ status: 200, json: [{ id: 1, name: 'Mocked Only' }] }));
    await page.goto('/users');
    await expect(page.getByTestId('user-row')).toHaveCount(1);
    await expect(page.getByTestId('user-row')).toContainText('Mocked Only');
    console.log('fulfilled the request with our own data — no real backend used');
  });

  test('42.2 Simulate a server error', async ({ page }) => {
    await page.route('**/api/users', route => route.fulfill({ status: 500, body: 'boom' }));
    await page.goto('/users');
    await expect(page.getByTestId('users-error')).toBeVisible();
    console.log('forced a 500 → the page shows its error state:', await page.getByTestId('users-error').textContent());
  });

  test('42.3 Modify a real response', async ({ page }) => {
    await page.route('**/api/users', async route => {
      const res = await route.fetch();
      const data = await res.json();
      data.length = 0; data.push({ id: 99, name: 'Injected First' });
      await route.fulfill({ response: res, json: data });
    });
    await page.goto('/users');
    await expect(page.getByTestId('user-row').first()).toContainText('Injected First');
    console.log('fetched the real response, then changed it before the page saw it');
  });

  test('42.4 Block resources / abort', async ({ page }) => {
    let aborted = 0;
    await page.route('**/api/users', route => { aborted++; return route.abort(); });
    await page.goto('/users');
    await expect(page.getByTestId('users-error')).toBeVisible();
    console.log('aborted the request', aborted, 'time(s) → the fetch failed as designed');
  });

  test('42.5 Observe requests and responses', async ({ page }) => {
    const urls: string[] = [];
    page.on('request', r => { if (r.url().includes('/api/')) urls.push(r.method() + ' ' + r.url()); });
    const [resp] = await Promise.all([page.waitForResponse('**/api/users'), page.goto('/users')]);
    console.log('saw response', resp.status(), 'for', resp.url());
    console.log('api requests observed →', urls);
    expect(urls.some(u => u.includes('/api/users'))).toBeTruthy();
  });
});
