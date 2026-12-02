# Backlog

Priority order. Each item names where the work happens: **LOVABLE** (database/SQL), **CODE** (Claude Code), or both. Specs go in `docs/tasks/`.

## Next
1. **Volunteer donors as a backup tier** — LOVABLE + CODE. Spec: `tasks/volunteer-backup-tier.md`. Fixes the too-open `donors_read` policy, adds `donors.facility_id`, step-3 alerts, response-board chips, AI-guide group, tests.
2. **Complete Krio coverage** — LOVABLE (+ CODE for UI strings). Hardcoded English messages: "call has ended" (fulfilled/cancel), invite-to-test and invite-to-donate, STOP/YES/NO confirmations, "no question waiting". Move all into `bf_template` with `en` and `kri`.
3. **Real SMS and voice provider** — LOVABLE + CODE. Currently `settings.sms_provider` only allows `'simulator'`. Choose a provider that works in Sierra Leone; need delivery receipts, STOP handling, inbound webhook, retry policy, cost controls. Write an ADR first.

## Soon
4. **Children linked to emergencies (guardian contact only)** — decide scope with the user. Children must never be donors or recipients of donor messages; only a "call guardian" view during an emergency is proposed.
5. **Blood bank page** — a real working view: incoming donors, arrivals, tested groups, history. Check what already exists in `blood-bank.tsx`.
6. **"Build a real clinic"** (Lovable suggestion) — real facilities and staff onboarding flow; replace demo data. Needs a privacy review first.
7. **Record last donation date** when the blood bank confirms a donation, so the 90-day rule works for volunteers and family donors.
8. **Same-phone family/volunteer collision** — decide behaviour when a family registration uses a volunteer's phone.
9. **Test the new registration forms** end to end (woman, man, pregnant woman, child) on a 360px screen.

## Verification debts (from roadmap.md)
- Cold offline reopening of the installed app (needs publishing).
- Physical Android sound and vibration for "coming" alerts.
- Row-level security matrix across roles and facilities.

## Later
- Analytics for blood bank and ministry reporting (no personal data).
- Donor self-service (opt-in/out, update availability).
- Scheduled reminders for donors to retest or confirm.
- Audit log viewer with filters.
- Accessibility pass (screen reader, contrast).
- Data retention and export tooling.

## Done (see roadmap.md)
Secure schema and demo records, four role accounts, branded mobile staff screens, registration, response board, simulator, dashboard, administration, compatibility tests, offline registration with duplicate-safe sync, AI donor calling guide, 360px polish with coming-reply alerts, volunteer registration, English/Krio giving-blood page, Krio templates, logo lockup, registration choice (woman, man, pregnant woman, child) and children register.
