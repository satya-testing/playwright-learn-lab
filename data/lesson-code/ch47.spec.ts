import { test, expect } from '@playwright/test';

// Chapter 47 · Global Setup and Data-Driven Testing — complete code

// Data-driven: one test per data row, generated in a loop.
const logins = [
  { user: 'standard_user', pass: 'secret_sauce', ok: true },
  { user: 'locked_out_user', pass: 'secret_sauce', ok: false },
  { user: '', pass: 'secret_sauce', ok: false },
  { user: 'standard_user', pass: '', ok: false },
];

test.describe('Ch 47 · Global setup and data-driven', () => {
  test('47.1 Global setup (concept)', () => {
    console.log('globalSetup: a module that runs ONCE before everything.');
    console.log('Typical job: log in via API, save storageState, seed test data.');
    console.log("config: globalSetup: './global-setup.ts', then use: { storageState: '.auth/user.json' }");
  });

  for (const d of logins) {
    const title = d.ok ? `47.2 ${d.user} logs in` : `47.2 ${d.user || 'empty'} / ${d.pass ? 'pass' : 'no-pass'} is rejected`;
    test(title, async ({ page }) => {
      await page.goto('/shop');
      await page.getByPlaceholder('Username').fill(d.user);
      await page.getByPlaceholder('Password').fill(d.pass);
      await page.getByRole('button', { name: 'Login' }).click();
      if (d.ok) { await expect(page).toHaveURL(/inventory/); console.log(`${d.user} → logged in`); }
      else { await expect(page.getByTestId('error')).toBeVisible(); console.log(`${d.user || 'empty'} → blocked: ${await page.getByTestId('error').textContent()}`); }
    });
  }

  test('47.3 Data from a JSON file', async ({ request }) => {
    // In a project: JSON.parse(fs.readFileSync('test-data/users.json')).forEach(...)
    const rows = logins.map(l => l.user).filter(Boolean);
    console.log('would iterate test-data rows →', rows);
    expect(rows.length).toBeGreaterThan(0);
  });
});
