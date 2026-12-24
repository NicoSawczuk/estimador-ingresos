import { defineConfig } from "@playwright/test";
import { E2E_DATABASE_NAME, E2E_DATABASE_URI } from "./e2e/constants";

export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3100",
  },
  webServer: {
    command: "npm run dev -- --port 3100",
    url: "http://localhost:3100",
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      MONGODB_URI: E2E_DATABASE_URI,
      MONGODB_DB: E2E_DATABASE_NAME,
    },
  },
});
