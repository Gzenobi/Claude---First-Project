# 15 — Workflow

| Field | Value |
|---|---|
| Project | {{PROJECT_NAME}} |
| Pack | Vibe Coding |
| Version | 0.1 |
| Status | Draft |
| Created | {{DATE}} |
| Used by | Orchestrator, all agents |

## 1. End-to-end flow

```mermaid
flowchart TD
    A[Discovery] --> B[Scaffold]
    B --> C[Project docs + agent pack]
    C --> C2[Clarify + consistency check]
    C2 --> E[Phase plan + roadmap]
    E --> U[User verification sign-off]
    U --> U2[Preflight + G1-14]
    U2 --> F[Gate 1 - design]
    F --> G[Phase loop]
    G --> H[Gate 2 - pre-deploy]
    H --> I[Deploy]
    I --> J[Gate 3 - post-deploy]
    J --> K[Operations + memory]
```

## 2. Phase loop

```mermaid
flowchart LR
    A[Orchestrator picks phase] --> A2[Read memory + preflight]
    A2 --> B[Planner confirms tasks]
    B --> C{Design change?}
    C -- Yes --> D[Architect updates design]
    C -- No --> E[Backend / Frontend implement tests first]
    D --> E
    E --> F[QA tests]
    F --> G[Security review]
    G --> G2[Converge check]
    G2 --> H[Reporter summary + memory handoff]
    H --> I{Acceptance + security pass and Converged?}
    I -- Yes --> J[Update tracker + memory]
    I -- No --> K[Fix or append CT tasks]
    K --> E
```

## 3. Gates

| Gate | When | Owner | Evidence |
|---|---|---|---|
| Gate 1 — Design | Before coding | Architect + Security + User | `docs/00-index.md` (incl. §2 sign-off), consistency report, `docs/checklists/requirements.md`, `docs/checklists/pre-execution.md` (`G1-14`), web launch requirements (`G1-15`) |
| Gate 2 — Pre-deploy | Before deploy | Security + DevOps + User | `docs/12-deployment-plan.md`, per-phase `Converged` verdicts, memory audit (`VR-12`), `docs/checklists/web-launch.md` (`WR-01`) for web UIs |
| Gate 3 — Post-deploy | Before done | DevOps + Security | Runbook + DRP, live web re-check (`PD-09`) |

## 4. User verification gate

Before the phase loop starts, the user must read and verify the mandatory documents listed in `docs/00-index.md` §2:

| When | Documents |
|---|---|
| Before coding | `01-brd.md`, `02-prd.md`, `03-srs.md`, `04-sad.md`, `07-ddd.md`, `08-api-spec.md`, `14-drp.md`, `agents/00-project-rules.md`, `agents/15-workflow.md`, `agents/20-roadmap.md`, and the reviewer checklist `docs/checklists/requirements.md` |
| Before UI phases | `09-uiux-spec.md` |
| Before QA | `11-test-plan.md` |
| Before deploy (Gate 2) | `12-deployment-plan.md` |

Sign-off requires a clean consistency check: `validate-docs.sh` reports no errors and the analysis report has zero open CRITICAL/HIGH findings. Record the user's decision in the sign-off table (`docs/00-index.md` §2.3) and waivers in §2.4. Before Phase 4, complete `docs/checklists/pre-execution.md`, confirm it with the user, and record `G1-14` in §2.5. If changes are requested, update the document, re-run clarify and the consistency check, re-confirm, and re-record. Do not start Phase 4 until the pre-coding documents are marked verified and execution readiness is confirmed.

## 5. Stop conditions

Stop and ask the user when:

- User verification sign-off is missing or a requested change is unresolved
- The pre-execution checklist is incomplete or `G1-14` is not confirmed
- A request falls outside the scope contract (`docs/00-index.md` §1.1)
- Requirements are ambiguous or a critical `[NEEDS CLARIFICATION]` marker is unresolved
- A gate fails
- A destructive action or production access is needed
- Scope or cost grows beyond the plan
- A third-party tool/skill must be installed
- Two agents conflict on the same files
- The converge check reports open CRITICAL/HIGH/MEDIUM gaps that cannot be fixed within the phase

## 6. Per-phase checklist

- [ ] First phase only: user verification sign-off recorded (`docs/00-index.md` §2.3) and Gate 1 passed
- [ ] Pre-execution checklist complete and `G1-14` confirmed
- [ ] Previous phase Done
- [ ] Memory read; last handoff and open questions reviewed
- [ ] Phase file and acceptance criteria read
- [ ] Tasks follow the traceable format (`T-001 [P] [FR-xx] [path] ...`); tests first
- [ ] Tasks assigned with handoff format
- [ ] Implementation complete
- [ ] Tests pass
- [ ] Security checks pass
- [ ] For web UIs: touched pages pass web launch checks (`docs/checklists/web-launch.md`) with evidence, or `N/A — no web UI` is recorded
- [ ] Converge check verdict is `Converged` (gaps fixed or explicitly accepted in writing)
- [ ] Evidence recorded
- [ ] Memory updated with a current session handoff (`SH-xx`)
- [ ] Tracker and memory updated
- [ ] User informed
