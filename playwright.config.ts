import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/browser",
  workers: 1,
  timeout: 60_000,
  use: { channel: process.env.PLAYWRIGHT_CHANNEL, headless: true, reducedMotion: "reduce" },
});
