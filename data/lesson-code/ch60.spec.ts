import { test, expect } from '@playwright/test';

// Chapter 60 · Jenkins — complete code (Jenkinsfile shown and checked)

const jenkinsfile = `pipeline {
  agent any
  tools { nodejs 'node20' }
  stages {
    stage('Install') { steps { sh 'npm ci' } }
    stage('Browsers') { steps { sh 'npx playwright install --with-deps' } }
    stage('Test') { steps { sh 'npx playwright test' } }
  }
  post {
    always {
      publishHTML([reportDir: 'playwright-report', reportFiles: 'index.html', reportName: 'Playwright Report'])
      junit 'results.xml'
    }
  }
}`;

test.describe('Ch 60 · Jenkins', () => {
  test('60.1 The Jenkinsfile', () => { console.log(jenkinsfile); });

  test('60.2 Stages', () => {
    ['Install (npm ci)', 'Browsers (playwright install)', 'Test (playwright test)', 'Post: publish report + JUnit']
      .forEach((s, i) => console.log(`${i + 1}. ${s}`));
  });

  test('60.3 Validity checks', () => {
    expect(jenkinsfile).toContain('pipeline');
    expect(jenkinsfile).toContain("sh 'npx playwright test'");
    expect(jenkinsfile).toContain('publishHTML');
    console.log('pipeline has stages and publishes the report ✓');
  });

  test('60.4 Tips', () => {
    console.log("Add reporter ['junit', { outputFile: 'results.xml' }] so Jenkins shows test trends.");
    console.log('Run in a container agent for a clean, repeatable environment.');
  });
});
