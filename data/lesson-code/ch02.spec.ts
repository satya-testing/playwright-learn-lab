import { test, expect } from '@playwright/test';

// Chapter 2 · Variables, Data Types and Operators — complete code

test.describe('Ch 2 · Variables, Data Types and Operators', () => {
  test('2.1 var, let and const', () => {
    let counter = 0;
    counter = counter + 1; // let can be re-assigned
    const BASE_URL = 'https://practice.qa';
    const user = { name: 'Rahul' };
    user.name = 'Priya'; // allowed: a property changed, not the variable
    console.log('counter:', counter, '| user.name:', user.name, '| BASE_URL:', BASE_URL);
    expect(() => {
      // @ts-ignore — on purpose: const cannot be re-assigned
      BASE_URL = 'x';
    }).toThrow();
  });

  test('2.2 Scope', () => {
    const globalVar = 'visible everywhere';
    function demo() {
      const functionVar = 'only inside demo()';
      if (true) {
        let blockVar = 'only inside this block';
        var leakyVar = 'var leaks out of the block';
        console.log(blockVar);
      }
      console.log(leakyVar, '|', functionVar, '|', globalVar);
    }
    demo();
  });

  test('2.3 Hoisting and the TDZ', () => {
    console.log('var before declaration →', hoisted); // undefined, not an error
    var hoisted = 'now set';
    expect(() => { console.log(notYet); let notYet = 1; }).toThrow(/before initialization/);
    console.log('let before declaration → ReferenceError (temporal dead zone)');
  });

  test('2.4 Data types', () => {
    const values = ['text', 42, true, null, undefined, { a: 1 }, [1, 2], 10n];
    values.forEach(v => console.log(typeof v === 'bigint' ? `${v}n` : JSON.stringify(v) ?? String(v), '→', typeof v));
    expect(typeof null).toBe('object'); // the famous JavaScript quirk
  });

  test('2.5 Primitive vs reference', () => {
    let a = 10; let b = a; b = 20;
    const obj1 = { qty: 1 }; const obj2 = obj1; obj2.qty = 5;
    const copy = { ...obj1 }; copy.qty = 99;
    console.log('primitives copy the value → a =', a);
    console.log('objects copy the reference → obj1.qty =', obj1.qty, '| spread copy:', copy.qty);
    expect(obj1.qty).toBe(5);
  });

  test('2.6 Type conversion (coercion)', () => {
    console.log("'5' + 2 =", '5' + 2, "| '5' - 2 =", ('5' as any) - 2);
    console.log("Number('42') =", Number('42'), "| parseInt('42px') =", parseInt('42px'));
    console.log('Truthy/falsy:', [0, '', null, undefined, NaN, 'a', 1].map(v => `${String(v)}=${Boolean(v)}`).join(', '));
  });

  test('2.7 Operators', () => {
    console.log("5 == '5':", 5 == ('5' as any), "| 5 === '5':", 5 === ('5' as any));
    const retries = 0;
    console.log('retries || 2 =', retries || 2, '← bug! | retries ?? 2 =', retries ?? 2);
    const config: any = { use: { baseURL: 'https://practice.qa' } };
    console.log('optional chaining:', config.use?.baseURL, '|', config.reporter?.name);
    const engine = 'webkit' === 'webkit' ? 'Safari engine' : 'Other';
    console.log('ternary →', engine);
    expect(retries ?? 2).toBe(0);
  });
});
