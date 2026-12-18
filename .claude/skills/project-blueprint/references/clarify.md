# Clarify — Ambiguity Scan and Targeted Questions

Run after filling the documents (Phase 2) and before the user verification sign-off. The goal is to remove critical ambiguity — not to interrogate the user about trivia.

## Marker semantics

Use three distinct markers while filling documents:

| Marker | Meaning | Resolved by |
|---|---|---|
| `[Fill: ...]` | Template placeholder — the agent must replace it while writing the document | Agent |
| `[NEEDS CLARIFICATION: <question>]` | A critical requirement is unknown, missing, or contradictory; the agent must **not** guess | User (via clarify questions) |
| `[ASSUMPTION: <statement>]` | A non-critical default the agent chose; the user must confirm or change it | User (initialed in `docs/00-index.md` §2.4 Decisions to confirm) |

**Critical** means it affects auth, authorization, sensitive data, money/payments, compliance, retention/deletion, backup/DR (RTO/RPO), external integrations, anything a security gate depends on, or a conflict between an existing design, architecture document, or codebase and the new requirements.

Rules:

- Never silently guess a critical item — write `[NEEDS CLARIFICATION: ...]` instead.
- For non-critical gaps, choose the most reasonable default and mark it `[ASSUMPTION: ...]`. Copy every assumption and key decision into the table in `docs/00-index.md` §2.4 Decisions to confirm so the user can initial it; run `bash <skill-base-dir>/scripts/review-digest.sh <project-dir>` to list every assumption, open clarification, and unresolved placeholder across the documents.
- When a marker is resolved, replace it with the answer. Record architectural answers in the `docs/00-index.md` decision log and `docs/agents/14-project-memory.md`.
- Before user sign-off, unresolved `[NEEDS CLARIFICATION]` markers must be zero, or the user explicitly waives each one and it is rewritten as `[WAIVED: <reason> — approved by <name> on <date>]` and recorded in `docs/00-index.md` §2.4.

## Ambiguity scan

Load the filled documents (progressive disclosure: `00-index`, `02-prd`, `03-srs`, `04-sad`, `07-ddd`, `08-api-spec`, `09-uiux-spec`, `11-test-plan`, `14-drp`). For each category, mark status **Clear / Partial / Missing** internally (do not dump the raw map unless no questions are needed):

| # | Category | What to check |
|---|---|---|
| 1 | Functional scope and behavior | Core user goals, success criteria, explicit out-of-scope, roles/personas |
| 2 | Domain and data model | Entities, attributes, relationships, identity/uniqueness rules, lifecycle/state transitions, data volume/retention |
| 3 | Interaction and UX flow | Critical journeys, error/empty/loading states, accessibility/localization |
| 4 | Non-functional quality | Performance (latency/throughput), scalability, availability/RTO/RPO, observability, security/privacy, compliance |
| 5 | Integration and external dependencies | External APIs, failure modes, import/export formats, protocol/versioning |
| 6 | Edge cases and failure handling | Negative scenarios, rate limiting/throttling, conflicts/concurrency |
| 7 | Constraints and tradeoffs | Tech constraints from Round 3, rejected alternatives |
| 8 | Terminology and consistency | Canonical glossary terms, synonyms/deprecated terms |
| 9 | Completion signals | Acceptance criteria testability, measurable Definition of Done |
| 10 | Placeholders and vague words | `TODO`, `TBD`, `[Fill]`, `{{...}}`, vague adjectives ("fast", "secure", "robust", "intuitive", "user-friendly") |

## Questions

- Maximum **5 questions per clarify run** (impact × uncertainty ranking). Ask only what materially changes architecture, data model, security, test design, UX, or operations.
- Skip anything already answered in discovery or in the documents; skip wording preferences.
- Use the harness's structured question tool when available, following the portable protocol in `references/question-tools.md`: batches of at most 3 questions per call (for 5 questions, ask 3 then 2), header ≤12 characters, 2–3 options (2–4 for multi-select), recommended option first, free text always allowed. Without a tool, use a numbered list in chat (one message with up to 5 questions).
- Question quality:
  - Write a real interrogative ending in `?`, in plain language, self-contained — never a topic label or ID as the question.
  - Add a one-line "Why it matters" sentence before the options.
  - Recommend one option with a short reason and mark it "(Recommended)".
  - Offer 2–3 mutually exclusive options (2–4 for multi-select); free text is always allowed.
  - Accept "yes" / "recommended" as taking the recommendation.
- Stop when all critical ambiguities are resolved, the user says done, or 5 questions have been asked.
- Write every answer back into the affected documents (replace markers; update the traceability matrix if a requirement was added or changed). If more than 5 items remain, list them in `docs/00-index.md` as open questions and tell the user.

## Output

- Documents updated; no unresolved `[NEEDS CLARIFICATION]` on critical items.
- `docs/00-index.md` §2.4 Decisions to confirm lists every `[ASSUMPTION]` and key decision for the user to initial; the §2.6 verification coverage map reflects who verified each generated file.
- Decisions recorded in `docs/00-index.md` (decision log) and `docs/agents/14-project-memory.md` when architectural.
- If nothing critical is ambiguous, report "No critical ambiguities found" and continue to the consistency check.

## Handoff

Next: run the consistency check (`references/consistency-check.md`), then ask for user verification (`docs/00-index.md` §2).
