---
description: Review recent changes for security and privacy problems
---

Review the current branch against `main` (or the changes I name) using `docs/SECURITY_AND_PRIVACY.md`.

Check:
- Authorization enforced in SQL (RLS and RPC checks), not only in the UI or server function.
- New SECURITY DEFINER functions set `search_path` and have explicit grants/revokes.
- No phone numbers or names exposed to roles, facilities or districts that do not need them.
- Donor messages to non-family never contain the woman's name; children never messaged.
- No secrets, `.env` content, or API keys in code, logs or tests; AI payloads stay pseudonymous.
- Offline cache and outbox stay account-scoped and cleared on sign-out; no authenticated RPC cached.
- Both `en` and `kri` message variants exist for any new donor-facing text.

Report findings as: severity, file/line, what could go wrong, suggested fix. Do not edit files unless I ask.
