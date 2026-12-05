import { test, expect } from '@playwright/test';

// Chapter 63 · Interview Questions — JavaScript and TypeScript — complete code
// Each test states a question, prints a short answer, and proves the point with a runnable demo.

test.describe('Ch 63 · Interview — JavaScript & TypeScript', () => {
  test('63.1 var vs let vs const', () => {
    console.log('Q: Difference between var, let, const?');
    console.log('A: var is function-scoped and hoisted; let/const are block-scoped; const can’t be reassigned.');
    const arr = [1]; arr.push(2);                 // const object can still mutate
    console.log('const array can still be mutated →', arr);
    expect(arr).toEqual([1, 2]);
  });

  test('63.2 == vs ===', () => {
    console.log('Q: == vs ===?  A: === checks value AND type; == coerces types first.');
    console.log('0 == "" →', 0 == ('' as any), '| 0 === "" →', 0 === ('' as any));
    expect(0 === ('' as any)).toBe(false);
  });

  test('63.3 map / filter / reduce', () => {
    const nums = [1, 2, 3, 4];
    console.log('map x2 →', nums.map(n => n * 2));
    console.log('filter even →', nums.filter(n => n % 2 === 0));
    console.log('reduce sum →', nums.reduce((a, b) => a + b, 0));
    expect(nums.reduce((a, b) => a + b, 0)).toBe(10);
  });

  test('63.4 async/await and Promises', async () => {
    console.log('Q: What does async/await do?  A: lets you write async code that reads top-to-bottom.');
    const wait = (ms: number, v: string) => new Promise<string>(r => setTimeout(() => r(v), ms));
    const [a, b] = await Promise.all([wait(10, 'A'), wait(5, 'B')]);
    console.log('Promise.all resolved →', a, b);
    expect(a).toBe('A');
  });

  test('63.5 TypeScript: interface vs type, generics', () => {
    console.log('Q: interface vs type?  A: both describe shapes; interface is extendable/mergeable, type is more flexible (unions).');
    function first<T>(arr: T[]): T { return arr[0]; }
    console.log('generic first([3,2,1]) →', first([3, 2, 1]));
    expect(first(['x', 'y'])).toBe('x');
  });

  test('63.6 Spread, destructuring, optional chaining', () => {
    const user = { name: 'Asha', addr: { city: 'Pune' } };
    const { name, addr: { city } } = user;
    console.log('destructured →', name, city);
    console.log('optional chaining →', (user as any)?.phone?.number ?? 'no phone');
    expect(city).toBe('Pune');
  });
});
