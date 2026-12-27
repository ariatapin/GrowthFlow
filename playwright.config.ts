import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const url = 'http://127.0.0.1:3217'
export default defineConfig({
  testDir: './e2e',
  workers: 1,
  retries: 0,
  timeout: 120000,
  expect: { timeout: 15000 },
  use: {
    baseURL: url,
    viewport: { width: 1440, height: 900 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    launchOptions: existsSync(edge) ? { executablePath: edge } : {},
  },
})
