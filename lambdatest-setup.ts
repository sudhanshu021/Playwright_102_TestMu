import { test as base, expect } from '@playwright/test';
import { chromium, firefox, webkit } from 'playwright';

const cloudProjects = new Map([
  ['cloud-chrome-windows11', {
    browserName: 'Chrome',
    browserVersion: 'latest',
    platform: 'Windows 11',
  }],
  ['cloud-edge-windows10', {
    browserName: 'MicrosoftEdge',
    browserVersion: 'latest',
    platform: 'Windows 10',
  }],
]);

const test = base.extend({
  page: async ({}, use, testInfo) => {
    const cloudProject = cloudProjects.get(testInfo.project.name);
    if (!cloudProject) {
      const browserName = testInfo.project.use.browserName;
      const browser = browserName === 'firefox'
        ? await firefox.launch()
        : browserName === 'webkit'
          ? await webkit.launch()
          : await chromium.launch();

      try {
        const localPage = await browser.newPage({
          viewport: testInfo.project.use.viewport,
        });
        await use(localPage);
        await localPage.close();
      } finally {
        await browser.close();
      }
      return;
    }

    const username = process.env.LT_USERNAME;
    const accessKey = process.env.LT_ACCESS_KEY;
    if (!username || !accessKey) {
      throw new Error('Set both LT_USERNAME and LT_ACCESS_KEY to run TestMu AI cloud projects.');
    }

    const capabilities = {
      browserName: cloudProject.browserName,
      browserVersion: cloudProject.browserVersion,
      'LT:Options': {
        platform: cloudProject.platform,
        build: 'Playwright 102',
        name: testInfo.title,
        user: username,
        accessKey,
        network: true,
        video: true,
        console: true,
        screenshot: true,
      },
    };

    const browser = await chromium.connect({
      wsEndpoint: `wss://cdp.lambdatest.com/playwright?capabilities=${encodeURIComponent(JSON.stringify(capabilities))}`,
    });

    try {
      const cloudPage = await browser.newPage({
        viewport: { width: 1920, height: 1080 },
      });

      try {
        await use(cloudPage);
      } finally {
        const status = testInfo.status === 'passed' ? 'passed' : 'failed';
        const remark = testInfo.error?.stack || testInfo.error?.message || 'OK';
        await cloudPage.evaluate(
          () => {},
          `lambdatest_action: ${JSON.stringify({
            action: 'setTestStatus',
            arguments: { status, remark },
          })}`,
        );
        await cloudPage.close();
      }
    } finally {
      await browser.close();
    }
  },
});

export default test;
export { expect };
