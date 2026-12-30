import { defineConfig } from '@playwright/test';

// Runs against a production build: run `npm run build` first.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  timeout: 60_000,
  reporter: 'list',
  use: { baseURL: 'http://localhost:3100', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true } },
  ],
  webServer: { command: 'npx next start -p 3100', url: 'http://localhost:3100/tools', reuseExistingServer: true },
});
