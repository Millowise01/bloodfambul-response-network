# Architecture

## Layers
```
Browser (React 19, TanStack Router, Tailwind/shadcn, PWA, IndexedDB)
   │  createServerFn (POST/GET) + requireSupabaseAuth middleware
   ▼
TanStack Start server functions (src/lib/*.functions.ts)
   │  supabase.rpc(...)  — runs as the signed-in user (RLS applies)
   ▼
Supabase Postgres (Lovable Cloud): tables + SECURITY DEFINER RPCs + RLS
   │  bf_tick() once a minute  ·  POST /api/public/jobs/escalate (cron secret)
   ▼
Simulated messaging: message_log rows (no real SMS provider yet)

Server-only side channels:
  supabaseAdmin (service role)  → staff creation, AI feature state
  Lovable AI gateway            → donor calling guide ranking
```

## Principles
- **RPC-centric.** All reads use `bf_data()` (one role-scoped JSON snapshot). Writes use `bf_action(kind, payload)`, `bf_register_queued`, `bf_register_volunteer`, `bf_register_child`. Business rules and audit logging live in SQL, inside one transaction, so retries cannot double-send.
- **Server functions are thin.** They validate input with zod, call one RPC, and return the result. Authenticated user context comes from `requireSupabaseAuth`.
- **Same rules twice, kept in sync.** Calling compatibility exists in TypeScript (`compatibility.ts`) and SQL (`call_rank`). Change both together; tests cover the TS side.
- **Escalation lives in SQL.** `bf_escalate(rid)` and `bf_tick()` advance requests even when no browser is open and in unpublished demos.
- **Offline is read-mostly.** Cached workspace snapshots and a registration outbox in account-scoped IndexedDB. Emergency sends are never queued.

## Frontend structure
- Routing: file-based under `src/routes/`. `__root.tsx` is the shell. `_authenticated/route.tsx` gates staff pages.
- Pages are thin route files; the UI lives in `src/components/bloodfambul/*.tsx` (e.g. `emergencies.tsx`, `woman-profile.tsx`, `registration.tsx`, `register-choice.tsx`, `volunteer.tsx`, `child.tsx`, `donor-guide.tsx`, `giving-blood.tsx`, `simulator.tsx`, `administration.tsx`, `offline-workspace.tsx`).
- Shared UI primitives: `src/components/ui/` (shadcn). Do not hand-edit unless needed.
- Mobile target: 360px Android in a busy ward. Bottom navigation, sticky NEED BLOOD button on the woman profile, large status chips, skeleton loaders, response board readable at arm's length.
- Coming-reply alerts: `src/hooks/use-coming-alerts.ts` plays sound/vibration when a donor's reply flips to "coming" and baselines existing replies to avoid repeats on refresh.

## Server functions (src/lib)
| File | Purpose |
| --- | --- |
| `bloodfambul.functions.ts` | `readData`, `act`, `registerQueued`, `createStaff` (admin), `registerVolunteer`, `listVolunteers`, `registerChild`, `listChildren` |
| `donor-ranking.functions.ts` | `rankDonors` (AI calling guide), `resumeDonorAI` (admin) |
| `donor-ranking.ts` | pure: request schema, `callingCandidates`, `validateRanking` |
| `compatibility.ts` | pure: `compatibility`, `recentlyDonated` (90 days), `donorTarget` (units + 1) |
| `registration-input.ts` | zod schema for queued registrations |
| `offline-*.ts` | IndexedDB store, sync loop, offline registration wrapper |
| `ai/*.server.ts` | Responses API wrapper, gateway error mapping, run IDs |

## Scheduled and public endpoints
- `POST /api/public/jobs/escalate` — requires `Authorization: Bearer <LOVABLE_CRON_SECRET>`; calls `bf_tick()` via the service role. Auth helper `cron-auth.ts` is generated; do not edit.
- `bf_tick` is also scheduled once a minute inside the database (per AGENTS.md).

## Environment variables (names only; never print values)
`LOVABLE_API_KEY` (AI gateway, server only), `LOVABLE_CRON_SECRET`, `LOVABLE_CRON_SECRET_PREVIOUS`, Supabase URL/keys (see `src/integrations/supabase/client*.ts`). `.env` exists locally; treat as secret.

## PWA / offline shell
`vite-plugin-pwa` generated NetworkFirst navigation worker with a revisioned public-shell fallback and precached assets. Never cache authenticated RPCs. Never register the worker in dev or editor preview. Cold offline reopening of the installed app is **unverified until published**.

## Build and test tooling
Bun, Vite 8, Vitest 4 with jsdom and `fake-indexeddb`, ESLint 9, Prettier. TypeScript strict config in `tsconfig.json`.
