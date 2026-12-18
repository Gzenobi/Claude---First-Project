# Converge — Close the Gap Between Docs and Code

Run after each phase's implementation (before marking the phase Done), and run a full pass across the codebase before Gate 2. The goal: verify the codebase actually satisfies what the documents and phase file promise, and turn every remaining gap into a traceable task.

**Read-only assessment; append-only output.** The only write is appending a `## Convergence` section to the phase file. Never rewrite, renumber, or delete existing tasks, and never edit application code here.

## Inputs

- Active phase file `docs/phases/phase-NN-*.md` — scope, tasks, acceptance criteria, security checks.
- `docs/03-srs.md` (FR/NFR, acceptance criteria), `docs/07-ddd.md` (entities, constraints), `docs/08-api-spec.md` (endpoints, contracts), `docs/10-tdd.md`, `docs/11-test-plan.md` (`TC-xx`).
- `docs/agents/00-project-rules.md` (hard rules) and `references/security-gates.md`.
- `docs/agents/14-project-memory.md` — accepted decisions, known issues, and open questions that affect the phase.
- The current codebase and test suite.

## Steps

1. **Build the intent inventory.** List every requirement, acceptance criterion, endpoint, entity/field constraint, security check, and test case the phase claims to deliver.
2. **Inspect the current state** (read-only): routes/handlers, validation, migrations/schema, UI screens and states, tests, config. Do not use `git diff` as the source of truth — assess the present state.
3. **Classify each item:** Satisfied / Partial / Missing / Contradicts (code or docs wrong) / Unverifiable (no evidence).
4. **Check hard rules.** Any violation of `references/security-baseline.md` or an open security check is CRITICAL.
5. **Report findings** in chat with a compact table (item, status, severity, evidence).
6. **Append remaining work** to the phase file under `## Convergence` (append-only) using the task format:

   ```markdown
   ## Convergence

   | Run | Date | Result |
   |---|---|---|
   | 1 | YYYY-MM-DD | Not converged — 2 open items |

   - [ ] CT-01 [FR-03] [path/to/file] Description of the gap and the required fix
   - [ ] CT-02 [SC-02] ...
   ```

   Include the evidence needed to close each gap. If there are no gaps, leave the phase file byte-for-byte unchanged and report `Converged`.
7. **Re-check** after the appended tasks are completed. Loop until no open CRITICAL/HIGH/MEDIUM finding remains.
8. **Verdict:**
   - `Converged` — zero open CRITICAL/HIGH/MEDIUM gaps (LOW items logged only).
   - `Not converged` — remaining items appended; the phase stays `In progress`; Gate 2 is blocked.
9. **Docs wrong instead of code?** Do not silently change code or docs. Raise the conflict to the user/architect as a change request (`CR-xx`, see `references/scope-guard.md`) and record it in `docs/agents/14-project-memory.md` and the decision log.

## Severity

| Severity | Meaning |
|---|---|
| CRITICAL | Hard-rule violation, failed security check, or missing must-have acceptance criterion |
| HIGH | Must-have requirement, endpoint, entity, or acceptance criterion missing or only partially implemented |
| MEDIUM | Edge case, non-functional target, or test coverage missing |
| LOW | Cleanup, naming, or minor doc drift |

## Output

- Chat summary: counts by status/severity and the verdict.
- Phase file: `## Convergence` section appended only when gaps exist.
- Update the tracker (`docs/00-index.md` §4) and `docs/agents/14-project-memory.md` per `references/memory-protocol.md`: record decisions, lessons, and known issues discovered here, plus a session handoff (`SH-xx`) when the phase ends.
- Gate 2 evidence: link the final `Converged` run in `docs/12-deployment-plan.md` or the phase file evidence table (`VR-11`); confirm the memory audit (`VR-12`) before deploy.
- Mark the phase Done only when the verdict is `Converged`, or the user explicitly accepts remaining items in writing (owner + expiry).
