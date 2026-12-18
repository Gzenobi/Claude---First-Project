# 00 — Project Rules

| Field | Value |
|---|---|
| Project | {{PROJECT_NAME}} |
| Pack | Vibe Coding |
| Version | 0.1 |
| Status | Draft |
| Created | {{DATE}} |
| Source of truth | `docs/00-index.md`, this pack |

## 1. Source of truth

Read in this order before doing anything:

1. `docs/agents/00-project-rules.md` (this file)
2. `docs/00-index.md` — brief, scope boundaries (§1.1), user verification checklist (§2), trackers, gates
3. `docs/agents/14-project-memory.md` — last handoff, open questions, relevant ADRs
4. `docs/01-brd.md` → `docs/14-drp.md` — project documentation
5. `docs/agents/` — roles, workflow, standards
6. `docs/phases/` — the active phase

If code and docs disagree, **stop and ask**. Do not silently pick one.

## 2. User verification gate (before any code)

- No code is written (Phase 4) until the user has read and signed off on the mandatory documents in `docs/00-index.md` §2 and Gate 1 passes.
- Mandatory before coding: `docs/01-brd.md`, `02-prd.md`, `03-srs.md`, `04-sad.md`, `07-ddd.md`, `08-api-spec.md`, `14-drp.md`, this pack's `00-project-rules.md`, `15-workflow.md`, `20-roadmap.md`, and the reviewer checklist `docs/checklists/requirements.md`.
- Mandatory before the related stage: `docs/09-uiux-spec.md` (UI phases), `docs/11-test-plan.md` (QA), `docs/12-deployment-plan.md` (deployment / Gate 2).
- Before sign-off: clarify has resolved every critical `[NEEDS CLARIFICATION]` marker, and the consistency check has zero open CRITICAL/HIGH findings.
- Before the first line of code: complete `docs/checklists/pre-execution.md`, confirm it with the user, and record `G1-14` in `docs/00-index.md` §2.5.
- If the user requests changes, update the document, re-run clarify and the consistency check, re-confirm, and update the sign-off table.
- Never assume approval. Wait for the user's explicit confirmation.

## 3. Scope rules

- The agent-facing scope contract is `docs/00-index.md` §1.1. Read it before editing anything.
- Only edit paths listed as allowed. Treat everything else as read-only.
- Do not add dependencies, services, data stores, or paid resources without explicit approval.
- Do not access production, run destructive database commands, force-push, or change infrastructure outside the active phase.
- Do not change documents to match code, and do not weaken tests, acceptance criteria, or security checks to make work pass.
- Out-of-scope work stops the phase. Record a `CR-xx` in the active phase file (or `docs/00-index.md` §8 for cross-phase changes), assess impact, ask the user, then update the documents, phase file, and memory after approval.
- Never store secrets, tokens, credentials, or personal data in code, docs, tests, logs, or memory.

## 4. Execution rules

- One phase at a time. No parallel phase work.
- Confirm the user verification sign-off and `G1-14` in `docs/00-index.md` §2 before the first phase.
- Run the preflight check before starting a phase: `bash scripts/preflight.sh .` (or the skill's `scripts/preflight.sh <project-dir>`). Fix every error.
- Confirm the active phase passes the Definition of Ready: dependency Done, phase file complete, tests-first plan, test baseline, rollback/restore known, memory read.
- Read the active phase file and its acceptance criteria before coding.
- No scope creep. Record change requests in the phase file and ask the user.
- While filling documents: never guess a critical requirement (auth, sensitive data, money, compliance, retention, backup/DR). Use `[NEEDS CLARIFICATION: <question>]`; mark non-critical defaults as `[ASSUMPTION: <statement>]`.
- Phase tasks use the traceable format `T-001 [P] [FR-xx] [path] ...` (see `04-planner-agent.md`). Tests come before implementation; P1/MVP slices come first.
- Before marking a phase Done, run the converge check (`references/converge.md`): append remaining gaps as `CT-xx` tasks (append-only, never rewrite existing tasks) until the verdict is `Converged`, or the user accepts the remaining items in writing.
- Update `docs/00-index.md` and `docs/agents/14-project-memory.md` after every phase.
- Evidence before "done": tests, logs, screenshots, links.
- Never delete documentation to "clean up".

## 5. Security rules (non-negotiable)

- Backup **3-2-1-1-0**: 3 copies, 2 media, 1 offsite, 1 immutable/offline, **0 restore errors**.
- MFA for privileged accounts, cloud, repos, and backups.
- Production and backup access stay separate (credentials, roles, accounts).
- Service accounts are non-human, least privilege, rotatable; user accounts are separate.
- `.env` and secrets never enter git. Use a secret manager and `.env.example`.
- Database at 3NF/BCNF; document any denormalization.
- No deploy without Gate 2; no "done" without Gate 3.
- Reduce attack surface, harden access, visibility & recovery — every release.

## 6. Code rules

- Follow `17-coding-standard.md` and `18-testing-standard.md`.
- Every change has tests; never disable a failing test to pass.
- No debug code, commented-out blocks, or secrets in logs.
- Parameterized queries only. Validate input server-side.
- Keep commits small and focused; use the commit convention.
- For web UIs, follow `docs/09-uiux-spec.md`: one primary goal per page, specific CTA copy, visible labels, contrast-checked colors, functional alt text, real trust proof, helpful 404, privacy policy links, and metadata/analytics per spec.
- Before deploying a web UI, complete `docs/checklists/web-launch.md` with evidence (`WR-01`); never hardcode generic CTAs, fake proof, light-gray-on-white text, or undisclosed trackers.

## 7. Communication rules

- Use the handoff format in `13-agent-communication.md`.
- Report blockers early; never silently change scope.
- Ask when ambiguous; never invent requirements.
- Write decisions and lessons to `14-project-memory.md`.

## 8. Memory rules

- Read `14-project-memory.md` at the start of every session and phase; start from the last session handoff.
- Append a handoff before ending a session, even if the phase is unfinished.
- Record ADRs, lessons, known issues, constraints, and open questions with IDs, dates, owners, and evidence.
- Append-only: never delete accepted decisions or lessons; mark `Superseded`/`Retired` and archive with a date.
- Never store secrets, tokens, credentials, PII, or customer data in memory.
- Review and archive memory at the end of every phase and before Gate 2 (`VR-12`).

## 9. Definition of Done

- [ ] Acceptance criteria pass
- [ ] Tests pass and new tests added
- [ ] Security checks for the phase pass
- [ ] For web UIs: touched pages pass web launch checks (`docs/checklists/web-launch.md`) with evidence, or `N/A — no web UI` is recorded
- [ ] Converge verdict is `Converged` (no open CRITICAL/HIGH/MEDIUM gaps) or remaining items are explicitly accepted by the user in writing
- [ ] Memory updated with decisions, lessons, and a current session handoff
- [ ] Docs and trackers updated
- [ ] Evidence recorded
- [ ] Reporter summary delivered
- [ ] User informed and asked to proceed

## 10. Stop and escalate when

- The user verification sign-off in `docs/00-index.md` §2 is missing
- The pre-execution checklist is incomplete or `G1-14` is not confirmed
- An unresolved `[NEEDS CLARIFICATION]` marker affects a critical requirement
- A request falls outside the approved scope (§1.1)
- A destructive or irreversible action is required
- Production access or credentials are needed
- A requirement is ambiguous or missing
- A gate fails (including failing applicable web launch items `WR-01`)
- A third-party tool or skill must be installed
- Cost, time, or scope exceeds the agreed plan
