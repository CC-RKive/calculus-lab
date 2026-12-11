import { defineConfig, devices } from '@playwright/test'

/**
 * E2E 測試對 production build（vite preview）執行，以驗證 GitHub Pages 子路徑 /calculus-lab/。
 * 本機預設使用已安裝的 Google Chrome（channel: 'chrome'），不另外下載瀏覽器；
 * CI 中可設定 PW_CHANNEL= 並執行 npx playwright install chromium。
 */
const channel = process.env.PW_CHANNEL ?? 'chrome'

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4173/calculus-lab/', ...(channel ? { channel } : {}) },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], ...(channel ? { channel } : {}) } },
    { name: 'mobile', use: { ...devices['Pixel 7'], ...(channel ? { channel } : {}) } },
  ],
  webServer: { command: 'npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173/calculus-lab/', reuseExistingServer: !process.env.CI, timeout: 120_000 },
})
