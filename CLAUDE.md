# CLAUDE.md — BloodFambul Response Network

@AGENTS.md

Read this file first, then the docs it links. Keep this file short; detail lives in `docs/`.

## What this project is
BloodFambul is a mobile-first staff web app for Sierra Leone maternity care. Antenatal (ANC) midwives register pregnant women with pledged **family blood donors** before delivery. If a woman bleeds, a ward midwife raises an emergency; the system alerts her donors by SMS/voice, escalates automatically if too few reply, and the blood bank screens and decides. It is a **research prototype with fictional demo data**. SMS is simulated (no real provider yet).

Safety stance (never weaken): BloodFambul only helps staff **reach** donors. It is never a transfusion or compatibility decision. The blood bank screens and cross-matches every donation. Donors are never paid.

## Stack
TanStack Start (React 19, Vite 8, TypeScript) · Tailwind 4 + shadcn/ui · own Supabase project `xpmgogbwazutsrypxvvu` (Postgres, Auth, Realtime, pg_cron) · Vercel AI SDK to OpenAI (Responses API, server-only) · `idb` (IndexedDB) offline queue · `vite-plugin-pwa` · Vitest · Bun.

## Commands
```sh
bun install
bun run dev        # vite dev
bun run build
bun run lint
bun run test       # vitest run (101 unit tests at last report)
bun run test:watch
# NOTE: never use plain `bun test` — that is Bun's own runner. Always `bun run test` (Vitest).
```
Run `bun run lint` and `bun run test` before every commit.

## Hard rules (from AGENTS.md and project decisions)
1. **Database changes are new migrations in `supabase/migrations/`**, applied with the Supabase CLI (`--dry-run` first, owner approves, then `db push --remote`). Never edit a pushed migration; fix forward. `drizzle/` is frozen history: never edit it. See `docs/LOVABLE_WORKFLOW.md` (now the Supabase CLI workflow).
2. Never hand-edit generated files: `src/routeTree.gen.ts` (router plugin) and `src/integrations/supabase/types.ts` (regenerate with `supabase gen types`). `cron-auth.ts` and the other files in `src/integrations/supabase/` are now project-owned and may be edited. `drizzle/schema.ts` is intentionally empty.
3. Keep AI calls server-side (`src/lib/ai/*.server.ts`). `OPENAI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET` and `DEMO_PASSWORD` never reach browser code; only `VITE_*` values do. Never read, print or commit `.env`. No secrets in the repo.
4. Never rewrite pushed git history (no force push, rebase, amend or squash of pushed commits). Work on a branch; keep it buildable.
5. **Children are never donors or message recipients** (`children` table, guardian contact only).
6. Staff-only screens live under `src/routes/_authenticated/`. Public sign-in is `/` and `/auth`.
7. Roles live only in `user_roles`, never in profile data.
8. Reads go through `bf_data()`; writes go through audited, transactional RPCs behind authenticated server functions. Do not add direct table writes from the client.
9. Do not change the logo, brand or visual design unless asked. Keep the 360px Android layout working.
10. Emergency sends are never queued offline. Offline only covers registration and cached read-only views.

## Where things live
| Area | Path |
| --- | --- |
| Routes (file-based) | `src/routes/` — see `src/routes/README.md` |
| Screens | `src/components/bloodfambul/` |
| Server functions | `src/lib/*.functions.ts` |
| Pure logic + tests | `src/lib/compatibility.ts`, `donor-ranking.ts`, `coming-replies.ts` |
| Offline | `src/lib/offline-store.ts`, `offline-sync.ts`, `offline-registration.ts` |
| AI plumbing | `src/lib/ai/*.server.ts` |
| Supabase wiring | `src/integrations/supabase/` |
| Escalation schedule | `pg_cron` job `bf-tick` (every minute); manual/backup endpoint `src/routes/api/public/jobs/escalate.ts` (`CRON_SECRET`) |
| DB migrations (source of truth) | `supabase/migrations/` · frozen history: `drizzle/migrations/0000`–`0005` · demo setup SQL: `supabase/demo/` |
| Roadmap | `roadmap.md`, `docs/BACKLOG.md` |

## Docs index
- `docs/ARCHITECTURE.md` — layers, data flow, request lifecycle
- `docs/DATABASE.md` — tables, RPCs, row-level security, known gaps
- `docs/WORKFLOWS.md` — registration, emergency, escalation, SMS, offline, AI guide
- `docs/SECURITY_AND_PRIVACY.md` — roles, data handling, known risks
- `docs/CONVENTIONS.md` — code style and patterns
- `docs/TESTING.md` — how tests are organised and what is untested
- `docs/LOVABLE_WORKFLOW.md` — how to change the database (Supabase CLI; old file name)
- `docs/DECISIONS.md` — decision log
- `docs/BACKLOG.md` and `docs/tasks/` — planned work with specs

## How to work here
- Investigate first (read-only), then post a short plan listing every file, function, policy and migration you will touch, and wait for approval on anything non-trivial.
- Prefer small commits with clear messages. Mention any DB spec you produced.
- If the repo contradicts these docs, say so and stop to ask. Docs can drift; the code and migrations are the truth.
- After a migration is pushed, regenerate `types.ts`, run the advisors and update `docs/DATABASE.md`.
- Run integration tests (`src/test/*.integration.test.ts`) only against a local stack or a dedicated test project, never the live project without the owner's go-ahead.
