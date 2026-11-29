import { defineConfig } from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(fileURLToPath(import.meta.url));
const port = 8741;
const slug = "practice";

export default defineConfig({
  testDir: "./tests",
  timeout: 120000,
  expect: { timeout: 10000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: `http://127.0.0.1:${port}/${slug}/`,
    viewport: { width: 1280, height: 900 }
  },
  webServer: {
    command: `mkdir -p /tmp/pages-root && ln -sfn "${root}" "/tmp/pages-root/${slug}" && python3 -m http.server ${port} --bind 127.0.0.1 --directory /tmp/pages-root`,
    url: `http://127.0.0.1:${port}/${slug}/`,
    reuseExistingServer: true,
    timeout: 20000
  }
});
