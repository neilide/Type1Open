import { defineConfig, devices } from "@playwright/test";
import { defaultStudioPartUrl } from "./src/lib/modelingStudioBridge/partDocumentTemplates.js";

// Install browsers under node_modules (PLAYWRIGHT_BROWSERS_PATH=0) so every
// terminal/CI session uses the same copy instead of %LOCALAPPDATA%\ms-playwright.
process.env.PLAYWRIGHT_BROWSERS_PATH ??= "0";

const artifactRoot =
  "project/current/cad-recipes/compressor/cassette-stage-01/kernel-output/stator-lamination-smoke-test";
const ir =
  "project/current/cad-recipes/compressor/cassette-stage-01/stator-lamination-minimal.geometry-ir.json";

export default defineConfig({
  testDir: "./e2e/modeling-studio",
  timeout: 60_000,
  retries: 1,
  use: {
    baseURL: "http://127.0.0.1:5173",
    trace: "on-first-retry",
    screenshot: "only-on-failure"
  },
  webServer: {
    command: "npm run dev",
    url: `http://127.0.0.1:5173${defaultStudioPartUrl()}`,
    reuseExistingServer: true,
    timeout: 120_000
  },
  projects: [
    { name: "functional", testIgnore: /perf\//, use: { ...devices["Desktop Chrome"] } },
    {
      name: "perf",
      testMatch: /perf\/.*\.spec\.ts/,
      retries: 0,
      timeout: 120_000,
      fullyParallel: false,
      workers: 1,
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  metadata: { artifactRoot, ir }
});
