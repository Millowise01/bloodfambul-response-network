# Database (Postgres on Lovable Cloud)

Source of truth: `drizzle/migrations/0000`–`0005` (read only for us; Lovable manages them — see `LOVABLE_WORKFLOW.md`). `drizzle/schema.ts` is empty on purpose. Regenerated TS types are in `src/integrations/supabase/types.ts` (generated; do not edit).

## Roles (`app_role` enum)
`anc_midwife`, `ward_midwife`, `blood_bank`, `admin`. Stored in `user_roles(user_id, role)`. Helpers (SECURITY DEFINER): `has_role(uid, role)`, `staff_facility()` (facility of `auth.uid()`), `can_woman(w)`, `can_request(r)`.

## Tables
| Table | Key columns / notes |
| --- | --- |
| `facilities` | name, `type` (hospital/phu), `district`, `has_blood_bank`. Readable by all staff; writes admin only. |
| `profiles` | id → auth.users, full_name, `facility_id`. Auto-created by trigger `bloodfambul_profile`. |
| `user_roles` | one row per role per user. |
| `women` | `clinic_code` unique, first_name, age 10–65, blood_group/rh (`unknown` allowed), `expected_delivery_date`, `anc_facility_id`, `delivery_facility_id`, `consent_given`, status. Trigger blocks facility transfers by non-admins. |
| `donors` | `phone` unique (E.164), blood_group/rh, `group_source` (self_reported/tested/unknown), `last_donation_date`, `preferred_channel` (sms/voice), `language` (en/kri), `status` (active/withdrawn), `donor_type` (family/volunteer), `sex`, `age` 18–65 (volunteers). **No facility column yet.** |
| `pledges` | woman_id × donor_id unique, `backup` flag, `pledge_status` (pending/confirmed/declined/withdrawn), `eligibility_ok`. |
| `emergency_requests` | woman, facility, `units_needed` 1–4, `status` (open/fulfilled/cancelled/escalated_to_blood_bank), `current_step` 1–4, `is_drill`. Partial unique index: one open request per woman. |
| `alerts` | request × donor × step × channel unique (this is the duplicate-send guard). Trigger `log_alert` writes `message_log`. |
| `replies` | one per request × donor: `coming`/`cannot`, `arrived_at`, `tested_group`, `tested_rh`. |
| `message_log` | simulated SMS/voice in and out. Admin read only. |
| `audit_log` | user_id, action, table_name, record_id. Admin read only. |
| `settings` | single row: `step2_minutes`, `step3_minutes`, `step4_minutes`, `demo_mode`, `sms_provider` (check constraint allows only `'simulator'`), `templates` jsonb overrides (`<kind>_<lang>` keys). |
| `children` | contact record only: guardian name/phone, facility, consent. RLS: admin, or midwives at the same facility. |
| `ai_feature_state` | pauses the AI guide after terminal gateway errors. Service role only. |

Seed data (migration 0000): 3 fictional facilities (all "Western Area Urban"), 12 women, 35 donors, pledges, 3 past drills. Phone numbers are fake (+23299000xxx).

## RPCs (the application's write API)
| Function | Who | Does |
| --- | --- | --- |
| `bf_data()` | any staff | One JSON snapshot scoped by role (women, donors, pledges, requests, alerts, replies, incoming, messages (admin), users (admin), settings). Blood bank gets limited data: open/escalated requests and an `incoming` list of "coming" donors. |
| `bf_action(kind, payload)` | by kind | `view`, `register`, `add_donor`, `resend`, `invite_test`, `invite_donate`, `emergency`, `escalate`, `fulfilled`, `cancel`, `inbound` (simulator, admin), `arrived`, `tested`, `settings`, `facility`, `user_update`. Audited. |
| `bf_register_queued(payload)` | ANC midwife, admin | Idempotent offline-sync registration. Advisory lock on clinic code. Duplicates by clinic code and donor phone. |
| `bf_register_volunteer(payload)` | midwives, admin | Inserts a donor with `donor_type='volunteer'`, sends welcome text, audits. |
| `bf_register_child(payload)` | midwives, admin | Inserts into `children`, guardian consent required, audits. |
| `bf_escalate(rid, force_next)` | service role | Escalation engine (see `WORKFLOWS.md`). |
| `bf_tick()` | service role | Runs `bf_escalate` for every open request. |
| `bf_send`, `bf_template` | service role / internal | Writes simulated messages; template lookup (`settings.templates` first, then built-in English/Krio defaults). |
| `call_rank(wg, wr, dg, dr)` | internal | `likely compatible` / `not compatible` / `unknown`. Not a clinical decision. |

Function access was tightened in migration 0002: internal functions revoked from `anon`/`authenticated`, granted to `service_role`.

## Realtime
`emergency_requests`, `replies`, `pledges`, `message_log` are in the `supabase_realtime` publication.

## Known gaps and risks (verified by reading migrations 0000–0005)
1. **`donors_read` policy is too open for volunteers.** Any user holding a non-`blood_bank` role can read every volunteer row (name, phone) across all facilities and districts. Blood bank staff cannot read volunteers at all. Fix is specified in `docs/tasks/volunteer-backup-tier.md`.
2. **Volunteers have no facility or district**, so district-based matching is impossible until `donors.facility_id` exists.
3. **Volunteers never receive alerts**: `bf_escalate` only loops over donors with pledges to the woman.
4. **`bf_data` hides volunteers** from non-admin staff (it returns donors only via pledges, or all for admins), so a volunteer alert would not render on the response board.
5. **Krio coverage is partial.** Several messages are hardcoded English: the manual `fulfilled`/`cancel` "call has ended" text, `invite_test`/`invite_donate`, STOP and YES/NO reply confirmations, and the "no question waiting" prompts. Templates `pledge`, `emergency`, `eligibility`, `coming`, `standdown`, `volunteer` have Krio versions (migration 0004).
6. **A phone number is unique across all donors.** A family registration with an existing volunteer's phone reuses that donor row (type stays `volunteer`) and adds a pledge. Decide whether that is wanted.
7. **No SMS provider.** `settings.sms_provider` can only be `'simulator'` (check constraint). Real SMS needs a schema change via Lovable.
8. **No record of a volunteer's last donation** unless the blood bank updates `last_donation_date`; the `arrived`/`tested` actions update blood group but this was not seen to set `last_donation_date`.
9. `emergency_requests.is_drill` defaults to `false` in the table but `bf_action('emergency')` defaults it to `true` when omitted. Check the UI sends it explicitly before real use.
10. Inbound replies match the donor's latest open alert by message ordering; ambiguous if a donor has alerts on two open requests (the 24-hour volunteer rule helps for volunteers).

Keep this list current when migrations land.
