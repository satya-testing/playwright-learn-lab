import { test, expect } from '@playwright/test';

// Chapter 18 · tsconfig.json and Modules — complete code
// The sandbox uses its own compiler settings; this file shows a recommended tsconfig and what strict mode catches.

const tsconfig = {
  compilerOptions: {
    target: 'ES2022', module: 'commonjs', moduleResolution: 'node', strict: true,
    esModuleInterop: true, resolveJsonModule: true, skipLibCheck: true, baseUrl: '.',
    paths: { '@pages/*': ['src/pages/*'], '@utils/*': ['src/utils/*'], '@data/*': ['test-data/*'] },
  },
  include: ['tests/**/*.ts', 'src/**/*.ts', 'playwright.config.ts'],
};

test.describe('Ch 18 · tsconfig.json and Modules', () => {
  test('18.1 Recommended tsconfig', () => {
    console.log(JSON.stringify(tsconfig, null, 2));
    expect(tsconfig.compilerOptions.strict).toBe(true);
  });

  test('18.2 Path aliases', () => {
    for (const [alias, target] of Object.entries(tsconfig.compilerOptions.paths)) console.log(`import … from '${alias.replace('*', 'LoginPage')}'  →  ${target[0].replace('*', 'LoginPage')}`);
  });

  test('18.3 What strict mode catches', () => {
    const findUser = (id: number): { name: string } | undefined => (id === 1 ? { name: 'Asha' } : undefined);
    const u = findUser(2);
    console.log('strictNullChecks forces a check →', u ? u.name : 'user not found');
    console.log('noImplicitAny → parameters must have a type: (x) => … becomes (x: string) => …');
  });

  test('18.4 Common TypeScript errors and fixes', () => {
    const fixes = [
      ["TS2307 Cannot find module '@pages/LoginPage'", 'add the alias to tsconfig paths'],
      ["TS2345 Argument of type 'string' is not assignable to 'number'", 'convert with Number(x)'],
      ['TS2532 Object is possibly undefined', 'use ?. or an if check'],
      ['TS7006 Parameter implicitly has an any type', 'add a type annotation'],
    ];
    fixes.forEach(([err, fix]) => console.log(err, '\n   → fix:', fix));
  });
});
