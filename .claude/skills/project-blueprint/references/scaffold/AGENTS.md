# AGENTS.md — {{PROJECT_NAME}}

Instructions for AI coding agents working on this repository. Read this first.

## Project overview

[Fill: one paragraph — what this project is, who it serves, and its current state.]

## Source of truth

All planning and design documents live in `docs/`. Read them in order before coding:

1. `docs/00-index.md` — brief, scope boundaries (§1.1), trackers, gates
2. `docs/agents/14-project-memory.md` — last handoff, open questions, relevant ADRs
3. `docs/01-brd.md` → `docs/14-drp.md` — full documentation suite
4. `docs/agents/00-project-rules.md` — rules for every agent
5. `docs/agents/15-workflow.md` — the execution loop and gates
6. `docs/agents/20-roadmap.md` — milestones and phase mapping
7. `docs/phases/` — the active phase and its acceptance criteria
8. `docs/checklists/` — requirements quality, pre-execution readiness, and (for web UIs) web launch checks
9. `docs/design/` — existing design references (mockups, screenshots, tokens, brand guide), when present

If code and docs disagree, stop and ask the user which one is correct. Do not silently pick one.

Existing screen designs, design systems, brand guidelines, architecture documents, and untouched code paths recorded in `docs/00-index.md` §1.1 are source of truth references. Read and follow them; do not redesign, replace, or rewrite them from scratch without explicit user approval.

## Scope boundaries

The agent-facing scope contract is `docs/00-index.md` §1.1. Read it before editing anything.

- Only edit paths listed as allowed. Treat everything else as read-only.
- Do not add dependencies, services, data stores, or paid resources without explicit user approval.
- Do not access production, run destructive database commands, force-push, or change infrastructure outside the active phase.
- Do not change documents to match code, and do not weaken tests, acceptance criteria, or security checks to make work pass.
- Out-of-scope work stops the phase. Record a `CR-xx` in the phase file (or `docs/00-index.md` §8), assess impact, and ask the user before implementing.
- Never store secrets, tokens, credentials, or personal data in the repository, memory, or logs.

## Before you write code

No Phase 4 work starts until:

1. `docs/checklists/pre-execution.md` is complete with evidence and confirmed by the user (`docs/00-index.md` §2.5, `G1-14`).
2. The verification coverage map (`docs/00-index.md` §2.6) has no unexplained `Pending` rows for the active stage, and `docs/00-index.md` §2.4 Decisions to confirm are initialed by the user.
3. The active phase passes the Definition of Ready in `docs/agents/04-planner-agent.md` / `references/phase-planning.md`.
4. `bash scripts/preflight.sh .` passes (or the skill's `scripts/preflight.sh <project-dir>`).
5. You have read the last session handoff in `docs/agents/14-project-memory.md`.

Before ending any session, append a session handoff to `docs/agents/14-project-memory.md`, even if the phase is unfinished.

## Vibe coding pack

`docs/agents/` defines the agent roles, project memory, workflow, and roadmap that apply to this project. Start with `00-project-rules.md` and follow the loop in `15-workflow.md`; `docs/agents/README.md` lists the files included in this project's mode (Lean mode ships the core pack; the full pack adds roles, communication, and standards documents).

## User verification

Before coding starts, the user must read and verify the mandatory documents listed in `docs/00-index.md` §2.1: `docs/00-index.md` (project brief and scope contract §1.1), `docs/01-brd.md`, `02-prd.md`, `03-srs.md`, `04-sad.md`, `07-ddd.md`, `08-api-spec.md`, `10-tdd.md`, `14-drp.md`, the phase plan (`docs/phases/phase-*.md`), and the core agent pack (`docs/agents/00-project-rules.md`, `15-workflow.md`, `20-roadmap.md`). The user also reviews the reviewer-owned checklist `docs/checklists/requirements.md`.

- Do not start coding (Phase 4) until those documents are marked verified in the sign-off table, every assumption/key decision in `docs/00-index.md` §2.4 Decisions to confirm is initialed, the verification coverage map (§2.6) has no unexplained `Pending` rows, the consistency check is clean (zero open CRITICAL/HIGH findings), and execution readiness is confirmed (`docs/00-index.md` §2.5, `G1-14`).
- Before implementation phases, confirm `docs/05-hld.md` and `docs/06-lld.md`; before UI phases, confirm `docs/09-uiux-spec.md`; before QA, confirm `docs/11-test-plan.md`; before deploy, confirm `docs/12-deployment-plan.md` and `docs/13-operations-runbook.md`, and (for web UIs) complete `docs/checklists/web-launch.md` (`WR-01`).
- If the user requests changes, update the documents, re-run clarify and the consistency check, update the coverage map and Decisions to confirm, and re-confirm.
- Never assume approval; wait for the user's explicit confirmation.

## Document markers

- Replace every `[Fill: ...]` template placeholder while filling the documents.
- Never guess a critical requirement (auth, sensitive data, money, compliance, retention, backup/DR): write `[NEEDS CLARIFICATION: <question>]` and ask the user.
- Mark non-critical defaults as `[ASSUMPTION: <statement>]`, list every one in `docs/00-index.md` §2.4 Decisions to confirm, and get the user's initials before sign-off. Use `scripts/review-digest.sh <project-dir>` (when available) to list them all.
- Waived items are rewritten as `[WAIVED: ...]` and recorded in `docs/00-index.md` §2.4.

## Workflow rules

- Execute **one phase at a time**, in order. Start only when the previous phase is Done.
- Before coding: run the preflight, read the active phase file and its acceptance criteria, and read the last memory handoff. Tasks use the traceable format `T-001 [P] [FR-xx] [path] ...`; tests first; P1/MVP slices first.
- After coding: run tests, record evidence (including `docs/checklists/web-launch.md` rows for web UI changes), update the phase file and `docs/00-index.md`.
- Before marking a phase Done, run the converge check: append remaining gaps as `CT-xx` tasks (append-only) until the verdict is `Converged` or the user accepts the remaining items in writing.
- Before ending a session: append a session handoff (`SH-xx`) and update decisions, lessons, issues, and open questions in project memory.
- Do not mark work done without passing acceptance criteria, security checks, the converge check (web launch checks for web UIs), and a current memory handoff.
- Ask before expanding scope.

## Web UI launch rules (when this project has a web UI)

- One primary goal and one specific primary CTA per page (`docs/09-uiux-spec.md` §4); no generic "Mulai" / "Pelajari Lagi" labels.
- Test mobile on a real phone: menus not clipped, touch targets ≥ 44×44 px, no horizontal scroll, text readable; record device and browser versions.
- Keep contrast WCAG 2.2 AA (no light-gray text on white), give informative images functional alt text, and make the 404 page helpful (home, search if available, contact/CTA).
- Contact channel in header, footer, and near the primary CTA; use only real social proof with recorded sources.
- Forms: minimal fields, required markers, visible labels, specific error messages, and a confirmation with response time + next step; link the privacy policy near forms.
- Every page has a unique `<Page> | <Brand>` title, meta description, Open Graph image where public, and favicon.
- Staging sends `noindex`; production does not block important pages; sitemap lists only indexable URLs and is submitted to Search Console.
- Analytics live before launch, tracking CTA/form conversion events, consistent with the privacy policy and consent.
- Before deploy, complete `docs/checklists/web-launch.md` with evidence (`WL-01`–`WL-20`, `WR-01`); failing applicable items block deployment. Mark `N/A — no web UI` only for projects without a browser UI.

## Security rules (non-negotiable)

- Never commit `.env` or secrets. Use `.env.example` and a secret manager.
- MFA for privileged accounts; service and user accounts stay separate.
- Least privilege for every role and service account.
- No deploy without Gate 2 in `docs/12-deployment-plan.md` / `references/security-gates.md`.
- Backups follow 3-2-1-1-0; restore drills must pass with 0 errors.
- Keep the database at 3NF/BCNF; document any denormalization.
- Log security-relevant events; never log secrets or PII.

## Commands

| Task | Command |
|---|---|
| Install | [Fill] |
| Dev server | [Fill] |
| Test | [Fill] |
| Lint / typecheck | [Fill] |
| Build | [Fill] |
| Deploy | [Fill] |

## Conventions

- Language / stack: [Fill]
- Code style and formatter: [Fill]
- Commit messages: [Fill]
- Branch strategy: [Fill]
- PR rules: [Fill]

## Do not

- Do not edit `docs/00-index.md` history rows; append new ones.
- Do not delete documentation to "clean up".
- Do not run destructive database commands without a verified backup.
- Do not write code outside the scope contract or start Phase 4 without `G1-14`.
- Do not redesign or replace an existing design, design system, or brand, or rewrite existing code from scratch, without explicit user approval.
- Do not deploy a web UI while applicable `docs/checklists/web-launch.md` items fail (`WR-01`).
- Do not store secrets, tokens, credentials, PII, or customer data in project memory.
