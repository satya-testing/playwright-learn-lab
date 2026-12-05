import { test, expect } from '@playwright/test';

// Chapter 10 · Asynchronous JavaScript — Promises and async/await — complete code

const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
const fetchUser = (id: number) => new Promise<{ id: number; name: string }>((resolve, reject) =>
  setTimeout(() => (id > 0 ? resolve({ id, name: 'User ' + id }) : reject(new Error('Invalid id'))), 50));

test.describe('Ch 10 · Asynchronous JavaScript', () => {
  test('10.1 Sync vs async — the restaurant', async () => {
    console.log('1. order placed');
    setTimeout(() => console.log('3. food ready (async callback)'), 0);
    console.log('2. waiter takes the next order');
    await wait(20);
  });

  test('10.2 Event loop order', async () => {
    const order: string[] = [];
    setTimeout(() => order.push('timeout (macrotask)'), 0);
    Promise.resolve().then(() => order.push('promise (microtask)'));
    order.push('sync code');
    await wait(10);
    console.log(order.join(' → '));
    expect(order).toEqual(['sync code', 'promise (microtask)', 'timeout (macrotask)']);
  });

  test('10.3 Promises — then / catch / finally', async () => {
    await fetchUser(1).then(u => console.log('then →', u.name)).finally(() => console.log('finally runs always'));
    await fetchUser(-1).catch(e => console.log('catch →', e.message));
  });

  test('10.4 async / await', async () => {
    try {
      const user = await fetchUser(2);
      console.log('await →', user);
      await fetchUser(0);
    } catch (e: any) { console.log('try/catch caught:', e.message); }
  });

  test('10.5 Promise.all, allSettled, race, any', async () => {
    console.log('all →', (await Promise.all([fetchUser(1), fetchUser(2)])).map(u => u.name));
    const settled = await Promise.allSettled([fetchUser(1), fetchUser(-1)]);
    console.log('allSettled →', settled.map(s => s.status));
    console.log('race →', await Promise.race([wait(30).then(() => 'slow'), wait(5).then(() => 'fast')]));
    console.log('any →', (await Promise.any([fetchUser(-1), fetchUser(3)])).name);
  });

  test('10.6 Sequential vs parallel', async () => {
    let t = Date.now();
    await fetchUser(1); await fetchUser(2); await fetchUser(3);
    const seq = Date.now() - t;
    t = Date.now();
    await Promise.all([fetchUser(1), fetchUser(2), fetchUser(3)]);
    const par = Date.now() - t;
    console.log(`sequential ≈ ${seq} ms, parallel ≈ ${par} ms`);
    expect(par).toBeLessThan(seq);
  });

  test('10.7 Common async mistakes', async () => {
    const results: number[] = [];
    [1, 2, 3].forEach(async n => { await wait(5); results.push(n); });
    console.log('forEach + async does not wait → results right now:', results.length);
    for (const n of [1, 2, 3]) { await wait(5); results.push(n * 10); }
    console.log('for...of + await waits →', results.filter(n => n >= 10));
  });
});
