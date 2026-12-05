import { test, expect } from '@playwright/test';

// Chapter 61 · Docker — complete code (Dockerfile shown and checked)

const dockerfile = `FROM mcr.microsoft.com/playwright:v1.49.0-jammy
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx playwright install --with-deps
CMD ["npx", "playwright", "test"]`;

const compose = `services:
  tests:
    build: .
    command: npx playwright test
    volumes:
      - ./playwright-report:/app/playwright-report`;

test.describe('Ch 61 · Docker', () => {
  test('61.1 The Dockerfile', () => { console.log(dockerfile); });

  test('61.2 Why the official Playwright image', () => {
    console.log('mcr.microsoft.com/playwright already has the browsers and OS libraries.');
    console.log('Same environment on every machine → no "works on my laptop" flakiness.');
  });

  test('61.3 Build and run', () => {
    ['docker build -t pw-tests .', 'docker run --rm pw-tests', 'docker run --rm -v $PWD/playwright-report:/app/playwright-report pw-tests']
      .forEach(c => console.log('$', c));
  });

  test('61.4 docker-compose + checks', () => {
    console.log(compose);
    expect(dockerfile).toContain('FROM mcr.microsoft.com/playwright');
    expect(dockerfile).toContain('"playwright", "test"');
    console.log('Dockerfile uses the official image and runs the suite ✓');
  });
});
