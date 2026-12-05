import { test, expect } from '@playwright/test';

// Chapter 7 · Objects, JSON and Destructuring — complete code

test.describe('Ch 7 · Objects, JSON and Destructuring', () => {
  test('7.1 Creating and accessing objects', () => {
    const user = { name: 'Asha', role: 'tester', 'favourite-tool': 'Playwright' };
    console.log('dot:', user.name, '| bracket:', user['favourite-tool']);
  });

  test('7.2 Add, update, delete, check', () => {
    const user: Record<string, any> = { name: 'Asha' };
    user.role = 'SDET'; user.name = 'Asha R';
    delete user.role;
    console.log(user, '| has name?', 'name' in user, '| hasOwn role?', Object.hasOwn(user, 'role'));
  });

  test('7.3 Object.keys / values / entries', () => {
    const config = { baseURL: 'https://practice.qa', retries: 2 };
    console.log(Object.keys(config), Object.values(config));
    for (const [k, v] of Object.entries(config)) console.log(`${k} = ${v}`);
  });

  test('7.4 Shorthand properties', () => {
    const username = 'standard_user', password = 'secret_sauce';
    console.log({ username, password });
  });

  test('7.5 Object destructuring — Playwright\'s favourite syntax', () => {
    const fixtures = { page: 'the page', request: 'api client', browserName: 'chromium' };
    const { page, browserName: engine, baseURL = 'https://practice.qa' } = fixtures as any;
    console.log(page, '|', engine, '|', baseURL);
  });

  test('7.6 Spread and rest with objects', () => {
    const defaults = { timeout: 30000, retries: 0 };
    const ci = { ...defaults, retries: 2 };
    const { timeout, ...others } = ci;
    console.log('merged:', ci, '| rest:', others, '| timeout:', timeout);
  });

  test('7.7 Shallow vs deep copy', () => {
    const original = { user: { name: 'Asha' } };
    const shallow = { ...original };
    const deep = structuredClone(original);
    shallow.user.name = 'Changed';
    console.log('original after shallow change:', original.user.name, '| deep copy:', deep.user.name);
    expect(deep.user.name).toBe('Asha');
  });

  test('7.8 JSON — the language of API testing', () => {
    const body = JSON.stringify({ username: 'admin', password: 'password123' });
    const parsed = JSON.parse('{"bookingid": 7, "booking": {"firstname": "Sally"}}');
    console.log('stringify →', body);
    console.log('parse →', parsed.booking.firstname, parsed.bookingid);
    console.log('pretty →\n' + JSON.stringify(parsed, null, 2));
  });
});
