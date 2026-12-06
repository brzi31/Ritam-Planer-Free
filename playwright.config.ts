import { defineConfig } from '@playwright/test'
import { existsSync } from 'node:fs'

export default defineConfig({
  testDir: 'tests',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    launchOptions: { executablePath: process.env.CHROMIUM_BIN || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined) }
  },
  webServer: { command:'npm run dev -- --host 127.0.0.1 --port 4173 --strictPort --bypass-lock',url:'http://127.0.0.1:4173',reuseExistingServer:!process.env.CI },
})
