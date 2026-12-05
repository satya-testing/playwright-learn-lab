import { test, expect } from '@playwright/test';

// Chapter 1 · JavaScript, Node.js and Setup — complete code
// Press ▶ Run, then open the Debug console to see every console.log.

test.describe('Ch 1 · JavaScript, Node.js and Setup', () => {
  test('1.1 Where JavaScript runs', () => {
    // Your test file runs in Node.js. Code inside page.evaluate() runs in the browser.
    console.log('Hello from the test runner (the Node.js side)');
    console.log('typeof process →', typeof process);
  });

  test('1.4 Your first JavaScript program', () => {
    console.log('Namaste Playwright!');
    console.log('2 + 3 =', 2 + 3);
    console.info('console.info → an info message');
    console.warn('console.warn → a warning');
    console.table([{ user: 'standard_user', role: 'buyer' }, { user: 'admin', role: 'admin' }]);
  });

  test('1.5 Basic syntax rules and naming', () => {
    const userName = 'Asha';
    const username = 'asha'; // a different variable — JavaScript is case-sensitive
    const BASE_URL = 'https://practice.qa'; // UPPER_SNAKE_CASE for constants
    function getUserName() { return userName; } // camelCase for functions
    console.log(userName === username ? 'same' : 'userName and username are different');
    console.log('Constant:', BASE_URL, '| function returns:', getUserName());
    expect(userName).not.toBe(username);
  });
});
