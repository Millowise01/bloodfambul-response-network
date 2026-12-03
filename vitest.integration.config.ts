import { loadEnv } from "vite";
import { configDefaults, defineConfig } from "vitest/config";
import base, { integrationTests } from "./vitest.config";

// Integration tests write fictional records to a real Supabase project.
// Point SUPABASE_URL at a local stack (`npx supabase start`) or a dedicated test
// project. Running against the live project needs an explicit opt-in.
// `bun run` does not pass .env to vitest, so load it here (shell values win).
for (const [name, value] of Object.entries(loadEnv("test", process.cwd(), ""))) {
  process.env[name] ??= value;
}

const LIVE_PROJECT_REF = "xpmgogbwazutsrypxvvu";
const target = process.env["SUPABASE_URL"] ?? "";
if (target.includes(LIVE_PROJECT_REF) && process.env["ALLOW_LIVE_INTEGRATION"] !== "1") {
  throw new Error(
    `Refusing to run integration tests against the live project (${LIVE_PROJECT_REF}). ` +
      "Use a local stack or test project, or set ALLOW_LIVE_INTEGRATION=1 with the owner's approval.",
  );
}

export default defineConfig({
  ...base,
  test: {
    ...base.test,
    include: [integrationTests],
    exclude: [...configDefaults.exclude],
    testTimeout: 60_000,
  },
});
