import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 2,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [['html', { outputFolder: 'playwright-report', open: 'never' }]],
  use: {
    trace: 'retain-on-failure',
    screenshot: 'on',
    video: 'on',
    // headless: false,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'chrome:latest:Windows 11@lambdatest',
      use: { viewport: { width: 1920, height: 1080 } },
    },
    {
      name: 'pw-firefox:latest:macOS Sonoma@lambdatest',
      use: { viewport: { width: 1920, height: 1080 } },
    },
  ],
});
