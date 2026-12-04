# Decision log

Append new decisions at the bottom. Format: date, decision, reason, consequences. Entries marked *(from AGENTS.md)* are recorded project rules.

## D1 — Roles only in `user_roles` *(from AGENTS.md)*
Reason: profile data is client-editable; roles must not be. Consequence: all permission checks go through `has_role()`.

## D2 — Audited transactional RPCs for writes *(from AGENTS.md)*
Reason: row locks and unique alert keys prevent duplicate calls and messages on retries. Consequence: no direct table writes from the client; business rules live in SQL.

## D3 — Same compatibility rules in TypeScript and SQL *(from AGENTS.md)*
`compatibility.ts` and `call_rank` must agree. Neither is a clinical transfusion decision.

## D4 — Escalation runs in SQL on a one-minute tick *(from AGENTS.md)*
Reason: demos and closed browsers must still advance. Consequence: timing changes need a database change (via Lovable).

## D5 — Offline: registration only, account-scoped IndexedDB *(from AGENTS.md)*
Emergency sends are never queued. Snapshots, drafts and outbox are cleared on sign-out; sync failures stay for review; the cloud stays authoritative.

## D6 — Guarded PWA shell *(from AGENTS.md)*
NetworkFirst navigation worker with revisioned public-shell fallback; never cache authenticated RPCs; never register in dev/preview.

## D7 — AI calling guide is server-side, pseudonymous and verified *(from AGENTS.md)*
Gateway Responses only; deterministic eligibility and compatibility filters first; reject unknown or duplicate model IDs; persist terminal access failures before new inference. The model orders candidates, it never decides eligibility.

## D8 — Volunteer donors and children *(from AGENTS.md)*
Volunteers are `donors` rows (`donor_type='volunteer'`, age 18–65, no linked mother) created by `bf_register_volunteer`. Children live in `children` (guardian contact only) and are never donors or message recipients.

## D9 — Database changes go through Lovable *(superseded by D12)*
Reason: Lovable manages schema, migrations and generated files; hand edits get overwritten or break sync. Consequence: Claude Code writes specs (`docs/tasks/`) and TypeScript; see `LOVABLE_WORKFLOW.md`.

## D10 — Volunteer backup tier at escalation step 3 *(proposed, pending Lovable)*
Reason: step 3 is where family backups and unknown-group donors are already contacted; step 2 is a voice follow-up to the same family donors. Volunteers get messages without the woman's name. Full spec: `docs/tasks/volunteer-backup-tier.md`.

## D11 — Volunteers scoped by district via a facility column *(proposed)*
Add `donors.facility_id`, set from the registering staff member's facility, so no registration form changes are needed. Volunteers without a facility are never alerted.

## D12 — Own Supabase project; `supabase/migrations/` is the source of truth (2026-12-03)
Reason: the project left Lovable Cloud for Supabase project `xpmgogbwazutsrypxvvu`, and Lovable access is gone. Consequences: schema changes are new files in `supabase/migrations/`, applied with the Supabase CLI (`supabase db push`). Never edit an applied migration; fix forward with a new one. `drizzle/migrations/0000–0005` are frozen history: the same SQL was copied byte for byte into `supabase/migrations/` with timestamps from drizzle's journal. Do not add or change files in `drizzle/`. Escalation (`bf_tick`) is scheduled by `pg_cron` inside the database; `/api/public/jobs/escalate` stays as a manual or backup trigger guarded by `CRON_SECRET`. Supersedes D9.
