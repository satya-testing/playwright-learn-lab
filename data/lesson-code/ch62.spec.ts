import { test, expect } from '@playwright/test';

// Chapter 62 · GitLab CI, Azure DevOps and CI Best Practices — complete code

const gitlab = `test:
  image: mcr.microsoft.com/playwright:v1.49.0-jammy
  script:
    - npm ci
    - npx playwright test
  artifacts:
    when: always
    paths: [playwright-report/]`;

const azure = `trigger: [main]
pool: { vmImage: 'ubuntu-latest' }
steps:
  - task: NodeTool@0
    inputs: { versionSpec: '20.x' }
  - script: npm ci
  - script: npx playwright install --with-deps
  - script: npx playwright test`;

test.describe('Ch 62 · GitLab, Azure and CI best practices', () => {
  test('62.1 GitLab CI (.gitlab-ci.yml)', () => { console.log(gitlab); expect(gitlab).toContain('npx playwright test'); });

  test('62.2 Azure DevOps (azure-pipelines.yml)', () => { console.log(azure); expect(azure).toContain('npx playwright install'); });

  test('62.3 CI best practices', () => {
    ['Run headless and in parallel', 'Retry on CI (retries: 2), not locally', 'Shard across machines for speed', 'Always upload the HTML report / traces', 'Cache npm, pin the Playwright version', 'Fail the build on any failed test']
      .forEach((s, i) => console.log(`${i + 1}. ${s}`));
  });

  test('62.4 Keep CI green and fast', () => {
    console.log('Quarantine known-flaky tests with a tag; fix, don’t ignore.');
    console.log('Target: the whole suite under ~10 minutes with sharding.');
    expect(true).toBe(true);
  });
});
