# Task: Volunteer donors as a backup tier

Status: **proposed**. Split between Lovable (database) and Claude Code (TypeScript, tests, docs).

## Goal
When family donors are not enough, alert eligible **volunteer donors** (men and women, 18–65, consented) as a backup tier, show them on the response board, and include them in the AI calling guide, without exposing volunteers' personal data beyond what staff need.

## Out of scope
Registration forms, logo and visual design. Children are never donors, recipients or guide candidates.

## Facts from the current code
- `bf_escalate` loops only over donors with a pledge to the woman. Steps: 1 SMS to compatible non-backup family donors; 2 voice to those who have not replied; 3 SMS+voice to backup or unknown-group family donors; 4 hand over to the blood bank. Critical requests start at step 3. Target is `units_needed + 1` "coming".
- `donors` has no facility or district. `bf_register_volunteer` stores no facility.
- `donors_read` lets any holder of a non-`blood_bank` role read all volunteer rows across facilities; blood bank cannot read volunteers.
- `bf_data` returns donors only via pledges (all donors for admin), so volunteers never reach the board.
- `callingCandidates` requires a confirmed pledge, so volunteers are excluded from the AI guide.
- Alert replies, stand-down, and fulfilled/cancel notices already work for any donor with an alert row.

## Part A — Database (LOVABLE)
1. **Facility link.** Add `donors.facility_id uuid null references facilities(id)`. `bf_register_volunteer` sets it from `staff_facility()` of the registering user (admin without a facility leaves null). Backfill existing volunteers from `audit_log`/profile where possible. Volunteers with no facility are never alerted.
2. **Escalation.** In `bf_escalate`, steps 1–2 unchanged. At step 3 (including critical requests), after family backup and unknown-group donors, alert volunteers who are all of: `status='active'`, `donor_type='volunteer'`, age 18–65, known group, `call_rank(...)='likely compatible'`, facility in the same `district` as the request's facility, `last_donation_date` null or older than 90 days, **no alert on any other request in the last 24 hours**, and the confirmed "coming" count is still below `units_needed + 1`. Cap volunteers per request at `(units_needed + 1) * 2`. SMS + voice to non-repliers, in the donor's language. Keep the unique alert key, one stand-down message, and notices on fulfilled/cancel for alerted volunteers.
3. **Templates (en + kri, editable in Settings).** New `emergency_volunteer` and `coming_volunteer` kinds. They must **not** contain the woman's name (use "a mother"), must say the blood bank checks the donor first, and that donors are not paid.
4. **RLS and data access.**
   - `donors_read`: volunteer rows visible to admin; to midwives whose facility is in the same district as the volunteer's facility; to blood bank only for volunteers who replied "coming" on a request at the blood bank's facility. No cross-district names or phones.
   - `bf_data`: include a volunteer only when they have an alert on a request the caller can already see.
   - `listVolunteers` (server function) must obey the new policy.
   - Report any other over-permissive access found.
5. **Audit.** Every volunteer alert, reply and stand-down appears in `audit_log` (reuse the `log_alert` trigger path if possible).

### Lovable prompt (paste into the Lovable editor)
```
Wire volunteer donors into emergency alerts as a backup tier. Do not change registration forms, the logo, or the visual design. Children must never be donors, alert recipients, or in the AI guide.

Read first: bf_escalate, bf_data, bf_action, bf_register_volunteer, the donors_read policy.

1. Add donors.facility_id (nullable). bf_register_volunteer sets it from the registering staff member's facility. Backfill from the audit log if possible; volunteers with no facility are never alerted.
2. bf_escalate: steps 1 and 2 stay family-only. At step 3 (including critical requests that start at step 3), after family backup and unknown-group donors, also alert volunteers who are active, 18–65, known group, "likely compatible" by call_rank, in the same district as the delivery facility, not donated in 90 days, with no alert on any other request in the last 24 hours, while confirmed "coming" is below units_needed + 1. Cap volunteers per request at (units_needed + 1) * 2. Keep unique alert keys, one stand-down message, and fulfilled/cancel notices for alerted volunteers. Verify these work for volunteers.
3. Add English and Krio volunteer templates (emergency and coming) without the woman's name ("a mother"), saying the blood bank checks the donor first and donors are not paid. Editable in Settings.
4. Fix donors_read: volunteers visible to admins and to midwives in the same district; blood bank sees a volunteer only after they reply "coming" on a request at their facility. bf_data includes a volunteer only when they have an alert on a request the user can see. listVolunteers must respect this. Tell me about anything else too open.
5. Make sure every volunteer alert, reply and stand-down is recorded in audit_log.
6. Run the full test suite and the simulator end to end with one family donor declining and one volunteer accepting; report results.

Before you build, give me a short plan listing every function, policy, migration and file you will change. Wait for my go-ahead.
```

## Part B — TypeScript (CODE; after the migration lands)
1. `src/lib/donor-ranking.ts` — `callingCandidates` adds volunteers as a **second group** with no pledge needed, same filters (active, known group, 90-day rule, `likely compatible`), only the midwife's district, ranked after all family donors. Add `donor_type` to the pseudonymous payload. Keep `validateRanking` strict (every ID exactly once).
2. `src/lib/donor-ranking.functions.ts` — update model instructions: family donors first; "calling order only, blood bank decides". Keep the response shape (`donor_id`, `explanation`, `backup`) plus a group/type marker for the UI.
3. `src/components/bloodfambul/emergencies.tsx` (and shared components) — "Family" / "Volunteer" chip per donor, separate confirmed counts, and the line "The blood bank screens and decides." Match existing 360px layout and design.
4. `src/lib/bloodfambul.types.ts` — new fields from regenerated `types.ts`.
5. `src/components/bloodfambul/donor-guide.tsx` — show the two groups.
6. Update `docs/DATABASE.md`, `docs/WORKFLOWS.md`, `docs/DECISIONS.md` (mark D10, D11 accepted).

## Part C — Tests
Local (Vitest): candidate selection incl. volunteers and ordering, children never candidates, district filter, 90-day rule, chip and count rendering, strict ranking validation (missing/duplicate/unknown IDs).
Database-level (run via Lovable/simulator; keep as `test.todo` until verified): step-3 timing only, no duplicate messages, 24-hour cool-down, per-request cap, no woman's name in volunteer messages, English and Krio templates, RLS by role and facility/district, stand-down and fulfilled/cancel reach volunteers, end-to-end simulator run (one family decline, one volunteer accept).

## Acceptance criteria
- A volunteer in the same district with a compatible group is alerted only at step 3, once, and only while "coming" is below target.
- A volunteer in another district, with no facility, under cool-down, recently donated, unknown group, or beyond the cap is never alerted.
- A midwife cannot see another district's volunteers; blood bank sees only volunteers who replied "coming" at their facility.
- Volunteer messages never contain the woman's name.
- Response board shows the chip and separate counts; AI guide lists family first, volunteers second, every ID once.
- `bun run lint` and `bun run test` pass; no changes to registration forms, logo or visual design.

## Open questions for the owner
- Cap of `(units + 1) * 2` volunteers: acceptable?
- Should volunteers be contacted by voice at step 3 as well as SMS?
- What if a volunteer's phone is later used in a family registration (same phone = same donor row)?
