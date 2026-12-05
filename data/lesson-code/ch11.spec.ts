import { test, expect } from '@playwright/test';

// Chapter 11 · Error Handling and Useful Built-ins — complete code

class TestDataError extends Error {
  constructor(message: string, public readonly field: string) { super(message); this.name = 'TestDataError'; }
}

test.describe('Ch 11 · Error Handling and Useful Built-ins', () => {
  test('11.1 try / catch / finally', () => {
    try { JSON.parse('{ broken json'); }
    catch (e: any) { console.log('caught:', e.name, '-', e.message.split('\n')[0]); }
    finally { console.log('finally: clean-up always runs'); }
  });

  test('11.2 Custom Error class', () => {
    try { throw new TestDataError('Email is missing', 'email'); }
    catch (e) {
      if (e instanceof TestDataError) console.log(`${e.name} on field "${e.field}": ${e.message}`);
    }
  });

  test('11.3 Date', () => {
    const d = new Date(2026, 11, 5, 10, 30);
    console.log('ISO:', d.toISOString().slice(0, 16), '| day:', d.getDate(), '| month (0-based):', d.getMonth());
    const tomorrow = new Date(d); tomorrow.setDate(d.getDate() + 1);
    console.log('tomorrow:', tomorrow.toDateString());
  });

  test('11.4 Regular expressions', () => {
    const email = /^[\w.+-]+@[\w-]+\.[\w.]+$/;
    console.log('valid email?', email.test('qa@test.com'), email.test('qa@'));
    const total = 'Total: $53.99'.match(/\$(\d+\.\d{2})/);
    console.log('captured price →', total?.[1]);
    console.log('replace digits →', 'order-1234'.replace(/\d/g, '#'));
    expect(total?.[1]).toBe('53.99');
  });

  test('11.5 Set and Map', () => {
    const tags = new Set(['@smoke', '@login', '@smoke']);
    console.log('Set removes duplicates →', [...tags]);
    const users = new Map<string, string>([['standard_user', 'buyer'], ['admin', 'admin']]);
    users.set('problem_user', 'buyer');
    console.log('Map size:', users.size, '| role of admin:', users.get('admin'));
  });

  test('11.6 Timers and sleep', async () => {
    const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
    const t = Date.now(); await sleep(100);
    console.log(`slept ~${Date.now() - t} ms — fine in plain JS, but in tests prefer web-first assertions over sleeps`);
    const id = setInterval(() => console.log('tick'), 30); await sleep(100); clearInterval(id);
  });
});
