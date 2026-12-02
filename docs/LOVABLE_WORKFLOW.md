# Working with Lovable (database and managed pieces)

This repo is synced with a Lovable project. Commits pushed to the connected branch appear in the Lovable editor, and Lovable's changes appear in git.

## What Lovable owns (do not hand-edit)
- `drizzle/` and `supabase/migrations/`: schema, SQL functions, RLS policies, seed data.
- Generated files: `src/routeTree.gen.ts`, `src/integrations/supabase/types.ts`, `src/integrations/supabase/cron-auth.ts`, and any file with an "automatically generated" header.
- Secrets and connectors (managed in Lovable; keep `LOVABLE_API_KEY` server-side).
- AI gateway calls (keep on Lovable's gateway).

## What Claude Code can do directly
Frontend, server functions, pure logic, tests, docs, and the offline layer — all of `src/` that is not generated.

## Changing the database (the loop)
1. **Spec it.** Write `docs/tasks/<name>.md` with: purpose, tables/columns, exact function behaviour, RLS rules per role, audit requirements, templates, backfill, and acceptance tests. Be explicit about security (who may read/write what).
2. **Hand it to Lovable.** End the spec with a "Lovable prompt" block the user can paste into the Lovable editor chat. The prompt should ask Lovable to give a plan first and wait for approval.
3. **Wait for the migration.** The user applies it in Lovable; it syncs to git.
4. **Pull and read.** Read the new migration file. Update `docs/DATABASE.md`.
5. **Implement TypeScript** against the real schema. Regenerated `types.ts` will include new columns.
6. **Turn pending tests (`test.todo`) into real tests**, run `bun run lint` and `bun run test`.

If a Lovable connection or the Lovable MCP is available in your session, you can send the prompt yourself; otherwise ask the user to paste it. Never apply SQL to the live database by other means.

## Git safety
- Work on a branch. Never force-push or rewrite pushed commits (it destroys history on Lovable's side).
- Keep the branch buildable at every commit.

## Prompt template for Lovable
```
<One-sentence goal.> Do not change <things to leave alone>.
Read first: <functions, policies, files>.
1. <DB change with exact rules>
2. <Security / RLS>
3. <Audit>
4. <Tests to run>
Before you build, give me a short plan listing every function, policy, migration and file you will change. Wait for my go-ahead.
```
