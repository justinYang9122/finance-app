import { defineConfig } from '@playwright/test'

/**
 * Playwright 端到端测试配置
 *
 * - 自动拉起两个服务（已运行时复用）：
 *   1. 后端 API：../backend（Node.js + Express，端口 3001）
 *   2. 静态页面服务：pages 目录（端口 5500）
 * - 运行：npx playwright test（或 npm run test:e2e）
 */
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30 * 1000,
  expect: { timeout: 10 * 1000 },
  fullyParallel: false,
  retries: 0,
  reporter: [['list'], ['allure-playwright']],
  use: {
    baseURL: 'http://localhost:5500',
    headless: true,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      command: 'node server.js',
      cwd: '../backend',
      env: { DB_PASSWORD: '', PORT: '3001' },
      port: 3001,
      reuseExistingServer: true,
    },
    {
      command: 'python3 -m http.server 5500 --directory pages',
      port: 5500,
      reuseExistingServer: true,
    },
  ],
})
