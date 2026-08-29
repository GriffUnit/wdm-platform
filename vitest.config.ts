import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, ".") } },
  test: {
    environment: "node",
    include: ["tests/**/*.test.{ts,tsx}"],
    pool: "threads",
    fileParallelism: false,
    maxWorkers: 1,
    coverage: { reporter: ["text", "html"] },
  },
});
