import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'https://gorest.co.in/public/v3/',
    extraHTTPHeaders: {
      Accept: 'application/json',
    },
  },
});
