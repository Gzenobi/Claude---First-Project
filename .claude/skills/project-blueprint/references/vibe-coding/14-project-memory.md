# 14 — Project Memory

| Field | Value |
|---|---|
| Project | {{PROJECT_NAME}} |
| Pack | Vibe Coding |
| Version | 0.1 |
| Status | Draft |
| Created | {{DATE}} |
| Used by | All agents |
| Owner | Orchestrator |

## 1. How to use

Project memory keeps decisions, lessons, constraints, open questions, and session handoffs across sessions and agents. It is not a chat transcript and not a second copy of the specification.

- **Start of every session/phase:** read the last session handoff (§9), open questions/risks (§7), due constraints/assumptions (§6), and the ADRs relevant to the active phase.
- **Before ending a session or phase:** append a session handoff (§9) and update any decisions, lessons, issues, or questions you created.
- **Append-only:** never delete or rewrite accepted decisions and lessons. Mark them `Superseded` or move them to Archive (§11) with a date and reason.
- **Evidence first:** every ADR, lesson, and issue links to a document section, phase, test, incident, or user instruction.
- **Never store secrets, tokens, credentials, PII, or customer data here.** Reference the secret manager location instead.
- **Source of truth:** requirements live in `docs/01-brd.md` → `docs/14-drp.md`; status lives in `docs/00-index.md`; if memory conflicts with them, stop and ask which is correct.

## 2. Project invariants and hard rules

| ID | Invariant / hard rule | Source |
|---|---|---|
| INV-01 | [Fill: e.g. backup 3-2-1-1-0, MFA, service vs user accounts, 3NF/BCNF] | `docs/agents/00-project-rules.md` |
| INV-02 | [Fill] | [Fill] |

## 3. Decision log (ADR)

| ID | Date | Status | Decision | Context | Alternatives considered | Rationale | Consequences | Owner | Evidence | Supersedes |
|---|---|---|---|---|---|---|---|---|---|---|
| ADR-001 | {{DATE}} | Accepted | [Fill] | [Fill] | [Fill] | [Fill] | [Fill] | [Fill] | [Fill] | — |
| ADR-002 | | Proposed | [Fill] | [Fill] | [Fill] | [Fill] | [Fill] | [Fill] | [Fill] | |

Status values: `Proposed`, `Accepted`, `Superseded`, `Rejected`. Keep a summary in `docs/00-index.md` §6 and the full record here.

## 4. Lessons learned

| ID | Date | Status | Trigger | Lesson | Action taken | Applied in | Evidence |
|---|---|---|---|---|---|---|---|
| LL-001 | {{DATE}} | New | [Fill: what happened] | [Fill: what to do differently] | [Fill: concrete change] | [Fill: phase/file/workflow] | [Fill: link] |

Status values: `New`, `Applied`, `Retired`.

## 5. Glossary

| Term | Canonical meaning | Avoid / synonyms |
|---|---|---|
| [Fill] | [Fill] | [Fill] |

## 6. Constraints and assumptions

| ID | Type | Statement | Source / owner | Expires / review date | Status |
|---|---|---|---|---|---|
| C-001 | Constraint | [Fill] | [Fill] | [Fill] | Active |
| A-001 | Assumption | [Fill] | [Fill] | [Fill] | Active |

Status values: `Active`, `Expired`, `Invalidated`. Review expired assumptions at every phase end and before Gate 2.

## 7. Open questions and risks

| ID | Type | Question / risk | Impact | Owner | Due | Status | Resolution |
|---|---|---|---|---|---|---|---|
| Q-001 | Question | [Fill] | [Fill] | [Fill] | [Fill] | Open | [Fill] |
| R-001 | Risk | [Fill] | [Fill] | [Fill] | [Fill] | Open | [Fill] |

Status values: `Open`, `Resolved`, `Accepted`, `Expired`.

## 8. Known issues

| ID | Issue | Impact | Workaround | Status | Owner | Evidence |
|---|---|---|---|---|---|---|
| KI-001 | [Fill] | [Fill] | [Fill] | Open | [Fill] | [Fill] |

Status values: `Open`, `Mitigated`, `Closed`.

## 9. Session handoff log

Keep the last 5 handoffs here; move older rows to Archive (§11). Write a handoff before ending any session, even if the phase is unfinished.

| ID | Date | Phase | Summary | Files / areas | Tests / evidence | Next step | Blockers |
|---|---|---|---|---|---|---|---|
| SH-001 | {{DATE}} | — | Initial memory created; documents scaffolded | `docs/` | — | Fill documents and get user sign-off | — |

## 10. Environment and access notes

| Item | Value (no secret values) |
|---|---|
| Staging URL | [Fill] |
| Production URL | [Fill] |
| Secret manager | [Fill: name/location only, no values] |
| Backup location | [Fill: location only, no credentials] |
| On-call contact | [Fill] |

## 11. Archive

Move `Closed` known issues, `Superseded`/`Rejected` ADRs, `Retired` lessons, and older session handoffs here. Never delete them.

| ID | Type | Archived on | Reason | Pointer / replacement |
|---|---|---|---|---|
| — | — | — | — | — |

## 12. Memory health check

Run at the end of every phase and before Gate 2 (`VR-12`). Tick only when true.

- [ ] Last session handoff is current (date, phase, next step, blockers).
- [ ] Every accepted ADR has context, options, rationale, consequences, status, and evidence.
- [ ] Every lesson says what changed and where it was applied.
- [ ] Open questions and risks have owners and due dates.
- [ ] Constraints and assumptions are current; expired ones are marked.
- [ ] Glossary matches the canonical documents; no conflicting terms.
- [ ] Closed/superseded entries are archived, not deleted.
- [ ] No secrets, tokens, PII, or customer data.
- [ ] Memory agrees with `docs/00-index.md` §6 and the phase tracker.
- [ ] A new agent can resume from this file plus the active phase file.

## 13. Rules

- Append, do not rewrite history.
- Link evidence for every decision, lesson, and issue.
- Never store secrets, tokens, credentials, or personal data.
- Update after every phase, incident, user correction, scope change, and before ending a session.
- Review and archive during the converge check and before Gate 2.
