import { test, expect } from '@playwright/test';

// Chapter 6 · Arrays and Array Methods — complete code

test.describe('Ch 6 · Arrays and Array Methods', () => {
  const products = [
    { name: 'Trail Backpack', price: 29.99 },
    { name: 'Bike Light', price: 9.99 },
    { name: 'Fleece Jacket', price: 49.99 },
    { name: 'Baby Onesie', price: 7.99 },
  ];

  test('6.1 Creating and accessing', () => {
    const names = ['a', 'b', 'c'];
    console.log('first:', names[0], '| last:', names.at(-1), '| length:', names.length);
  });

  test('6.2 Add / remove', () => {
    const cart: string[] = [];
    cart.push('Backpack'); cart.push('Light'); cart.unshift('Jacket');
    console.log('after push/unshift:', cart);
    cart.pop(); cart.shift();
    cart.splice(0, 0, 'Onesie');
    console.log('after pop/shift/splice:', cart);
  });

  test('6.3 Searching', () => {
    console.log('find:', products.find(p => p.price > 20)?.name);
    console.log('findIndex:', products.findIndex(p => p.name === 'Bike Light'));
    console.log('includes:', ['a', 'b'].includes('b'), '| indexOf:', ['a', 'b'].indexOf('z'));
  });

  test('6.4 map, filter, reduce', () => {
    const names = products.map(p => p.name);
    const cheap = products.filter(p => p.price < 10);
    const total = products.reduce((sum, p) => sum + p.price, 0);
    console.log('map:', names);
    console.log('filter < $10:', cheap.map(p => p.name));
    console.log('reduce total: $' + total.toFixed(2));
    expect(total).toBeCloseTo(97.96);
  });

  test('6.5 some and every', () => {
    console.log('some > $40:', products.some(p => p.price > 40), '| every > 0:', products.every(p => p.price > 0));
  });

  test('6.6 Sorting — numbers need a compare function', () => {
    console.log('default sort:', [10, 9, 1, 100].sort());
    console.log('numeric sort:', [10, 9, 1, 100].sort((a, b) => a - b));
    const byPrice = [...products].sort((a, b) => a.price - b.price).map(p => p.price);
    console.log('by price:', byPrice);
    expect(byPrice).toEqual([7.99, 9.99, 29.99, 49.99]);
  });

  test('6.7 Other useful methods', () => {
    console.log('join:', ['a', 'b'].join(' | '), '| flat:', [[1], [2, [3]]].flat(2), '| slice:', [1, 2, 3, 4].slice(1, 3));
  });

  test('6.8 Destructuring and spread', () => {
    const [first, second, ...rest] = products.map(p => p.name);
    console.log('first:', first, '| second:', second, '| rest:', rest);
    console.log('merged:', [...['a'], ...['b', 'c']]);
  });

  test('6.9 Method chaining — real example', () => {
    const report = products.filter(p => p.price > 9).sort((a, b) => b.price - a.price).map(p => `${p.name}: $${p.price}`);
    console.log(report.join('\n'));
  });
});
