# Vibe Coding Pack — Agent Index (Lean mode)

This folder contains the core agent documents for {{PROJECT_NAME}}. Lean mode ships the working core of the pack: every security gate, user-verification step, and scope rule still applies. The full role, communication, and standards files are added when the project upgrades to the Full blueprint through a `CR-xx` change request.

## Reading order

1. `docs/00-index.md` §1.1 (scope boundaries) and §2 (the user verification checklist the user must sign off on before coding)
2. `00-project-rules.md` — non-negotiable rules for all agents (includes the user verification gate, scope rules, and memory rules)
3. `14-project-memory.md` — read the last session handoff, open questions, and relevant ADRs
4. `15-workflow.md` — the end-to-end loop and gates
5. `20-roadmap.md` — milestones and phase mapping
6. `03-orchestrator.md` — coordination and gates
7. `04-planner-agent.md` — phases and tasks
8. `12-reporter-agent.md` — status reports

## Document map

| File | Purpose | Canonical source |
|---|---|---|
| 00-project-rules.md | Rules for all agents | this pack |
| 03-orchestrator.md | Coordination and gates | this pack |
| 04-planner-agent.md | Phases and tasks | this pack |
| 12-reporter-agent.md | Status reports | this pack |
| 14-project-memory.md | ADRs, lessons, constraints, session handoffs, archive | this pack |
| 15-workflow.md | End-to-end workflow | this pack |
| 20-roadmap.md | Milestones and phases | tracker/phases |

## Status tracker

| # | Document | Status | Owner | Updated |
|---|---|---|---|---|
| 00 | Project rules | Draft | Orchestrator | {{DATE}} |
| 03 | Orchestrator | Draft | Orchestrator | {{DATE}} |
| 04 | Planner agent | Draft | Planner | {{DATE}} |
| 12 | Reporter agent | Draft | Reporter | {{DATE}} |
| 14 | Project memory | Draft | All | {{DATE}} |
| 15 | Workflow | Draft | Orchestrator | {{DATE}} |
| 20 | Roadmap | Draft | Planner | {{DATE}} |

Status values: `Draft`, `In review`, `Approved`, `Outdated`.

## Rules

- Keep this pack consistent with the project documents generated in Lean mode.
- Do not duplicate content that already has a canonical document; link to it.
- Update the status tracker after every phase.
- No coding until the user has verified the mandatory documents in `docs/00-index.md` §2, Gate 1 passes, `docs/checklists/pre-execution.md` is complete, and `G1-14` is confirmed.
- Work only inside the scope contract (`docs/00-index.md` §1.1); out-of-scope work becomes a `CR-xx` change request.
- Read memory before each session/phase and append a session handoff (`SH-xx`) before ending; append-only, evidence-linked, no secrets or PII.
- Does not repeat: the user confirms every `[ASSUMPTION]` and key decision in `docs/00-index.md` §2.4 Decisions to confirm, the verification coverage map (§2.6) shows who verifies each generated file, and `scripts/review-digest.sh` lists markers still waiting for review.
- Resolve critical unknowns with `[NEEDS CLARIFICATION: ...]`; never guess. Before marking a phase Done, run the converge check (`docs/agents/03-orchestrator.md`).
