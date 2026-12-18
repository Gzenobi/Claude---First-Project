# Pre-Execution Checklist — {{PROJECT_NAME}}

| Field | Value |
|---|---|
| Active phase | [Fill: phase-NN-slug] |
| Prepared by | [Fill: agent/role] |
| Date | [Fill: YYYY-MM-DD] |
| User confirmation | [Fill: name + date] |
| Gate | G1-14 |

> **Agent-owned, user-confirmed.** Complete this checklist before the first line of code in Phase 4. Mark `[x]` only when the evidence exists. Use `N/A` with a one-line reason for items that do not apply. The user confirms the completed checklist in `docs/00-index.md` §2.5; the AI must never confirm on the user's behalf.

## A. Scope and requirements

- [ ] PRE-001 The v1 in-scope, out-of-scope, and non-goals are written in `docs/00-index.md` §1.1 and match `01-brd.md` §4 / `02-prd.md` §2.
- [ ] PRE-002 Allowed paths, read-only areas (including existing design files and untouched code paths), and forbidden actions are listed in §1.1.
- [ ] PRE-003 The active phase maps to specific `FR-xx` / `NFR-xx` / `US-xx` IDs; no orphan feature work.
- [ ] PRE-004 No unresolved `[NEEDS CLARIFICATION]` marker affects scope, auth, data, money, compliance, retention, or backup/DR.
- [ ] PRE-005 Every new dependency, service, or data store is on the approved list or explicitly approved by the user.

## B. Documents and gates

- [ ] PRE-010 The mandatory pre-coding documents are marked `Verified` in `docs/00-index.md` §2.3 (`G1-11`), `docs/00-index.md` §2.4 Decisions to confirm are initialed by the user, and the verification coverage map (§2.6) has no unexplained `Pending` rows for the active stage.
- [ ] PRE-011 `validate-docs.sh` reports no `ERROR` and the consistency report has zero open CRITICAL/HIGH findings (`G1-12`).
- [ ] PRE-012 The requirements-quality checklist `docs/checklists/requirements.md` is reviewed and signed off (`G1-13`).
- [ ] PRE-013 Security requirements are present in SRS/SAD, not only in the gate checklist.
- [ ] PRE-014 Gate 1 items that apply to this project have evidence; `N/A` items are recorded.
- [ ] PRE-015 If the project has a web UI, the web launch requirements are defined in `docs/09-uiux-spec.md`, `docs/03-srs.md`, and `docs/11-test-plan.md` — page goals/CTAs, contact, forms, privacy policy, SEO/share metadata, analytics, robots/sitemap, compatibility matrix (`G1-15`); otherwise recorded as `N/A — no web UI`.

## C. Phase readiness

- [ ] PRE-020 The active phase file exists and its dependencies are `Done`.
- [ ] PRE-021 Every task uses `T-xxx [P?] [trace] [path]` and has a verification method.
- [ ] PRE-022 Acceptance criteria (`AC-xx`) and security checks (`SC-xx`) are measurable and mapped to tasks.
- [ ] PRE-023 Tests-first order is planned: failing tests exist or are the first task.
- [ ] PRE-024 The test baseline is recorded (current pass/fail state) so regressions are detectable.
- [ ] PRE-025 Rollback/restore steps for this phase are known; no destructive migration without a verified backup.
- [ ] PRE-026 `docs/agents/14-project-memory.md` was read and the last handoff is current.

## D. Environment, secrets, and access

- [ ] PRE-030 `.env` is ignored; `.env.example` lists required variable names without values.
- [ ] PRE-031 Secrets come from the secret manager; no secrets in code, docs, tests, logs, or memory.
- [ ] PRE-032 Staging/development access works; production access is not required for this phase.
- [ ] PRE-033 MFA and least privilege are in place for any account the phase uses.
- [ ] PRE-034 Service accounts are separate from user accounts and scoped to the task.

## E. Evidence, communication, and stop conditions

- [ ] PRE-040 The phase's evidence table is ready (commands, logs, screenshots, links).
- [ ] PRE-041 The user knows the phase goal, scope, and what "done" means.
- [ ] PRE-042 A change-request path is agreed (`CR-xx`), and scope creep will stop the phase.
- [ ] PRE-043 The converge check will run before the phase is marked Done (`references/converge.md`).
- [ ] PRE-044 A session handoff will be written before ending, even if the phase is unfinished.

## Sign-off

| Role | Name | Date | Decision |
|---|---|---|---|
| Agent (prepared) | [Fill] | [Fill] | Prepared |
| User (confirmed) | [Fill] | [Fill] | [Fill: Confirmed / Changes requested] |

Record the user confirmation and evidence link in `docs/00-index.md` §2.5 (`G1-14`). Any unchecked item blocks Phase 4 until it is completed or explicitly waived in §2.4.
