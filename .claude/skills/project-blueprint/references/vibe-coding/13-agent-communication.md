# 13 — Agent Communication

| Field | Value |
|---|---|
| Project | {{PROJECT_NAME}} |
| Pack | Vibe Coding |
| Version | 0.1 |
| Status | Draft |
| Created | {{DATE}} |
| Used by | All agents |

## 1. Handoff format

Every task handoff uses this structure:

```markdown
FROM: <agent role>
TO: <agent role>
TASK: <one sentence>
CONTEXT: <links to docs/phase>
FILES: <files or areas to touch>
ACCEPTANCE: <measurable criteria>
EVIDENCE: <what must be returned>
DEADLINE/PRIORITY: <if any>
BLOCKERS: <known blockers>
```

## 2. Response format

```markdown
STATUS: Done / Partial / Blocked
SUMMARY: <2-3 sentences>
EVIDENCE: <links/commands/results>
CHANGES: <files changed>
RISKS: <new risks>
NEXT: <recommended next step>
```

## 3. Rules

- One owner per task. No two agents edit the same files simultaneously.
- State assumptions explicitly; ask when ambiguous.
- Never silently change scope, contracts, or data models.
- Report blockers immediately, not at the end.
- Decisions go to `14-project-memory.md`.
- Use the user's language in user-facing messages.

## 4. Escalation path

1. Agent → Orchestrator
2. Orchestrator → User
3. User decision recorded in memory and tracker

## 5. Conflict resolution

- Code vs docs: docs are the source of truth; stop and ask if they conflict.
- Two designs: architect decides; record the trade-off.
- Test vs deadline: quality wins; escalate to the user if the scope must change.
