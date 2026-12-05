import { test, expect } from '@playwright/test';

// Chapter 41 · API Testing — complete code (mock API at api.practice.qa)

test.describe('Ch 41 · API Testing', () => {
  test('41.1 GET and read the body', async ({ request }) => {
    const res = await request.get('https://api.practice.qa/users');
    expect(res.status()).toBe(200);
    const users = await res.json();
    console.log('GET /users →', users.length, 'users | first:', users[0].name);
  });

  test('41.2 GET one and assert fields', async ({ request }) => {
    const res = await request.get('https://api.practice.qa/users/1');
    const u = await res.json();
    console.log('user 1 →', u);
    expect(u).toMatchObject({ id: 1 });
    expect(u).toHaveProperty('name');
  });

  test('41.3 POST creates a resource', async ({ request }) => {
    const res = await request.post('https://api.practice.qa/users', { data: { name: 'Asha', role: 'QA' } });
    expect(res.status()).toBe(201);
    const created = await res.json();
    console.log('POST /users →', created);
    expect(created).toMatchObject({ name: 'Asha', role: 'QA' });
    expect(created.id).toBeGreaterThan(0);
  });

  test('41.4 PUT, PATCH and DELETE', async ({ request }) => {
    const put = await request.put('https://api.practice.qa/users/1', { data: { name: 'Updated' } });
    console.log('PUT →', put.status(), await put.json());
    const patch = await request.patch('https://api.practice.qa/users/1', { data: { role: 'Lead' } });
    console.log('PATCH →', patch.status(), (await patch.json()).role);
    const del = await request.delete('https://api.practice.qa/users/1');
    console.log('DELETE →', del.status());
    expect(del.ok()).toBeTruthy();
  });

  test('41.5 Auth flow: token then protected call', async ({ request }) => {
    const auth = await request.post('https://api.practice.qa/auth', { data: { username: 'admin', password: 'password123' } });
    const token = (await auth.json()).token;
    console.log('got token:', token);
    const booking = await request.post('https://api.practice.qa/booking', { data: { firstname: 'Asha', lastname: 'Rao' }, headers: { Cookie: `token=${token}` } });
    console.log('POST /booking →', booking.status(), await booking.json());
    expect(booking.ok()).toBeTruthy();
  });

  test('41.6 Negative: 404 and validation 500', async ({ request }) => {
    const missing = await request.get('https://api.practice.qa/users/9999');
    console.log('missing user →', missing.status());
    expect(missing.status()).toBe(404);
    const bad = await request.post('https://api.practice.qa/booking', { data: {} });
    console.log('booking with no body →', bad.status());
    expect(bad.status()).toBe(500);
  });
});
