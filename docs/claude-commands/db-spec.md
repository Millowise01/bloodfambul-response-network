---
description: Write a database spec for Lovable (never edit migrations)
argument-hint: <database change needed>
---

Database change needed: $ARGUMENTS

Do NOT edit `drizzle/` or `supabase/migrations/`. Instead:

1. Read `docs/DATABASE.md`, `docs/LOVABLE_WORKFLOW.md` and the current migrations that touch the area.
2. Write `docs/tasks/<short-name>.md` with: goal, current behaviour (cite functions/policies), exact new behaviour, RLS per role and facility/district, audit requirements, templates in `en` and `kri` if donor-facing, backfill, risks, and acceptance tests.
3. End the spec with a paste-ready "Lovable prompt" block that asks Lovable for a plan first and to wait for approval.
4. Add or update the item in `docs/BACKLOG.md` and `docs/DECISIONS.md` if a decision is involved.
5. Tell me what to paste into Lovable and what you will implement after the migration lands.
