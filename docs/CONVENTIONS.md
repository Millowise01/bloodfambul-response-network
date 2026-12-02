# Conventions

## General
- TypeScript strict. Use `@/` alias for `src/`. Prefer explicit types at module boundaries.
- Follow Prettier (`.prettierrc`) and ESLint (`eslint.config.js`). Run `bun run lint` and `bun run format` as needed.
- Keep pure logic in `src/lib/*.ts` with a sibling `*.test.ts`. Keep server-only code in `*.functions.ts` or `*.server.ts`.
- Do not edit generated files (`routeTree.gen.ts`, `integrations/supabase/types.ts`, `cron-auth.ts`, files with an "automatically generated" header).

## Routing (TanStack Start)
- File-based routes in `src/routes/`; dynamic param is bare `$id` (no braces), splat is `$`.
- Staff pages go under `_authenticated/`. The only root layout is `__root.tsx`. No `src/pages`, no Next.js/Remix conventions.
- Route files stay thin and render a component from `src/components/bloodfambul/`.

## Server functions
- Shape: `createServerFn({method}).middleware([requireSupabaseAuth]).inputValidator(zod.parse).handler(...)`.
- Validate every input with zod (phones: E.164 after stripping spaces, brackets and dashes; ages and groups as enums).
- One RPC per function; throw `new Error(error.message)` on RPC failure. Return only what the screen needs.
- Use the service role (`supabaseAdmin`) only inside server functions that need it (admin user creation, AI feature state) and import it lazily.

## Data and database access
- Reads: `bf_data()` snapshot. Writes: RPCs. Do not `insert`/`update` tables from the client.
- Need a schema or SQL change? Follow `LOVABLE_WORKFLOW.md`; never edit migrations.
- Keep TS and SQL compatibility rules identical (`compatibility.ts` ↔ `call_rank`).

## UI
- Mobile first, 360px Android. Bottom navigation, large tap targets, status chips, skeleton loaders.
- Keep fixed controls above Android safe-area insets with reserved content space; no transformed ancestors.
- Use shadcn/ui primitives from `src/components/ui`. Match existing spacing, colours (brand: dark teal header, red accent, pink "Fambul"), and the DEMO DATA banner.
- Every screen needs loading, empty and error states. Show the safety line wherever alerts or rankings appear: "BloodFambul helps you reach pledged donors. All blood is screened and cross-matched by the blood bank."
- Text: short, plain sentences. English and Krio (`kri`) must stay in step; add both when adding a donor-facing message.

## Offline
- Use the account-scoped IndexedDB helpers; never write ad-hoc `localStorage` for records.
- Only registrations are queued. Never queue emergency or donor-messaging actions.
- Never register the service worker in dev or editor preview.

## AI
- Server-side only, via `src/lib/ai/`. Send pseudonymous facts only. Validate model output strictly (`validateRanking`). Keep "calling order only; blood bank decides" in prompts and UI.

## Git
- Branch per task, small commits, imperative messages ("Add volunteer chip to response board").
- Never rewrite pushed history. Keep the branch buildable; commits sync to Lovable.
- Mention in the commit body when a change depends on a Lovable migration.

## Documentation
- Update `docs/DATABASE.md` when a migration lands, `docs/WORKFLOWS.md` when behaviour changes, and `docs/DECISIONS.md` for any non-obvious choice.
