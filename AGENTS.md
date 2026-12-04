> [!IMPORTANT]
> Since 2026-12-03 this project is **no longer connected to Lovable**. The
> backend is the owner's Supabase project (ref `xpmgogbwazutsrypxvvu`). Never
> rewrite pushed git history (no force push, rebase, amend or squash of pushed
> commits).

## Managed pieces

- **Database.** Change it only with new files in `supabase/migrations/`, via
  the Supabase CLI (`db push --dry-run --remote`, owner approval, then
  `db push --remote`). Never edit a pushed migration. `drizzle/` is frozen
  history. See `docs/LOVABLE_WORKFLOW.md`.
- **Generated files.** Do not hand-edit `src/routeTree.gen.ts` or
  `src/integrations/supabase/types.ts` (regenerate with `supabase gen types`).
  The other files under `src/integrations/supabase/` (including
  `cron-auth.ts`) were Lovable-generated but are now project-owned.
- **AI.** Model calls go directly to OpenAI from server-only modules
  (`src/lib/ai/*.server.ts`) with `OPENAI_API_KEY`; the model defaults to
  `gpt-6.2-sol` and `OPENAI_MODEL` overrides it. Keys never reach browser code.
- **Secrets.** Values live in `.env` (gitignored) and, later, the host's secret
  store. `.env.example` lists names only. Do not put secret values in the repo.

## Application architecture
- Keep staff-only screens under the integration-compatible `_authenticated` route gate; public sign-in lives at `/` and `/auth` so there is one home URL.
- Store privileges only in protected `user_roles`, separate from user profiles, to prevent client-edited profile data granting access.
- Use audited, transactional database RPCs behind authenticated server functions for registration and donor messaging; row locks and unique alert keys prevent duplicate calls.
- Use the same red-cell calling rules in the pure TypeScript utility and SQL `call_rank`; neither represents a clinical transfusion decision.
- Keep simulated escalation entirely in SQL and schedule `bf_tick` once per minute with `pg_cron`, so demos and closed browsers still advance.
- Use manifest icons from the supplied brand sheet and one guarded offline registration wrapper; never register app-shell workers in editor previews.
- Store offline snapshots, drafts and registration outboxes in account-scoped IndexedDB; clear them on sign-out, retain sync failures for review, and keep Cloud authoritative for saved records.
- Detect coming-reply transitions from shared workspace snapshots and unlock browser audio on staff interaction; baseline existing replies to prevent duplicate sounds on refresh or navigation.
- Keep fixed phone controls above Android safe-area insets with reserved content space and no transformed ancestors; this prevents covered records and off-screen emergency dialogs.
- Sync registrations through the idempotent, audited queued-registration RPC; stable clinic codes and normalized donor phones prevent duplicate women, pledges and messages across retries.
- Use a generated NetworkFirst navigation worker with a revisioned public-shell fallback and precached assets; never cache authenticated RPCs or register the shell worker in dev/preview.
- Offline route access may read only an existing signed-in account's cached workspace; every Cloud action still validates current auth and protected staff roles, and emergency sends are never queued.
- AI donor calling uses server-side OpenAI Responses calls, pseudonymous donor facts and deterministic eligibility/compatibility filters; reject unknown or duplicate model IDs and persist terminal access failures before any new inference.
- Volunteer donors (men/women 18–65, no linked mother) are donors rows with donor_type='volunteer', registered via audited bf_register_volunteer RPC; children may be registered in the separate `children` table (guardian contact only) but never as donors or message recipients.
