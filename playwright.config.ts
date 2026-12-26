import { defineConfig } from '@playwright/test'
const baseURL = 'http://127.0.0.1:4182'
export default defineConfig({
  testDir: './e2e',
  use: { baseURL, channel: 'chrome', headless: true },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4182 --strictPort',
    url: baseURL,
  },
})
