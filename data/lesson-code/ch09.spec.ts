import { test, expect } from '@playwright/test';
import { readFileSync } from 'fs';
import * as path from 'path';
// ES module imports from your own files work too:
import { LoginLocators } from '../src/locators/login.pagelocators';

// Chapter 9 · Modules — import and export — complete code

// A "module" can export named helpers (here kept in the same file so it always runs)
export const BASE_URL = 'https://practice.qa';
export function randomEmail() { return `user_${Date.now()}@test.com`; }
export default class ApiClient { get(p: string) { return `GET ${BASE_URL}${p}`; } }

test.describe('Ch 9 · Modules — import and export', () => {
  test('9.1 CommonJS vs ES modules', () => {
    console.log("CommonJS: const { x } = require('./utils')   |   module.exports = { x }");
    console.log("ES modules: import { x } from './utils'       |   export const x = …");
  });

  test('9.2 Named and default exports', () => {
    console.log('named export →', randomEmail().replace(/\d+/, '<timestamp>'));
    console.log('default export →', new ApiClient().get('/users'));
    console.log('imported from another file →', LoginLocators.loginButton);
    expect(LoginLocators.usernameInput).toContain('username');
  });

  test('9.3 Node.js built-in modules (fs, path)', () => {
    console.log('path.join →', path.join('tests', 'data', 'users.json'));
    const users = JSON.parse(readFileSync('test-data/users.json', 'utf-8'));
    console.log('fs.readFileSync → users in test-data/users.json:', users.map((u: any) => u.user));
  });
});
