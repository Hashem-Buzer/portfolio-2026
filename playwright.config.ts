// Day 7 Playwright setup, from the course repo (day-07/playwright.config.ts), adapted for Bun.
// Local: builds the site and serves it on Astro's preview port, 4321.
// Live:  BASE_URL=https://your-site.example bun run test:e2e
// Tests live in e2e/ and end in .e2e.ts so `bun test` (unit tests) does not pick them up.
import { defineConfig } from '@playwright/test'

const live = process.env.BASE_URL

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  use: {
    baseURL: live ?? 'http://localhost:4321',
    viewport: { width: 390, height: 844 }, // a phone first
  },
  webServer: live
    ? undefined
    : { command: 'bun run build && bun run preview', url: 'http://localhost:4321', reuseExistingServer: true },
})
