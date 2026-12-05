import { test as base, expect, Page, APIRequestContext } from '@playwright/test';

// Chapter 54 · Fixtures, Types, Utilities and API Layer — complete code

// A small typed API layer.
class UserApi {
  constructor(private request: APIRequestContext) {}
  list = () => this.request.get('https://api.practice.qa/users');
  create = (data: { name: string; role?: string }) => this.request.post('https://api.practice.qa/users', { data });
}
type Fixtures = { userApi: UserApi; shopPage: Page };

const test = base.extend<Fixtures>({
  userApi: async ({ request }, use) => { await use(new UserApi(request)); },
  shopPage: async ({ page }, use) => { await page.goto('/shop'); await use(page); },
});

test.describe('Ch 54 · Fixtures, types and API layer', () => {
  test('54.1 Typed API fixture', async ({ userApi }) => {
    const res = await userApi.list();
    expect(res.ok()).toBeTruthy();
    console.log('userApi.list() →', (await res.json()).length, 'users');
  });

  test('54.2 Create via the API layer', async ({ userApi }) => {
    const res = await userApi.create({ name: 'Ravi', role: 'SDET' });
    expect(res.status()).toBe(201);
    console.log('created →', await res.json());
  });

  test('54.3 Page fixture ready to use', async ({ shopPage }) => {
    await expect(shopPage.getByRole('button', { name: 'Login' })).toBeVisible();
    console.log('shopPage fixture already navigated to /shop');
  });

  test('54.4 Combine API + UI in one test', async ({ userApi, shopPage }) => {
    const before = (await (await userApi.list()).json()).length;
    await userApi.create({ name: 'Combined' });
    console.log('seeded a user via API, then exercised the UI; user count was', before);
    await shopPage.getByPlaceholder('Username').fill('standard_user');
    expect(before).toBeGreaterThan(0);
  });
});
