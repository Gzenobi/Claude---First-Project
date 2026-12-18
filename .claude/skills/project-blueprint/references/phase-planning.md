# Phase Planning

How to split a project into phases that an AI agent can execute sequentially without losing context, skipping verification, or drifting from the documents.

Align every phase with `docs/agents/20-roadmap.md` and follow the agent loop in `docs/agents/15-workflow.md`.

## Rules

1. **One phase = one shippable slice.** A phase should be completable in roughly 1–3 working days and end in a state that can be tested.
2. **Vertical slices, not layers.** Prefer "login works end to end" over "all models" or "all UI".
3. **Maximum ~7 tasks per phase.** More than that means the phase is too big.
4. **Every phase has acceptance criteria and security checks.** No phase is "just code".
5. **Dependencies are explicit.** A phase starts only when its dependencies are Done.
6. **Order**: foundation → auth → core features → integrations → hardening → deployment → operations.
7. **User sign-off first.** Phase 01 cannot start until the documents required for coding (§2.1) are verified and recorded in `docs/00-index.md` §2.3, Decisions to confirm (§2.4) are initialed, the verification coverage map (§2.6) has no unexplained `Pending` rows for the active stage, and execution readiness is confirmed in §2.5 (`G1-14`). Documents required before later stages (§2.2: `05-hld`, `06-lld`, `09-uiux-spec`, `11-test-plan`, `12-deployment-plan`, `13-operations-runbook`) must be verified before their stage starts.
8. **Definition of Ready before dispatch.** No phase starts until it passes the Definition of Ready below: dependencies Done, scope contract current, phase file complete, test baseline recorded, rollback known, checklist complete, memory read.
9. **Every task is traceable and executable.** A task names its requirement (or acceptance criterion / security check) and the exact file path(s) it touches.
10. **Tests first.** The first task of each story slice writes failing tests; implementation follows. Tests are never optional unless the user explicitly waives them in `docs/00-index.md` §2.4.
11. **MVP first.** P1/MVP story slices come before P2/P3. Demo the slice, then extend.
12. **Converge before Done.** Before a phase is marked Done, run the converge check in `references/converge.md`. Append remaining gaps as `CT-xx` tasks (append-only) and re-check until the verdict is `Converged` or the user explicitly accepts the remaining items in writing.
13. **Existing assets first.** When Round 1C reported existing design, documents, or code, record the as-is baseline (`04-sad.md` §1.1, `09-uiux-spec.md` §9, `11-test-plan.md` §1.1) before planning changes. Existing design files, reference docs, and untouched code paths stay read-only until a phase lists them as allowed; never redesign or rewrite them from scratch without explicit user approval.

## Definition of Ready (per phase)

A phase may start only when every item is true. The planner prepares it; the orchestrator confirms it; the user confirms execution readiness once before Phase 4 (`G1-14`).

- [ ] Previous phase is `Done` (or this is Phase 01 and no dependency exists).
- [ ] `docs/00-index.md` §1.1 scope boundaries are current, and the phase is inside them.
- [ ] Mandatory documents are marked `Verified` in `docs/00-index.md` §2.3; `G1-11`–`G1-13` pass.
- [ ] For projects with a web UI, the web launch requirements are documented (`G1-15`); otherwise `N/A — no web UI` is recorded.
- [ ] `docs/checklists/pre-execution.md` is complete, evidence recorded, and confirmed by the user (`G1-14`).
- [ ] Phase file has goal, scope, traceable tasks, measurable acceptance criteria, and security checks.
- [ ] Tests-first plan and the current test baseline are recorded, so regressions are detectable.
- [ ] Rollback/restore steps are known; no destructive migration without a verified backup.
- [ ] Open questions/risks that block the phase are resolved or explicitly accepted with owner + expiry.
- [ ] `docs/agents/14-project-memory.md` was read and the last session handoff is current.
- [ ] Preflight passes: `bash scripts/preflight.sh .`

## Standard phase order

| Phase | Typical content |
|---|---|
| 01 | Repo setup, CI skeleton, environments, base config, AGENTS.md verified |
| 02 | Database schema and migrations (3NF/BCNF) |
| 03 | Authentication and authorization (MFA-ready, roles, sessions) |
| 04–N | Core features, one vertical slice per phase, P1/MVP first |
| N+1 | Integrations and background jobs |
| N+2 | Hardening: headers, rate limits, dependency audit, secret scan |
| N+3 | Observability: logs, metrics, alerts, audit trail |
| N+4 | Backup implementation and restore drill |
| N+5 | Deployment (Gate 2) and post-deploy verification (Gate 3) |

Adjust to the project, but never move hardening, backup, and observability to "later after launch". For an existing repository (Round 1C reported existing code), replace the Phase 01 repo setup with a baseline-and-gap phase: record the test baseline, map existing code paths into the scope contract, and plan changes on top of what already works.

## Task format

```markdown
- [ ] T-001 [P] [FR-03] [`src/auth/login.ts`, `tests/auth/login.test.ts`] Write failing login tests for valid, invalid, and locked accounts
```

| Part | Meaning |
|---|---|
| `T-001` | Sequential task ID inside the phase. Never renumbered or reused. `CT-xx` is reserved for convergence tasks appended by the converge check. |
| `[P]` | Optional. The task may run in parallel with other `[P]` tasks: different files, no dependency on unfinished tasks. Omit otherwise. |
| `[FR-03]` | Trace tag: at least one of `[BR-xx]`, `[FR-xx]`, `[NFR-xx]`, `[AC-xx]`, `[SC-xx]`. Every task traces back to a requirement, acceptance criterion, or security check. |
| `` `path/file` `` | Exact file path(s) the task touches. If the path is unknown, discover it in an earlier setup task instead of guessing. |
| Description | One observable outcome with the way to verify it (test command, check, or evidence). |

Task groups run in this order: **Setup → Foundational → story slices (P1/MVP first, then P2, P3) → Polish & security**.

- Each group ends with a `Checkpoint:` line naming the command or check that proves the group is done.
- Tests-first order inside each slice: write failing tests → implement → make tests pass → security review.
- If a phase needs more than ~7 tasks, split the phase — do not drop verification.
- Every acceptance criterion and security check maps to at least one task or evidence entry.

## Phase file template

Create `docs/phases/phase-NN-<slug>.md`:

```markdown
# Phase NN — <Name>

| Field | Value |
|---|---|
| Status | Not started |
| Depends on | Phase NN |
| Goal | One sentence describing the shippable outcome |
| Stories / requirements | US1 (P1), FR-01, FR-02 |

## Scope

- In scope: ...
- Out of scope: ...

## Tasks

### Setup

- [ ] T-001 [FR-xx] [`path/to/file`] ...
- [ ] T-002 [P] [FR-xx] [`path/to/other`] ...

Checkpoint: `<command>` passes.

### Foundational

- [ ] T-003 [FR-xx] [`path/to/file`] ...

Checkpoint: `<command>` passes.

### US1 — <story> (P1 — MVP)

- [ ] T-004 [FR-01] [`tests/feature.test.ts`] Write failing acceptance tests for ...
- [ ] T-005 [FR-01] [`src/feature.ts`] Implement ... until T-004 passes.

Checkpoint: `<test command>` passes; demo the slice.

### Polish & security

- [ ] T-00N [SC-01] [`path/to/file`] ...

Checkpoint: all security checks below pass.

## Acceptance criteria

- [ ] AC-01 ... (`FR-xx`)
- [ ] AC-02 ...

## Security checks

- [ ] SC-01 ... (map to the matching `security-gates.md` item when applicable)

## Verification evidence

| Check | Command / evidence | Result |
|---|---|---|
| AC-01 | | |
| SC-01 | | |
| Converge | Verdict: _pending_ | |

## Notes

- Decisions, blockers, follow-ups.

<!-- A "## Convergence" section is appended by references/converge.md only when gaps exist. -->
```

## Tracker protocol

`docs/00-index.md` holds the phase tracker. Update it:

- **Before starting**: set Status to `In progress` and record the start date. For Phase 01, first confirm the user verification sign-off in `docs/00-index.md` §2.3 is complete.
- **After finishing**: run the converge check (`references/converge.md`) first. Set Status to `Done` only when the verdict is `Converged` (or the user explicitly accepted the remaining items in writing), record the completion date, and link the evidence.
- **On block**: set Status to `Blocked` and write the blocker in the phase file.
- Never mark a phase `Done` without passing its acceptance criteria, security checks, and the converge check.

## Definition of Done (per phase)

- [ ] All tasks complete (including any appended `CT-xx` convergence tasks)
- [ ] Acceptance criteria pass
- [ ] Security checks pass
- [ ] Tests run and pass
- [ ] For web UIs: touched pages pass web launch checks (`docs/checklists/web-launch.md`) with evidence, or `N/A — no web UI` is recorded
- [ ] Converge verdict is `Converged`, or remaining items are explicitly accepted by the user in writing (owner + expiry, recorded in `docs/00-index.md` §2.4)
- [ ] Documentation updated (docs that the phase affects)
- [ ] Memory updated: decisions, lessons, open questions, and a current session handoff (`SH-xx`)
- [ ] Tracker updated with evidence
- [ ] User informed and asked to proceed

## Handoff to the next phase

Report in the standard handoff format (`docs/agents/13-agent-communication.md`) and include:

- Phase ID and verdict (`Converged`)
- Tasks completed and convergence tasks appended/closed
- Acceptance criteria and security checks with evidence links
- Files changed and decisions recorded
- Session handoff (`SH-xx`) in `docs/agents/14-project-memory.md`
- Open risks, follow-ups, and the next phase's dependencies

## Scope changes

If scope changes mid-phase, follow the change-request protocol in `references/scope-guard.md`:

1. Stop; do not implement the change yet.
2. Record a `CR-xx` in the phase file (or `docs/00-index.md` §8 for cross-phase changes) and assess impact.
3. Decide with the user: accept, defer, or reject.
4. Update the tracker, the affected documents, and `docs/agents/14-project-memory.md` after approval.
5. Re-run the pre-execution checklist if execution readiness is affected, then continue.
