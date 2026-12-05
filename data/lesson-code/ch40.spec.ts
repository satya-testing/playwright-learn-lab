import { test, expect } from '@playwright/test';

// Chapter 40 · Authentication and Session Reuse — complete code

test.describe('Ch 40 · Authentication', () => {
  test('40.1 Log in through the UI', async ({ page }) => {
    await page.goto('/shop');
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/inventory/);
    console.log('UI login done — slow, do it once and reuse the result');
  });

  test('40.2 Save and inspect storage state', async ({ page, context }) => {
    await context.addCookies([{ name: 'session', value: 'tok-123', url: 'https://practice.qa' }]);
    const state = await context.storageState();
    console.log('storageState cookies →', state.cookies.map(c => c.name));
    console.log('In a project: await context.storageState({ path: ".auth/user.json" }) in global setup,');
    console.log('then use: { storageState: ".auth/user.json" } so every test starts logged in.');
    expect(state.cookies.find(c => c.name === 'session')).toBeTruthy();
  });

  test('40.3 API login is faster than UI login', async ({ request }) => {
    const res = await request.post('https://api.practice.qa/auth', { data: { username: 'admin', password: 'password123' } });
    const body = await res.json();
    console.log('POST /auth →', res.status(), '| token:', body.token);
    expect(res.ok()).toBeTruthy();
    console.log('Set the token as a cookie/header, then skip the login screen entirely.');
  });

  test('40.4 Roles — one storage state per role', () => {
    ['admin.json', 'standard.json', 'readonly.json'].forEach(f => console.log('role file →', `.auth/${f}`));
    console.log('Give each role its own project with its own storageState.');
  });
});
