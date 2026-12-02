# Security and privacy

This app handles phone numbers, names, blood groups and pregnancy information. Today it holds **fictional data only** (banner: "DEMO DATA"). Treat every change as if real data were present.

## Access model (who can do what)
| Role | Can | Cannot |
| --- | --- | --- |
| `anc_midwife` | Register women, donors, volunteers, children; view women at own facility; resend/invite donors; AI calling guide | Raise emergencies; see other facilities' women |
| `ward_midwife` | Raise emergencies for women delivering at own facility (consent required); escalate/fulfil/cancel; register volunteers and children; AI calling guide | Register pregnant women |
| `blood_bank` | See open/escalated requests at own facility and donors who replied "coming"; record arrival and tested group | See women, pledges or message logs |
| `admin` | Everything, including users, facilities, settings, message and audit logs, simulator, resume AI | — |

Enforcement is in Postgres: RLS policies plus SECURITY DEFINER RPCs that check `user_roles` and `staff_facility()`. UI hiding is not security.

## Rules for any change
1. Authorization lives in SQL (RLS + RPC checks). Never rely on the client or on a server function alone.
2. Every RPC that mutates data checks the caller's role and facility, and writes `audit_log`.
3. New SECURITY DEFINER functions must `SET search_path=public` and have `REVOKE ... FROM PUBLIC/anon` plus explicit grants (see migration 0002).
4. Never expose phone numbers or names to roles or districts that do not need them. Data sent to the AI is pseudonymous (no names, phones or woman details).
5. Messages to donors who are not family must not reveal the woman's name.
6. Consent is mandatory for women, donors (volunteers) and guardians (children). Withdrawal via STOP must stop all further alerts.
7. Children: contact record only, never donors, never messaged, never in the AI guide.
8. Secrets: never read, print or commit `.env`; `LOVABLE_API_KEY` stays server-side; cron endpoint requires the bearer secret and uses constant-time comparison.
9. Cached offline data is account-scoped, cleared on sign-out; authenticated RPC responses are never cached by the service worker.
10. Staff passwords are created by admins through the service role; never log them.

## Known risks (see DATABASE.md for detail)
- Volunteer name/phone readable across facilities by all non-blood-bank staff (donors_read policy).
- `message_log` stores message bodies and phones in plain text (admin read only).
- Several English-only messages sent to Krio donors.
- No rate limiting on server functions beyond Supabase defaults; no real SMS opt-out handling beyond the STOP keyword in the simulator.
- The public cron route is protected only by the shared secret; rotate it with `LOVABLE_CRON_SECRET_PREVIOUS` support.

## Before real use (production checklist)
- Replace simulator with a provider that supports Sierra Leone, including delivery receipts and opt-out.
- Data-protection review: consent wording, retention periods, who can export data, breach process, local legal requirements.
- Penetration test of RLS with each role from different facilities.
- Backups and restore test.
- Clinical review by the blood bank of every message and the "calling order only" wording.
- Remove demo accounts and fictional seed data.
