import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir:'./tests',
  testMatch:'entry-load.spec.mjs',
  fullyParallel:false,
  workers:1,
  reporter:'line',
  webServer:{
    command:'python -m http.server 4173 --directory dist/client',
    url:'http://localhost:4173/',
    reuseExistingServer:true,
    timeout:15_000,
  },
});
