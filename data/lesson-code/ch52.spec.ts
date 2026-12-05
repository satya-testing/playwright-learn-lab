import { test, expect } from '@playwright/test';
import { readFileSync } from 'fs';

// Chapter 52 · Configuration — env, playwright.config, tsconfig — complete code

test.describe('Ch 52 · Configuration', () => {
  test('52.1 Read the project config', () => {
    const cfg = readFileSync('playwright.config.ts', 'utf-8');
    const pick = (re: RegExp) => (re.exec(cfg) || [])[1];
    console.log('baseURL        →', pick(/baseURL:\s*'([^']+)'/));
    console.log('testIdAttribute→', pick(/testIdAttribute:\s*'([^']+)'/));
    console.log('projects       →', (cfg.match(/name: '(\w+)'/g) || []).join(', '));
    expect(cfg).toContain('baseURL');
  });

  test('52.2 Environment switching', () => {
    const env = process.env.TEST_ENV || 'qa';
    const map: Record<string, string> = { qa: 'https://practice.qa', staging: 'https://staging.example.test', prod: 'https://example.com' };
    console.log(`TEST_ENV=${env} → baseURL ${map[env]}`);
    console.log('Load secrets from .env with dotenv; never commit real secrets.');
    expect(map[env]).toBeTruthy();
  });

  test('52.3 tsconfig essentials', () => {
    console.log('{ "compilerOptions": { "target": "ESNext", "module": "CommonJS",');
    console.log('  "strict": true, "baseUrl": ".", "paths": { "@pages/*": ["pages/*"] } } }');
    console.log('strict:true catches undefined and type mistakes before you run.');
  });

  test('52.4 Config precedence', () => {
    console.log('CLI flags > test.use() in a file > project use > top-level use > defaults.');
  });
});
