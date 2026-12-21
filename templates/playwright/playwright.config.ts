import { defineConfig, devices } from '@playwright/test';

// BASE_URL rỗng → test dùng trang demo đi kèm (tests/demo-login.html).
const baseURL = process.env.BASE_URL || undefined;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    // JUnit XML cho Xray: sao chép vào qa-output/{slug}/05_execution/junit/
    ['junit', { outputFile: 'results/junit.xml' }],
  ],
  use: {
    baseURL,
    // PW_CHANNEL=chrome → dùng Google Chrome đã cài, không cần `npx playwright install`
    channel: process.env.PW_CHANNEL || undefined,
    viewport: { width: 1920, height: 1080 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
