<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Keep staff-only screens under the integration-compatible `_authenticated` route gate; public sign-in lives at `/` and `/auth` so there is one home URL.
- Store privileges only in protected `user_roles`, separate from user profiles, to prevent client-edited profile data granting access.
- Use audited, transactional database RPCs behind authenticated server functions for registration and donor messaging; row locks and unique alert keys prevent duplicate calls.
- Use the same red-cell calling rules in the pure TypeScript utility and SQL `call_rank`; neither represents a clinical transfusion decision.
- Keep simulated escalation entirely in SQL and schedule `bf_tick` once per minute, so unpublished demos and closed browsers still advance.
- Use manifest icons from the supplied brand sheet and one guarded offline registration wrapper; never register app-shell workers in editor previews.
- Store offline snapshots, drafts and registration outboxes in account-scoped IndexedDB; clear them on sign-out, retain sync failures for review, and keep Cloud authoritative for saved records.
- Detect coming-reply transitions from shared workspace snapshots and unlock browser audio on staff interaction; baseline existing replies to prevent duplicate sounds on refresh or navigation.
- Keep fixed phone controls above Android safe-area insets with reserved content space and no transformed ancestors; this prevents covered records and off-screen emergency dialogs.
- Sync registrations through the idempotent, audited queued-registration RPC; stable clinic codes and normalized donor phones prevent duplicate women, pledges and messages across retries.
- Use a generated NetworkFirst navigation worker with a revisioned public-shell fallback and precached assets; never cache authenticated RPCs or register the shell worker in dev/preview.
- Offline route access may read only an existing signed-in account's cached workspace; every Cloud action still validates current auth and protected staff roles, and emergency sends are never queued.
- AI donor calling uses server-side Gateway Responses, pseudonymous donor facts and deterministic eligibility/compatibility filters; reject unknown or duplicate model IDs and persist terminal access failures before any new inference.
- Volunteer donors (men/women 18–65, no linked mother) are donors rows with donor_type='volunteer', registered via audited bf_register_volunteer RPC; children may be registered in the separate `children` table (guardian contact only) but never as donors or message recipients.
