import { defineConfig, devices } from "playwright/test";

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  maxFailures: process.env.CI ? 1 : 0,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: { baseURL: "http://127.0.0.1:4319/sweat-shop/", trace: "retain-on-failure", screenshot: "only-on-failure" },
  // A pull request's check runs each project in a job of its own: one added here is added to the matrix in .github/workflows/validate.yml too, or scripts/browser-jobs.mjs fails it.
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "phone", use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" } },
  ],
  webServer: { command: "npm run preview -- --host 127.0.0.1 --port 4319 --strictPort",
    url: "http://127.0.0.1:4319/sweat-shop/", reuseExistingServer: !process.env.CI },
});
