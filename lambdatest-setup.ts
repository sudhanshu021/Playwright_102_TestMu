import { test as base, expect } from '@playwright/test';
import { chromium } from 'playwright';

const test = base.extend({
  page: async ({ page }, use, testInfo) => {
    if (!testInfo.project.name.includes('@lambdatest')) {
      await use(page);
      return;
    }

    const username = process.env.LT_USERNAME;
    const accessKey = process.env.LT_ACCESS_KEY;
    if (!username || !accessKey) {
      throw new Error('Set both LT_USERNAME and LT_ACCESS_KEY to run TestMu AI cloud projects.');
    }

    const [browserName, browserVersion, platform] = testInfo.project.name
      .split('@lambdatest')[0]
      .split(':');
    const capabilities = {
      browserName: browserName || 'Chrome',
      browserVersion: browserVersion || 'latest',
      'LT:Options': {
        platform: platform || 'Windows 11',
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
