import { test, expect } from '@playwright/test';
import * as fs from 'fs';

// Chapter 117 · Scenario Outline and Data-Driven Testing

test.describe('Ch 117 · Outline and DDT', () => {
  test('117.1 Expand an outline: one scenario per Examples row', async () => {
    const outline = 'Login as <user> and see <page>';
    const rows = [{ user: 'driver', page: 'Quick Launchpad' }, { user: 'store manager', page: 'Dashboard' }];
    const expanded = rows.map(r => outline.replace(/<(\w+)>/g, (_, k) => (r as any)[k]));
    expect(expanded).toEqual(['Login as driver and see Quick Launchpad', 'Login as store manager and see Dashboard']);
    console.log('117.1 Expand an outline: one scenario per Examples row — passed');
  });

  test('117.2 Data kept apart from code: JSON file', async () => {
    fs.writeFileSync('test-data/ddt-users.json', JSON.stringify([{ user: 'standard_user', ok: true }, { user: 'locked_out_user', ok: false }]));
    const rows = JSON.parse(fs.readFileSync('test-data/ddt-users.json', 'utf8'));
    expect(rows).toHaveLength(2);
    expect(rows.filter((r: any) => !r.ok)).toHaveLength(1);   // negative case lives in the same table
    console.log('117.2 Data kept apart from code: JSON file — passed');
  });

  test('117.3 CSV data read with plain TypeScript', async () => {
    const csv = 'user,password,message\nlocked_out_user,secret_sauce,locked out\nstandard_user,wrong,do not match';
    const [head, ...lines] = csv.split('\n'); const cols = head.split(',');
    const rows = lines.map(l => Object.fromEntries(l.split(',').map((v, i) => [cols[i], v])));
    expect(rows[0]).toEqual({ user: 'locked_out_user', password: 'secret_sauce', message: 'locked out' });
    expect(rows).toHaveLength(2);
    console.log('117.3 CSV data read with plain TypeScript — passed');
  });

  test('117.4 Run the same check for every row (negative rows first)', async ({ page }) => {
    const rows = [['locked_out_user', 'secret_sauce', 'locked out'], ['standard_user', 'wrong', 'do not match']];
    for (const [user, password, message] of rows) {
      await page.goto('/shop');
      await page.getByTestId('username').fill(user);
      await page.getByTestId('password').fill(password);
      await page.getByTestId('login-button').click();
      await expect(page.getByTestId('error')).toContainText(message);
    }
    console.log('117.4 Run the same check for every row (negative rows first) — passed');
  });
});
