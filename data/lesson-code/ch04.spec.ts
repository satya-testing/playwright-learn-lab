import { test, expect } from '@playwright/test';

// Chapter 4 · Loops — complete code

test.describe('Ch 4 · Loops', () => {
  const users = ['standard_user', 'problem_user', 'locked_out_user'];

  test('4.1 for loop', () => {
    for (let i = 0; i < users.length; i++) console.log(`user[${i}] =`, users[i]);
  });

  test('4.2 while and do...while', () => {
    let attempts = 0;
    while (attempts < 3) { attempts++; console.log('retry attempt', attempts); }
    let n = 10;
    do { console.log('do...while runs at least once, n =', n); } while (n < 5);
    expect(attempts).toBe(3);
  });

  test('4.3 for...of — best for arrays', () => {
    for (const user of users) console.log('logging in as', user);
  });

  test('4.4 for...in — an object\'s keys', () => {
    const config = { baseURL: 'https://practice.qa', retries: 2, headless: true };
    for (const key in config) console.log(key, '=', (config as any)[key]);
  });

  test('4.5 break and continue', () => {
    for (const user of users) {
      if (user === 'problem_user') { console.log('skip', user); continue; }
      if (user === 'locked_out_user') { console.log('stop at', user); break; }
      console.log('run', user);
    }
  });

  test('4.6 forEach and which loop when', async () => {
    users.forEach((u, i) => console.log(i, u));
    // forEach does NOT wait for async callbacks — use for...of with await
    const done: string[] = [];
    for (const u of users) { await Promise.resolve(); done.push(u); }
    console.log('awaited in order:', done.join(' → '));
    expect(done).toEqual(users);
  });
});
