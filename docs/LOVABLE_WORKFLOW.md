# Database workflow (Supabase CLI)

> This file kept its old name so existing links still work. Since 2026-12-03 the project no longer uses Lovable (see `DECISIONS.md` D12). The database is our own Supabase project, ref `xpmgogbwazutsrypxvvu`, and changes go through migrations and the Supabase CLI, not a chat editor.

## Source of truth
- `supabase/migrations/` holds every schema change, applied in timestamp order. It is the only place to change the schema, functions, RLS policies or seed data.
- `drizzle/migrations/0000–0005` are **frozen history** (the Lovable-era SQL). Their content was copied byte for byte into `supabase/migrations/`. Do not edit or add files in `drizzle/`.
- Never edit a migration that has been pushed. Fix forward with a new one.
- `supabase/demo/` holds one-off SQL for demo setup (e.g. role assignment). It is not a migration.

## Changing the database (the loop)
1. **Plan it.** For anything non-trivial, write `docs/tasks/<name>.md`: purpose, tables/columns, exact function behaviour, RLS per role, audit, templates, backfill, acceptance tests. Get approval.
2. **Write the migration.** `npx supabase migration new <name>` creates `supabase/migrations/<timestamp>_<name>.sql`.
   - New functions: `REVOKE`/`GRANT EXECUTE` explicitly. Default privileges no longer give `PUBLIC` execute (migration `20261203100000`), so a function nobody is granted is callable only by `postgres`. Grant `authenticated` only for RPCs the app calls; `service_role` for server-only ones.
   - New tables: enable RLS, grant explicitly, add policies per role.
3. **Dry run.** `npx supabase db push --dry-run --remote`. Show the plan to the owner.
4. **Apply** after approval: `npx supabase db push --remote`.
5. **Verify** (read-only): `npx supabase db query --remote --read-only "<sql>"` and `npx supabase db advisors --remote`. Fix any new security finding with another migration.
6. **Regenerate types:** `npx supabase gen types --lang typescript --schema public --remote > src/integrations/supabase/types.ts`, then `npx tsc --noEmit -p .`.
7. **Update `docs/DATABASE.md`**, implement TypeScript, turn `test.todo` into real tests, run `bun run lint` and `bun run test`.

CLI notes (Supabase CLI 3.x): commands target a local Docker stack by default, so **always pass `--remote`** for the hosted project. `npx supabase login` and `npx supabase link --project-ref xpmgogbwazutsrypxvvu` are run by the owner; the link lives in `supabase/.temp/` (gitignored). Agents must not run write statements with `--yes` without the owner's go-ahead.

## Escalation schedule
`pg_cron` runs `SELECT public.bf_tick()` every minute (job `bf-tick`, migration `20261203090000`). Check runs with `SELECT * FROM cron.job_run_details ORDER BY start_time DESC LIMIT 5`. `POST /api/public/jobs/escalate` with `Authorization: Bearer $CRON_SECRET` is a manual/backup trigger only.

## Secrets and environment
Values live in `.env` (gitignored) locally and in the host's secret store later. `.env.example` lists names only. Never read, print or commit `.env`. Server-only: `SUPABASE_SERVICE_ROLE_KEY`, `OPENAI_API_KEY`, `CRON_SECRET`, `DEMO_PASSWORD`. Only `VITE_*` values reach the browser, so only the URL and publishable key may use that prefix.

## Git safety
- Work on a branch. Never force-push or rewrite pushed commits.
- Keep every commit buildable; run `bun run lint` and `bun run test` first.
