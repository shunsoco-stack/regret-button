import { defineConfig } from "@playwright/test";

const host = "127.0.0.1";
const port = "43101";
const baseURL = `http://${host}:${port}`;

export default defineConfig({
  testDir: "./e2e",
  outputDir: "test-results/regret-1201",
  use: {
    baseURL,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
  webServer: {
    command: "npm run start",
    url: baseURL,
    env: { HOSTNAME: host, PORT: port },
    reuseExistingServer: false,
  },
});
