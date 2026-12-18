# Memory Protocol

Project memory is what makes a project survive across sessions, agents, and handoffs. It is not a chat transcript and not a second copy of the specification. It stores **decisions, lessons, constraints, open questions, and handoffs** that are expensive to rediscover.

The generated file is `docs/agents/14-project-memory.md`. This reference explains how the skill agent fills, maintains, and audits it.

## 1. Principles

1. **Durable over complete.** Store what a future agent needs to make correct decisions, not everything that happened.
2. **Append-only.** Never delete or rewrite accepted decisions and lessons. Supersede or archive them with a date and reason.
3. **Evidence-linked.** Every decision and lesson points to the document, phase, test, incident, or user instruction that proves it.
4. **Separate from the spec.** Requirements live in the project documents; memory records why choices were made and what was learned.
5. **No secrets, no PII.** Never store credentials, tokens, customer data, or personal data. Reference the secret manager location instead.
6. **Small enough to read.** A new agent should be able to read the memory in a few minutes. Compact and archive regularly.

## 2. Read protocol

At the start of every session and every phase, read:

1. `docs/agents/14-project-memory.md` — last handoff, open questions, relevant ADRs/lessons.
2. The active phase file — scope, tasks, acceptance criteria, security checks.
3. `docs/00-index.md` — scope boundaries, sign-off, gates, trackers.
4. Any ADR or known issue referenced by the phase.

Do not start coding from memory alone; the phase file and canonical documents always win on requirements.

## 3. Write triggers

Update memory when any of these happens:

- a phase starts or ends;
- an architectural or product decision is accepted, changed, or superseded;
- the user corrects the agent or changes scope (record a `CR-xx`);
- an incident, failed deploy, or restore drill occurs;
- a lesson changes how future work will be done;
- an open question is resolved or a risk materializes;
- Gate 1, Gate 2, or Gate 3 completes;
- a session ends without finishing the phase (write a handoff).

## 4. Entry types and IDs

| Type | ID | Purpose |
|---|---|---|
| Architecture/decision record | `ADR-001` | Decision, context, options, rationale, consequences, status, evidence |
| Lesson learned | `LL-001` | Trigger, lesson, action taken, where it was applied |
| Known issue | `KI-001` | Current issue, workaround, status, owner |
| Open question / risk | `Q-001`, `R-001` | Owner, due date, status |
| Change request | `CR-001` | Scope change, impact, decision, approval |
| Session handoff | `SH-001` | Date, phase, summary, files, tests, next step, blockers |

Status values:

- ADR: `Proposed`, `Accepted`, `Superseded`, `Rejected`.
- Lesson: `New`, `Applied`, `Retired`.
- Known issue: `Open`, `Mitigated`, `Closed`.
- Question/risk: `Open`, `Resolved`, `Accepted`, `Expired`.

## 5. Quality bar

A good memory entry is:

- **Specific** — names the decision or lesson, not "fixed stuff".
- **Dated** — ISO date (`YYYY-MM-DD`).
- **Owned** — one person/agent responsible.
- **Linked** — phase, document section, test, incident, or user instruction.
- **Consequential** — says what changes because of it.
- **Safe** — no secrets, tokens, PII, or customer data.

Avoid:

- pasting chat transcripts or long logs;
- duplicating the full specification;
- vague lessons ("be careful", "test more");
- decisions without rationale or alternatives;
- open questions without an owner and due date.

## 6. Session handoff format

Write a handoff before ending a session, even if the phase is unfinished:

```markdown
| ID | Date | Phase | Summary | Files / areas | Tests / evidence | Next step | Blockers |
|---|---|---|---|---|---|---|---|
| SH-001 | 2026-12-17 | 02 | Added schema + migrations; login tests failing as expected | `db/migrations/`, `tests/auth/` | `npm test` — 3 failing tests (TDD baseline) | Implement login handler (T-005) | Waiting for SMTP credentials for staging |
```

The next agent should be able to resume from this row plus the phase file.

## 7. Compaction and archive

- Keep the **last 5 session handoffs** in the main table; move older rows to `## Archive` with their original IDs and dates.
- Move `Closed` known issues and `Superseded` ADRs to `## Archive`; keep a one-line pointer in the active table when useful.
- Never delete ADRs or lessons. If a decision is replaced, mark the old one `Superseded` and link the replacement.
- Review memory at the end of every phase and before Gate 2. Archive only after the phase evidence is recorded.
- If the file grows beyond a comfortable read, split by year (`14-project-memory-2026.md`) and link from the main memory file. Do not split before it is necessary.

## 8. Review cadence

| When | Owner | Action |
|---|---|---|
| Start of session | Orchestrator / agent | Read last handoff, open questions, relevant ADRs |
| End of phase | Orchestrator | Write handoff, update decisions/lessons, close questions |
| After incident or user correction | Security / orchestrator | Add lesson, known issue, or ADR; link evidence |
| Before Gate 2 | Orchestrator + user spot-check | Audit memory (`VR-12`), archive stale entries, confirm no secrets |
| After deploy | DevOps | Record deploy result, rollback/restore evidence, next risks |

## 9. Memory health check

- [ ] Last handoff is current (date, phase, next step, blockers).
- [ ] Every accepted ADR has context, options, rationale, consequences, status, and evidence.
- [ ] Every lesson says what changed and where it was applied.
- [ ] Open questions/risks have owners and due dates.
- [ ] Glossary terms match the documents; no conflicting synonyms.
- [ ] Closed/superseded entries are archived, not deleted.
- [ ] No secrets, tokens, PII, or customer data.
- [ ] Memory is consistent with `docs/00-index.md` §6 and the phase tracker.
- [ ] A new agent can resume from memory + active phase file.

## 10. Anti-patterns

- Memory as a diary: long narratives with no decision or action.
- Memory as a spec: duplicating requirements that already have a canonical document.
- Memory as a secret store: credentials, tokens, connection strings.
- Memory as a graveyard: hundreds of open items with no owner or review.
- Memory that lies: entries contradicting the current documents without a supersession note.
