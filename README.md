# Run Playwright tests on TestMu AI

This project runs the same Playwright tests locally or on the TestMu AI cloud.

## Prerequisites

- Node.js 20 or later and npm
- A TestMu AI account. Get your username and access key from **Account Settings > Access Key**.

## Setup

Install dependencies and the local Playwright browsers:

```sh
npm install
npx playwright install
```

Set credentials in your terminal; never commit them to the project:

```sh
export LT_USERNAME="your-username"
export LT_ACCESS_KEY="your-access-key"
```

## Run tests

Run locally in Chromium and Firefox:

```sh
npm test
```

Run on TestMu AI in Chrome on Windows 11 and Microsoft Edge on Windows 10:

```sh
npm run test:cloud
```

The TestMu AI connection and test status reporting are in `lambdatest-setup.ts`;
the browser and operating-system matrix is in `playwright.config.ts`.

## Run with HyperExecute

Add `LT_USERNAME` and `LT_ACCESS_KEY` as project secrets in HyperExecute. The
`hyperexecute.yaml` matrix runs all three assignment flows in Chrome on Windows
11 and Microsoft Edge on Windows 10. It injects `TEST_MESSAGE`, installs dependencies
using the cached npm download directory, and uploads the HTML report and test
artifacts.

From the project directory, submit the job with the HyperExecute CLI:

```sh
./hyperexecute --download-artifacts --config hyperexecute.yaml
```
