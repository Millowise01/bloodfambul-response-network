# Workflows

## 1. Registering a pregnant woman (ANC midwife, admin)
1. Midwife opens Register → "Who are you registering?" → Pregnant woman. Consent is mandatory.
2. Woman gets a clinic code; family donors are added with relationship, blood group, Rh, channel (sms/voice) and language (en/kri); `backup` flag optional.
3. Each donor gets a **pledge** text (`pledge` template). Donor replies **YES/NO**; YES triggers the **eligibility** check text (18–65, over 50 kg, well, no donation in 3 months). Reply **1** = eligible, **2** = no. STOP withdraws the donor and all pledges.
4. Only pledges that are `confirmed` and `eligibility_ok = true` count for emergencies.
5. Offline: the form saves to the IndexedDB outbox and syncs through `bf_register_queued` (duplicates by clinic code and normalized donor phone). Status `review` rows stay for manual fix.

Other registration types (same screen): Woman donor, Man donor (volunteers, 18–65, welcome text, appear in "Volunteer donors"), Child (guardian contact only, never alerted).

## 2. Emergency (ward midwife at the delivery facility)
1. Ward midwife presses **NEED BLOOD** on the woman's profile, sets units (1–4) and critical/drill flags. Only the delivery facility's ward midwife, and only if consent is given.
2. `bf_action('emergency')` creates the request (one open request per woman), calls `bf_escalate`, and audits.
3. Target = `units_needed + 1` confirmed "coming" donors.
4. Donors reply **1** (coming within 1 hour) or **2** (cannot). "Coming" donors receive the `coming` template (go to the blood bank, say you are a BloodFambul donor for the woman). The response board shows confirmed/target, countdown to next step, and sound/vibration on new "coming".
5. When confirmed ≥ target the request is **fulfilled** and one stand-down text goes to alerted donors who did not say coming.
6. Blood bank staff record **arrived** and the **tested** group/Rh; the donor's group is updated with `group_source='tested'`.
7. Ward midwife or admin can **escalate now**, mark **fulfilled**, or **cancel**; alerted donors get a "call has ended" text.

## 3. Escalation engine (`bf_escalate`, run by `bf_tick` each minute)
Timing from `settings` (`demo_mode` uses 1/2/3 minutes instead of step2/3/4 minutes; defaults 5/10/20).

| Step | When | Who is contacted |
| --- | --- | --- |
| 1 | on creation | Family donors with confirmed + eligible pledge, `call_rank = likely compatible`, not backup, not donated in 90 days → **SMS** |
| 2 | step 2 time | Same donors who have not replied → **voice** |
| 3 | step 3 time (critical requests start here) | Backup donors and unknown-group donors who have not replied → **SMS + voice** |
| 4 | step 4 time | Status becomes `escalated_to_blood_bank`; blood bank takes over. `bf_tick` stops processing it. |

Guarantees: `alerts` unique key (request, donor, step, channel) prevents duplicate sends; row lock on the request (`FOR UPDATE`); drills prefix messages with "TEST —".

Planned: volunteers as an extra backup tier at step 3 (see `tasks/volunteer-backup-tier.md`).

## 4. Messaging
- Everything goes through `bf_send` into `message_log` (simulator). Admins can open the **Simulator** screen to type donor replies (`bf_action('inbound')`, simulator provider only).
- Templates: `bf_template(kind, lang)` reads `settings.templates` key `<kind>_<lang>` first, then built-in defaults. Placeholders `{name}` (woman's first name) and `{facility}`.
- Languages: `en`, `kri` (Krio). Known English-only messages are listed in `DATABASE.md`.

## 5. AI donor calling guide (`rankDonors`)
1. Midwife or admin enters blood group, Rh, units, urgency (planned/urgent/critical).
2. Server reads `bf_data`, builds candidates with `callingCandidates` (confirmed + eligible pledge, active donor, known group, not donated in 90 days, `likely compatible`).
3. Candidates are pseudonymized (`D1…Dn`, group, Rh, source, backup flag only; no names, phones or woman details) and sent to the Lovable gateway (`openai/gpt-6-astra`) for ordering plus a one-sentence reason (≤160 chars).
4. `validateRanking` rejects any output that is not every ID exactly once; nothing unverified is shown.
5. Terminal gateway errors set `ai_feature_state.blocked`; an admin resumes it with `resumeDonorAI`.
6. The guide is a **calling order only**. Urgency changes priority, never eligibility. The blood bank decides.

## 6. Offline behaviour
- Cached: app shell, last signed-in workspace snapshot, donor lists and `tel:` links on profiles and response board.
- Outbox: registrations only. Sync is automatic when online; failures go to `review`. Cleared on sign-out.
- Never queued: emergencies, escalation, donor messaging.
- Banner "Offline — will sync" with pending counter.

## 7. Administration
Admins manage facilities, users/roles (`createStaff` via service role), settings (timings, demo mode, templates), and can view message log and audit log. Four demo accounts exist (ANC midwife, ward midwife, blood bank, administrator).
