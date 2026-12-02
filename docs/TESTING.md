# Testing

Runner: Vitest 4 (`vitest.config.ts`), jsdom, `@testing-library/react`, `fake-indexeddb`. Setup file: `src/test/setup.ts`.

```sh
bun run test            # whole suite
bun run test:watch
```
Last reported baseline in project history: **96 tests passing** (see `roadmap.md`). Re-run to confirm; do not trust this number.

## Existing test files
| File | Covers (from file names; open the file for detail) |
| --- | --- |
| `src/lib/compatibility.test.ts` | red-cell calling rules, 90-day rule |
| `src/lib/donor-ranking.test.ts` | candidate filtering, ranking validation |
| `src/lib/coming-replies.test.ts` | detecting new "coming" replies |
| `src/lib/offline-store.test.ts` | IndexedDB queue and caches |
| `src/test/offline-sync.integration.test.ts` | reconnect sync and duplicate handling |
| `src/test/donor-workflow.integration.test.ts` | donor workflow |
| `src/test/app-routing.test.tsx` | routing smoke test |
| `src/test/offline-fixture.ts`, `setup.ts` | shared fixtures |

## What cannot be unit-tested here
SQL behaviour (RLS, `bf_escalate`, `bf_data`, RPC permission checks) runs in the Lovable Cloud database and is not covered by the local suite. Test it through the Lovable editor/simulator or against a database you control. When you write TypeScript that depends on a pending migration, mark database-dependent tests `test.todo('…')` with a precise description, and list them in `docs/BACKLOG.md`.

## Standards
- Every pure function in `src/lib` gets a test next to it.
- Test safety rules explicitly: children never candidates, withdrawn donors never alerted, no duplicate alerts, one stand-down message, unverified AI output rejected.
- Bilingual messages: test both `en` and `kri` where templates are involved.
- Use the existing fixtures; do not hit the network or real AI in tests.
- A bug fix starts with a failing test.

## Manual checks (phone-sized screen, 360px)
1. Sign in with each demo role.
2. Register a woman with two donors; reply YES/1 in the simulator.
3. Raise a drill emergency as ward midwife; watch the board, the countdown and the "coming" sound.
4. Let it escalate (demo mode: 1/2/3 minutes); confirm blood bank sees the request.
5. Go offline; register a woman; reconnect; confirm sync and no duplicates.
6. Run the AI calling guide; confirm every candidate appears once.

## Known untested or unverified
- Installed-app offline cold start (needs publishing).
- Physical Android sound and vibration.
- Real SMS delivery (not implemented).
- Row-level security matrix across facilities and roles.
