import { configDefaults, defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

// Unit tests only. Integration tests (src/**/*.integration.test.ts) talk to a real
// Supabase project and run separately: `bun run test:integration`
// (vitest.integration.config.ts).
export const integrationTests = "src/**/*.integration.test.ts";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    exclude: [...configDefaults.exclude, integrationTests],
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
