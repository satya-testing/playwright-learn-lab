import { test, expect } from '@playwright/test';

// Chapter 15 · Interfaces, Type Aliases and Enums — complete code

interface Credentials { username: string; password: string }
interface LoginCase extends Credentials { name: string; expectError?: string }
type Env = 'qa' | 'staging' | 'prod';
enum Role { Admin = 'admin', Buyer = 'buyer' }
const SORT = { AZ: 'az', ZA: 'za', LOW_HIGH: 'lohi', HIGH_LOW: 'hilo' } as const;
type SortValue = typeof SORT[keyof typeof SORT];

test.describe('Ch 15 · Interfaces, Type Aliases and Enums', () => {
  test('15.1 Interface', () => {
    const c: Credentials = { username: 'standard_user', password: 'secret_sauce' };
    console.log(c);
  });

  test('15.2 Interface vs type alias', () => {
    const env: Env = 'qa';
    console.log('interface → objects you extend; type → unions, tuples, anything. env =', env);
  });

  test('15.3 Index signature and Record', () => {
    const urls: Record<Env, string> = { qa: 'https://practice.qa', staging: 'https://staging.example', prod: 'https://example.com' };
    const headers: { [key: string]: string } = { 'content-type': 'application/json' };
    console.log(urls.qa, headers['content-type']);
  });

  test('15.4 Enums', () => {
    console.log('Role.Admin =', Role.Admin, '| all roles:', Object.values(Role));
  });

  test('15.5 as const — the modern alternative', () => {
    const pick: SortValue = SORT.LOW_HIGH;
    console.log('as const values:', Object.values(SORT), '| picked:', pick);
  });

  test('15.6 Practical: interfaces for test data (run on the shop)', async ({ page }) => {
    const cases: LoginCase[] = [
      { name: 'locked', username: 'locked_out_user', password: 'secret_sauce', expectError: 'locked out' },
      { name: 'valid', username: 'standard_user', password: 'secret_sauce' },
    ];
    for (const c of cases) {
      await page.goto('/shop');
      await page.getByPlaceholder('Username').fill(c.username);
      await page.getByPlaceholder('Password').fill(c.password);
      await page.getByRole('button', { name: 'Login' }).click();
      if (c.expectError) await expect(page.locator('[data-test="error"]')).toContainText(c.expectError);
      else await expect(page).toHaveURL(/inventory/);
      console.log('case', c.name, '✓');
    }
  });
});
