import { test, expect } from '@playwright/test';

// Chapter 127 · Agent Workflows 2

const analyse = (notes: { step: string; expected: string; actual: string }[]) => notes.filter(n => n.expected !== n.actual);

test.describe('Ch 127 · Agent Workflows 2', () => {
  test('127.1 Exploratory notes with no difference are noise', async () => {
    expect(analyse([{ step: 'open cart', expected: '0 items', actual: '0 items' }])).toEqual([]);
    console.log('127.1 Exploratory notes with no difference are noise — passed');
  });

  test('127.2 Exploratory notes with a difference become bug candidates', async () => {
    const bugs = analyse([{ step: 'expired card', expected: 'Card expired', actual: 'Error 500' }, { step: 'open cart', expected: 'ok', actual: 'ok' }]);
    expect(bugs).toHaveLength(1);
    expect(bugs[0].step).toBe('expired card');
    console.log('127.2 Exploratory notes with a difference become bug candidates — passed');
  });

  test('127.3 Boundary test data is generated, not typed by hand', async () => {
    const qty = (min: number, max: number) => [min - 1, min, min + 1, max - 1, max, max + 1];
    expect(qty(1, 10)).toEqual([0, 1, 2, 9, 10, 11]);
    console.log('127.3 Boundary test data is generated, not typed by hand — passed');
  });

  test('127.4 Generated names include unusual characters', async () => {
    const names = ['Ada', 'Zoë', '山田太郎', "O'Brien", 'A'.repeat(100)];
    expect(names.some(n => /[^\x00-\x7F]/.test(n))).toBe(true);
    expect(Math.max(...names.map(n => n.length))).toBe(100);
    console.log('127.4 Generated names include unusual characters — passed');
  });
});
