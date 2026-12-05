import { test, expect } from '@playwright/test';

// Chapter 5 · Functions — complete code

test.describe('Ch 5 · Functions', () => {
  test('5.1 Three ways to write a function', () => {
    function add(a: number, b: number) { return a + b; }
    const multiply = function (a: number, b: number) { return a * b; };
    const square = (n: number) => n * n;
    console.log('declaration:', add(2, 3), '| expression:', multiply(2, 3), '| arrow:', square(4));
  });

  test('5.2 Default, rest and spread', () => {
    const login = (user: string, pass = 'secret_sauce') => `${user}/${pass}`;
    const sum = (...nums: number[]) => nums.reduce((a, b) => a + b, 0);
    const prices = [7.99, 9.99, 15.99];
    console.log('default:', login('standard_user'));
    console.log('rest:', sum(1, 2, 3), '| spread:', Math.max(...prices));
  });

  test('5.3 Callback functions', () => {
    const runStep = (name: string, callback: (n: string) => void) => { console.log('before', name); callback(name); console.log('after', name); };
    runStep('login', n => console.log('  running', n));
  });

  test('5.4 Higher-order functions', () => {
    const withRetry = (fn: () => number, times: number) => () => {
      for (let i = 1; i <= times; i++) { try { return fn(); } catch { console.log('attempt', i, 'failed'); } }
      throw new Error('all attempts failed');
    };
    let calls = 0;
    const flaky = () => { calls++; if (calls < 3) throw new Error('flaky'); return 42; };
    console.log('result after retries:', withRetry(flaky, 5)());
    expect(calls).toBe(3);
  });

  test('5.5 Closures', () => {
    function makeCounter() { let count = 0; return () => ++count; }
    const next = makeCounter();
    next(); next();
    console.log('closure keeps count →', next());
    const emailFor = (prefix: string) => (n: number) => `${prefix}${n}@test.com`;
    console.log('factory:', emailFor('user_')(7));
  });

  test('5.6 this — short note', () => {
    const page = { name: 'LoginPage', title() { return this.name; }, arrow: () => typeof this };
    console.log('method this →', page.title(), '| arrow this →', page.arrow());
  });
});
