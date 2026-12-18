# Scope Guard

Two scopes matter: the skill's own scope and the generated project's scope. Keep both explicit. Ambiguity about scope is a stop condition, not an invitation to guess.

## 1. Skill scope

Project Blueprint is an **initiation and governance** skill for new and existing projects. It:

- runs interactive discovery and records the project brief, including existing design, documents, and code as source of truth (brownfield);
- generates and fills the project documentation suite and the vibe coding pack;
- creates the phase plan, security gates, and consistency/converge checks;
- blocks coding until the user verifies the documents and execution readiness.

It does **not**:

- implement application features or replace the coding workflow;
- replace architecture, security, legal, or compliance review;
- guarantee that a generated project is secure or compliant;
- install third-party skills without explicit user consent;
- operate production systems, rotate real credentials, or run destructive commands.

If the user asks for implementation work, finish Gate 1 first and then continue in the project's normal coding workflow. Do not silently expand the skill's scope.

## 2. Project scope contract

The single agent-facing contract lives in `docs/00-index.md` §1.1 **Scope boundaries**. The BRD §4 and PRD §2 remain the canonical business scope; §1.1 summarizes them for agents and adds execution boundaries.

Fill the contract during Phase 2 and confirm it during Phase 3:

| Boundary | What to write |
|---|---|
| In scope (v1) | Features, users, and outcomes included in the first release |
| Out of scope (v1) | Explicitly excluded features and work |
| Non-goals | Things the project will not try to become, even later |
| Allowed paths | Directories/files the agent may edit without asking |
| Read-only areas | Files the agent may read but not modify (docs, infra, generated files, existing design files, untouched code paths) |
| Forbidden actions | Production access, destructive DB commands, secret changes, force-push, deleting docs, etc. |
| Approved dependencies/services | Libraries, APIs, cloud services, and data stores already approved |
| Data boundaries | PII, sensitive data, retention, and data that must never enter logs or memory |

### Rules

- Only edit paths listed as allowed; treat everything else as read-only.
- Existing design files, reference documents, and untouched code paths are read-only unless the contract lists them as allowed; never redesign or rewrite existing assets without explicit user approval.
- Do not add a dependency, service, data store, or paid resource without explicit user approval.
- Do not access production, run destructive database commands, or change infrastructure outside the active phase.
- Do not weaken or delete tests, acceptance criteria, or security checks to make work pass.
- Do not change the documents to match the code. If they disagree, stop and ask which is correct.
- If a request falls outside the contract, use the change-request protocol below.
- Never store secrets, tokens, credentials, or personal data in the repository, memory, or logs.

## 3. Change-request protocol

When scope changes or a requirement is missing:

1. **Stop.** Do not implement the change yet.
2. **Record** a change request as `CR-xx` in the active phase file (or `docs/00-index.md` §8 for cross-phase changes).
3. **Assess impact:** requirements, design, data model, security, tests, timeline, cost, and rollback.
4. **Ask the user** for a decision: accept, defer, or reject.
5. **Update** the affected documents (BRD/PRD/SRS/SAD/DDD/API/UI/UX/test/deployment), the phase file, and `docs/agents/14-project-memory.md` after approval.
6. **Re-run** clarify, consistency check, and the pre-execution checklist if the change affects execution readiness.

Change-request record:

```markdown
| ID | Date | Request | Impact | Decision | Approved by | Applied in |
|---|---|---|---|---|---|---|
| CR-01 | YYYY-MM-DD | ... | ... | Accepted / Deferred / Rejected | ... | ... |
```

## 4. Scope-creep signals

Stop and ask when you notice:

- a feature or screen that is not in the PRD/SRS or the active phase;
- a refactor, rename, or dependency upgrade unrelated to the phase goal;
- "while I'm here" changes;
- a new service, database, queue, or third-party API;
- tests or acceptance criteria changed to fit the implementation;
- documentation edited to justify code that already exists;
- redesigning or replacing an existing design, design system, or brand without approval;
- rewriting existing working code from scratch without approval;
- a request for production data, credentials, or infrastructure access;
- an attempt to bypass a gate "just this once".

## 5. Pre-execution readiness

Before the first line of code in Phase 4:

1. Complete `docs/checklists/pre-execution.md` with evidence.
2. Confirm the active phase passes the Definition of Ready in `references/phase-planning.md`.
3. Record user confirmation and Gate `G1-14` evidence in `docs/00-index.md` §2.5.
4. Run `bash scripts/preflight.sh <project-dir>` and fix every error.
5. Read `docs/agents/14-project-memory.md` before starting.

The checklist and preflight are not a substitute for user sign-off. The user still confirms the mandatory documents (`G1-11`), the consistency check (`G1-12`), the requirements checklist (`G1-13`), and execution readiness (`G1-14`).
