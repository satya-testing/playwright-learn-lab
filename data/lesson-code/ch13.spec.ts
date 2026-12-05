import { test, expect } from '@playwright/test';

// Chapter 13 · TypeScript Introduction and Setup — complete code

test.describe('Ch 13 · TypeScript Introduction', () => {
  test('13.1 What TypeScript adds', () => {
    // In plain JS this bug only shows at runtime. In TS the editor underlines it.
    const add = (a: number, b: number): number => a + b;
    console.log('add(2, 3) =', add(2, 3));
    // add('2', 3);  ← uncomment: red underline "Argument of type 'string' is not assignable…"
  });

  test('13.2 Why TypeScript with Playwright', () => {
    console.log('Autocomplete for every API (try typing page. in the editor)');
    console.log('Wrong method names and missing arguments are caught before you run');
  });

  test('13.3 How Playwright runs TS', () => {
    console.log('Playwright strips the types and runs the JavaScript — no separate tsc step needed.');
    console.log('This sandbox does the same: TypeScript → JavaScript → run in the practice browser.');
  });

  test('13.4 Type annotations and inference', () => {
    const user: string = 'standard_user';       // annotation
    let retries = 2;                              // inferred as number
    const tags = ['@smoke', '@login'];            // inferred as string[]
    console.log(typeof user, typeof retries, Array.isArray(tags) ? 'string[]' : '?');
    expect(retries + 1).toBe(3);
  });
});
