import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

// Loads GOREST_TOKEN (and any other variable) from a local, git-ignored .env file.
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export default defineConfig({
  testDir: './tests',
  // Fails the CI run if a `test.only` is left behind, so the whole suite always runs before merge.
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'https://gorest.co.in/public/v3/',
    extraHTTPHeaders: {
      Accept: 'application/json',
    },
  },
});
