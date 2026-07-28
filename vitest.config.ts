import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.ts",
    // The server has its own unit tests (payments, AI gateway) that must run in CI
    // alongside the application's.
    include: ["src/**/*.test.{ts,tsx}", "server/**/*.test.ts"],
    exclude: ["**/node_modules/**", "**/dist/**"]
  }
});
