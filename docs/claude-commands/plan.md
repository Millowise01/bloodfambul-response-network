---
description: Investigate read-only and produce a plan for a task, then wait for approval
argument-hint: <task description>
---

Task: $ARGUMENTS

1. Read `CLAUDE.md`, `AGENTS.md`, and the relevant files in `docs/` and `docs/tasks/`. Read the code and migrations involved. Do not edit anything.
2. Run `bun install` if needed and `bun run test` to get a baseline.
3. Report: what you found, risks (security, privacy, offline, Krio/English coverage), and which parts need a Lovable database change versus direct code changes.
4. Give a short plan listing every file, function, policy and migration you would touch, plus tests.
5. STOP and wait for my approval before changing any file.
