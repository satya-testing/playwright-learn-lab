import { test, expect } from '@playwright/test';

// Chapter 17 · Generics, Utility Types and Type Narrowing — complete code

interface User { id: number; name: string; email: string; role: 'admin' | 'tester' }

function first<T>(items: T[]): T | undefined { return items[0]; }                    // generic
function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] { return items.map(i => i[key]); } // constraint + keyof

test.describe('Ch 17 · Generics, Utility Types and Narrowing', () => {
  test('17.1 Generics and constraints', () => {
    console.log('first<number> →', first([3, 2, 1]), '| first<string> →', first(['a', 'b']));
    const users: User[] = [{ id: 1, name: 'Leanne', email: 'l@x.test', role: 'admin' }, { id: 2, name: 'Ervin', email: 'e@x.test', role: 'tester' }];
    console.log('pluck name →', pluck(users, 'name'));
  });

  test('17.2 Generics in Playwright — typed API responses', async ({ request }) => {
    const res = await request.get('https://api.practice.qa/users');
    const users = (await res.json()) as User[];
    console.log('typed users →', users.slice(0, 3).map(u => `${u.id}:${u.name}`));
    expect(users[0].role).toBe('admin');
  });

  test('17.3 Utility types', () => {
    const patch: Partial<User> = { name: 'New name' };
    const card: Pick<User, 'id' | 'name'> = { id: 1, name: 'Leanne' };
    const noEmail: Omit<User, 'email'> = { id: 3, name: 'Clementine', role: 'tester' };
    const frozen: Readonly<User> = { id: 4, name: 'Pat', email: 'p@x.test', role: 'tester' };
    console.log({ patch, card, noEmail, frozenName: frozen.name });
  });

  test('17.4 Type narrowing', () => {
    const describe = (v: string | number | string[]) => {
      if (typeof v === 'string') return `string of length ${v.length}`;
      if (Array.isArray(v)) return `array of ${v.length}`;
      return `number ${v.toFixed(2)}`;
    };
    console.log(describe('abc'), '|', describe(3.14159), '|', describe(['a', 'b']));
  });

  test('17.5 Null handling, assertions and satisfies', () => {
    const maybe: string | null = Math.random() > 2 ? 'x' : null;
    console.log('?? default →', maybe ?? 'fallback', '| optional chaining →', maybe?.length);
    const config = { retries: 2, baseURL: 'https://practice.qa' } satisfies Record<string, string | number>;
    console.log('satisfies keeps exact types → retries + 1 =', config.retries + 1);
  });
});
