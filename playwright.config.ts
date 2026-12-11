import { defineConfig, devices } from '@playwright/test';

/**
 * E2E_BASE_URL  where the frontend is served (default: local dev server on :5173)
 * E2E_API_URL   the API origin that frontend talks to (default: http://localhost:3000); used to simulate outages
 * E2E_CHROME_PATH  optional path to an installed Chrome/Chromium instead of the Playwright download
 *
 * Production smoke run:
 *   E2E_BASE_URL=https://teamup.parsaj.dev E2E_API_URL=https://teamup-api.vercel.app yarn e2e --grep @smoke
 */
const baseURL = process.env.E2E_BASE_URL ?? 'http://localhost:5173';
const executablePath = process.env.E2E_CHROME_PATH || undefined;

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: { executablePath },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    {
      name: 'phone',
      testMatch: /(landing|axe)\.spec\.ts/,
      use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } },
    },
  ],
});
