import { test, expect } from '@playwright/test';

// Chapter 14 · Basic Types, Union and Literal Types — complete code

type Browser = 'chromium' | 'firefox' | 'webkit';          // literal union
type Status = 'passed' | 'failed' | 'skipped';
type User = { readonly id: number; name: string; email?: string };   // optional + readonly
type Timestamps = { createdAt: string };
type AuditedUser = User & Timestamps;                         // intersection

test.describe('Ch 14 · Basic Types, Union and Literal Types', () => {
  test('14.1 Primitive types', () => {
    const name: string = 'Asha'; const age: number = 30; const active: boolean = true;
    console.log(name, age, active);
  });

  test('14.2 Arrays and tuples', () => {
    const prices: number[] = [7.99, 9.99];
    const credentials: [string, string] = ['standard_user', 'secret_sauce'];
    const [user, pass] = credentials;
    console.log('array:', prices, '| tuple:', user, pass);
  });

  test('14.3 any, unknown, void, never', () => {
    const data: unknown = JSON.parse('{"status": 200}');
    if (typeof data === 'object' && data !== null && 'status' in data) console.log('unknown narrowed →', (data as { status: number }).status);
    const log = (m: string): void => console.log('void function:', m);
    log('returns nothing');
    const fail = (m: string): never => { throw new Error(m); };
    expect(() => fail('never returns')).toThrow('never returns');
  });

  test('14.4 Literal and union types', () => {
    const run = (b: Browser, s: Status) => `${b}: ${s}`;
    console.log(run('webkit', 'passed'));
    const id: string | number = Math.random() > 2 ? 'x' : 7;
    console.log('union narrowed by typeof →', typeof id === 'number' ? id.toFixed(1) : id.toUpperCase());
  });

  test('14.5 Object types, optional and readonly', () => {
    const u: User = { id: 1, name: 'Asha' };
    console.log('optional email →', u.email ?? '(none)');
    // u.id = 2;  ← error: Cannot assign to 'id' because it is a read-only property
  });

  test('14.6 Intersection types', () => {
    const a: AuditedUser = { id: 2, name: 'Ravi', createdAt: '2026-12-05' };
    console.log(a);
    expect(a.createdAt).toBe('2026-12-05');
  });
});
