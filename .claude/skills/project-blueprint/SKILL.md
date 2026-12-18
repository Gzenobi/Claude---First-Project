---
name: Project Blueprint
description: Bootstrap a new software project or extend an existing one with a complete documentation suite (BRD, PRD, SRS, SAD, HLD, LLD, DDD/ERD, API spec, UI/UX spec, TDD, test plan, deployment plan, operations runbook, DRP), an AGENTS.md, a vibe-coding agent pack (orchestrator, planner, architect, backend, frontend, QA, debug, security, DevOps, reporter, workflow, standards, roadmap), and a sequential phase plan with mandatory security gates (3-2-1-1-0 backups, MFA, separated service/user accounts, secrets hygiene, reduce attack surface, harden access, visibility & recovery). Use when starting a new project or repository, extending an existing repository, starting from an existing screen design, design system, brand, or architecture documents (brownfield), generating project documentation, planning development phases, setting up agent workflows for vibe coding, or verifying deploy readiness. Gunakan juga saat memulai proyek baru atau mengembangkan proyek yang sudah ada (desain, design system, brand, dokumen arsitektur, atau repo sudah tersedia), membuat PRD/ERD/arsitektur, atau menyiapkan inisialisasi proyek.
---

# Project Blueprint

Turn a project idea into a documented, secure, sequentially executable plan before code is written.

## When to use

- Starting a new project or repository, or extending an existing one (web app, API, mobile, CLI, data).
- The project already has a screen design, mockup, design system, brand guideline, architecture documents, or an existing codebase (brownfield) that must be documented and extended instead of rebuilt.
- The user asks for BRD, PRD, SRS, SAD, HLD, LLD, DDD, ERD, API spec, UI/UX spec, TDD, test plan, deployment plan, operations runbook, or DRP.
- The user asks to break development into phases or to execute a phase plan.
- The user asks to verify deploy readiness or the security posture of a project.

Project modes: **Full blueprint** is the default (14 project documents + index, 21-document agent pack + index, full discovery). **Lean mode** is the preset for small or solo projects (core documents + core agent pack, skipped documents tracked as `N/A`, skipped optional rounds recorded with defaults, all security gates and user verification still mandatory). **Custom subset** generates only the documents the user explicitly asks for and marks the rest `N/A` in `docs/00-index.md` (security-relevant documents and all gates stay mandatory unless the user explicitly accepts the risk in `00-index.md` §2.4). The mode is chosen in discovery Round 0.

## Hard rules (never bypass)

1. **Backup 3-2-1-1-0**: at least 3 copies of data, 2 different media types, 1 offsite, 1 immutable or offline, and **0 errors** in the latest restore test.
2. **Separate access**: production and backup must use different credentials, roles, and accounts. One key must never control both.
3. **MFA everywhere**: privileged accounts, cloud consoles, repository hosting, and backup systems require MFA/2FA.
4. **Accounts**: service accounts are non-human, least-privilege, and rotatable. User accounts are separate. No shared logins.
5. **Secrets**: `.env` and secrets never enter git. Use a secret manager, keep `.env.example`, and run secret scanning in CI.
6. **Database**: normalize to 3NF minimum (BCNF where practical). Any denormalization must be documented with a reason.
7. **Security gates**: no deploy until Gate 2 in `references/security-gates.md` passes. No "done" until Gate 3 passes. These gates apply in every project mode (Full, Lean, and Custom subset).
8. **Sequential phases**: execute one phase at a time, verify it, update the tracker, then continue.
9. **Optional integrations are opt-in**: ask via the interactive question tool (or its plain-text fallback) in discovery Round 4, following `references/question-tools.md`, install third-party skills (`ui-ux-pro-max`, `security-audit`) only on an explicit "yes", and never modify third-party skill files. When screen designs or a design system/brand already exist, recommend `No, skip` for `ui-ux-pro-max`; if installed anyway, use it only for UX, accessibility, and stack guidance — never to replace the existing visual design.
10. **User verifies before coding**: after the documents are filled (and the phase plan is ready), present the mandatory verification list in `docs/00-index.md` §2 (with the verification coverage map §2.6) and wait for the user's explicit sign-off. Never start Phase 4 or a related stage without the documents required for that stage verified in §2.3, the coverage map updated, and Decisions to confirm (§2.4) initialed.
11. **No silent guessing**: while filling documents, mark critical unknowns (auth, sensitive data, money, compliance, retention, backup/DR) with `[NEEDS CLARIFICATION: <question>]` and non-critical defaults with `[ASSUMPTION: <statement>]`. List every assumption and key decision in `docs/00-index.md` §2.4 Decisions to confirm for the user's initials, and run `scripts/review-digest.sh` to surface them all. Resolve clarifications before user sign-off; never guess a critical requirement.
12. **Scope guard**: the agent-facing scope contract lives in `docs/00-index.md` §1.1 (allowed paths, forbidden actions, approved dependencies). No code outside the approved scope; out-of-scope work becomes a `CR-xx` change request that needs user approval. See `references/scope-guard.md`.
13. **Execution readiness**: no Phase 4 work until `docs/checklists/pre-execution.md` is complete with evidence, the active phase passes the Definition of Ready, the preflight passes, and the user confirms `G1-14`. A checklist is not a substitute for user sign-off.
14. **Project memory**: read `docs/agents/14-project-memory.md` at the start of every session/phase and write a session handoff before ending one. Append-only, evidence-linked, no secrets or PII. See `references/memory-protocol.md`.
15. **Web launch readiness (projects with a web UI)**: define page goals/CTAs, contact, forms, privacy policy, SEO/share metadata, analytics, and compatibility requirements in the docs (`G1-15`), then pass `docs/checklists/web-launch.md` (`WL-01`–`WL-20`) with evidence before deploy (`WR-01`) and re-check live items after deploy (`PD-09`). Failing applicable items block deployment. Projects without a web UI record `N/A — no web UI`. See `references/checklists/web-launch.md`.
16. **Existing assets are source of truth**: when a design, design system/brand, architecture document, or repository already exists, read it and record it before proposing changes. Existing design files, reference documents, and untouched code paths are read-only unless the scope contract allows edits. Never redesign, overwrite, or rewrite existing assets from scratch without the user's explicit approval; record conflicts, accessibility problems, and undocumented parts as findings or `[NEEDS CLARIFICATION]`, not silent changes.

## Workflow

### Phase 0 — Discovery

Ask, do not assume. Use the question bank and option lists in `references/discovery.md`.

**How to ask**: use the harness's structured question tool when available (OpenCode `question`, Claude Code `AskUserQuestion`, Codex `request_user_input`, Antigravity `ask_question`, Gemini CLI `ask_user`, GitHub Copilot `askQuestions`, Cursor `AskQuestion`, or another multiple-choice prompt) so questions appear as selectable options with a free-text answer always available. Follow the portable contract in `references/question-tools.md`: at most 3 questions per call, header ≤12 characters, 2–3 options (2–4 for multi-select), recommended option first. `references/discovery.md` already splits the rounds into batches of at most 3 questions (Rounds 1A–5D; Rounds 5C–5D cover web visibility, conversion, contact, and analytics and are asked only for projects with a web UI), translated into the user's language; wait for each batch before sending the next. If the tool is missing, disabled, fails, or returns an auto-skipped answer, ask the same batch as a plain-text numbered list. Tell the user once at the start, in their language, that they can reply `default` for the recommended options in the current round or `default for the rest` for all remaining rounds (for Indonesian: `default` / `default untuk sisanya`; `rekomendasi` is also accepted); questions without a recommended option (for example existing design/docs/code, sensitive data, compliance, timeline, or deploy target) still need an explicit answer.

Round 0 asks for the **project mode** first (1 question, header `Mode`): `Full blueprint (Recommended)`, `Lean mode`, or `Custom subset`. If the user already wrote "lean mode" / "mode lean" or asked for specific documents in their first message, skip Q0.1 and use that mode; confirm it in the summary. For a clearly small or solo project, follow the small-project variant in `references/discovery.md` Round 0: move `Lean mode` first and mark it `(Recommended)` so the generated documents are realistically read in full. Record the mode in the Project brief (`Project mode`). `default` selects the recommended option. See `references/discovery.md` Round 0 for what Lean mode skips and which defaults it records; never let a mode weaken a security gate or skip user verification.

Round 1C asks what already exists — design or brand assets, documents or architecture, and code or repository. None of those questions has a recommended option, so ask them explicitly. When assets exist, ask the user for links, exports, or file paths before Round 2; record the sources in the Project brief (`Design source`, `Existing docs & code`) and in `09-uiux-spec.md` §9. Treat them as source of truth: read them before asking questions they already answer, confirm the summary with the user, copy shared local design references into `docs/design/` only with consent, and never commit secrets, customer data, or PII.

In Round 4 (after the tech stack rounds, before delivery), ask in one call (2 questions) whether to install and use the optional `ui-ux-pro-max` (only if the project has a UI) and `security-audit` skills — see `references/integrations.md`. If screen designs or a design system/brand already exist, present Q4.1 with the existing-design variant from `references/discovery.md` (`No, skip` recommended; `ui-ux-pro-max` must never replace the existing visual design). Install only when the user agrees, then record the choices in the "Integrations" table of `docs/00-index.md`.

Confirm: project mode, business goals, users, features, sensitive data, scale, timeline, deploy target, compliance, integrations, **existing assets** (design, documents/architecture, code/repository — or none), **tech stack** (frontend, backend, database, hosting, CI/CD, auth), and for web UIs the web visibility, primary conversion goal, contact channel, and analytics choice.

Do not scaffold until the user answers or explicitly accepts proposed defaults. Record the answers in the "Project brief" section of `docs/00-index.md` and the as-is baseline sections (`04-sad.md` §1.1, `09-uiux-spec.md` §9, `11-test-plan.md` §1.1).

### Phase 1 — Scaffold

Run the scaffold script from the skill base directory (the base directory is provided when this skill loads):

```sh
bash <skill-base-dir>/scripts/scaffold.sh <project-dir> "<Project Name>"
# Lean mode:
bash <skill-base-dir>/scripts/scaffold.sh <project-dir> "<Project Name>" --mode lean
```

This creates `docs/` with 15 templates, `docs/agents/` with the vibe coding pack, `docs/checklists/requirements.md`, `docs/checklists/pre-execution.md`, `docs/checklists/web-launch.md`, `docs/design/` (optional existing-design references), `README.md`, `AGENTS.md`, `.env.example`, and `.gitignore`.

**Lean mode (`--mode lean`)**: creates only the core documents (`00-index`, `01-brd`, `02-prd`, `03-srs`, `04-sad`, `07-ddd`, `08-api-spec`, `09-uiux-spec`, `11-test-plan`, `12-deployment-plan`, `14-drp`; the API/UI specs stay conditional) and the core agent pack (`README`, `00-project-rules`, `03-orchestrator`, `04-planner-agent`, `12-reporter-agent`, `14-project-memory`, `15-workflow`, `20-roadmap`). It sets `Project mode` to `Lean mode` in `00-index.md` and marks `05-hld`, `06-lld`, `10-tdd`, and `13-operations-runbook` `N/A` in the tracker. `validate-docs.sh` reads the mode from `00-index.md` and requires only the documents the mode generates. Security gates, checklists, and user verification are unchanged. Upgrading later to the Full blueprint is a `CR-xx` change request that adds the skipped documents.

**Custom subset**: ask which documents the user wants, run the default scaffold, delete the unfilled template files the user excluded, and mark their tracker rows `N/A` in `docs/00-index.md`. Security-relevant documents and all gates stay mandatory unless the user explicitly accepts the risk in `docs/00-index.md` §2.4.

**Existing repository (brownfield)**: run the scaffold from the existing repository root. Existing files are skipped by default and never overwritten; `FORCE=1` overwrites them, so use it only with the user's explicit approval. Map existing documents into the blueprint structure instead of duplicating them, keep existing design references in `docs/design/` or link them from `09-uiux-spec.md` §9, and preserve the project's existing README and agent instructions.

**Language**: write documents in the user's working language. Template headings are canonical English; translate headings when writing in another language. Keep document codes (BRD, PRD, ...) and filenames unchanged.

### Phase 2 — Fill documents

Complete every generated template in `references/document-templates/` inside the project's `docs/` folder, in order: `00-index` → `01-brd` → ... → `14-drp` (Lean mode and Custom subset: only the generated documents; documents marked `N/A` in the tracker are skipped).

Then complete the vibe coding pack in `docs/agents/` using `references/vibe-coding/`, in reading order: `00-project-rules` → `15-workflow` → `01-system-overview` → `20-roadmap` → role docs `03`–`12` → standards `16`–`18` → `14-project-memory`.

Rules:

- Never silently guess a critical requirement. Use the markers from `references/clarify.md`: `[Fill: ...]` (template placeholder to replace), `[NEEDS CLARIFICATION: <question>]` (critical unknown — ask the user, do not guess), `[ASSUMPTION: <statement>]` (non-critical default for the user to confirm).
- No `[Fill: ...]` placeholders left behind when Phase 2 is done.
- Cross-reference related documents and keep IDs consistent (`BR-01`, `FR-01`, `TC-01`, ...).
- DDD must include the ERD (Mermaid) and the normalization rationale.
- SAD must map the 3-2-1-1-0 backup architecture.
- DRP must include a step-by-step restore procedure and a test schedule.
- Security requirements belong in SRS and SAD, not only in the gate checklist.
- The 14 project documents remain the canonical source. `docs/agents/02-architecture.md` and `docs/agents/19-deployment.md` are indexes/pointers to the canonical docs — do not duplicate their content.
- Keep `docs/agents/` consistent with the project docs and fill its status tracker.
- Fill `docs/00-index.md` §1.1 scope boundaries from the BRD/PRD and the discovery answers, and create the initial entries in `docs/agents/14-project-memory.md` (project invariants, first ADRs, existing-asset sources and baseline test result, glossary, constraints, initial handoff) following `references/memory-protocol.md`.
- List every `[ASSUMPTION: ...]` and every key non-obvious decision in `docs/00-index.md` §2.4 Decisions to confirm for the user's initials, and update the §2.6 verification coverage map for generated files (`User`, `Agent`, `Validator`, or `N/A — lean mode`).
- **Existing design (source of truth):** if Round 1C reports screen designs or a design system/brand, read the sources listed in `09-uiux-spec.md` §9 and extract them instead of inventing: tokens, typography, spacing, components, and brand assets go into §10–§14 with the source recorded; reuse existing components and tokens. Do not redesign, restyle, or replace the existing design without explicit user approval. Measure contrast and accessibility as found; record failures and gaps as findings with an owner in §17 or as `[NEEDS CLARIFICATION]` — not silent fixes.
- **Existing docs, architecture, and code:** fill `04-sad.md` §1.1 (as-is baseline) from the sources, record the current stack and components, existing ERD/schema (`07-ddd.md`), existing API contracts (`08-api-spec.md`), and the baseline test/build result (`11-test-plan.md` §1.1). Mark new or changed parts as to-be, list conflicts or undocumented parts as `[NEEDS CLARIFICATION]`, and list existing paths in the scope contract (`00-index.md` §1.1) as read-only unless the active phase edits them. Do not rewrite working code, schemas, or docs from scratch without explicit approval.
- If `ui-ux-pro-max` is enabled, load it and use its design-system and UX guidance to fill `09-uiux-spec.md` (record tokens/styles and link any persisted `design-system/` files). If the project already has a design or brand, use it only for UX, accessibility, and stack guidance and keep the existing design as source of truth. If it is not enabled, fill the template from the project brief and existing design sources only.
- For web UIs, fill `09-uiux-spec.md` §4–§6 and §10–§15 (page goals/CTAs, contact and trust proof, forms and confirmation, contrast, mobile real-device rules, SEO/share metadata, analytics), `02-prd.md` §10 (conversion goal, contact channels, social proof sources), `03-srs.md` NFR-13–NFR-16, `11-test-plan.md` §9 (compatibility matrix and web launch tests), and `12-deployment-plan.md` §10 from the discovery answers. Otherwise record `N/A — no web UI`.

### Phase 2.5 — Clarify and consistency check

Run both before asking the user to verify anything:

1. **Clarify** — follow `references/clarify.md`. Scan the filled documents for ambiguity, ask at most 5 high-impact questions (in batches of at most 3, using the portable protocol in `references/question-tools.md`), write the answers back into the documents, and resolve every critical `[NEEDS CLARIFICATION]` marker. Waived items are rewritten as `[WAIVED: ...]` and recorded in `docs/00-index.md` §2.4. List every remaining `[ASSUMPTION]` and key decision in §2.4 Decisions to confirm for the user's initials.
2. **Consistency check** — follow `references/consistency-check.md` and run the deterministic validator and review digest first:

   ```sh
   bash <skill-base-dir>/scripts/validate-docs.sh <project-dir>
   bash <skill-base-dir>/scripts/review-digest.sh <project-dir>
   ```

   Fix CRITICAL/HIGH findings (with user approval) and rerun until the validator reports no `ERROR` and the report has zero open CRITICAL/HIGH findings. Every `[ASSUMPTION]` printed by the digest must be listed in §2.4 Decisions to confirm. Record the report path as Gate 1 evidence (`G1-12`).
3. Ask the user to review the reviewer-owned checklist `docs/checklists/requirements.md` (`G1-13`). The AI must never tick reviewer checkboxes.
4. Fill `docs/00-index.md` §2.6 Verification coverage map: every generated file, who verifies it (`User`, `Agent`, `Validator`, or `N/A — lean mode`), and when; no row required for coding may stay `Pending` when sign-off is requested.

### Phase 3 — Phase plan

Follow `references/phase-planning.md`. Create `docs/phases/phase-NN-<name>.md` files, each with scope, tasks, acceptance criteria, security checks, and dependencies. Use the traceable task format (`T-001 [P] [FR-xx] [path] ...`), tests first, checkpoints per group, and MVP (P1) slices first. Fill the trackers in `docs/00-index.md` and `docs/agents/20-roadmap.md`; the roadmap and phase files must agree.

#### User verification (blocking before coding)

When the documents and phase plan are ready, stop and ask the user to read and verify the mandatory list in `docs/00-index.md` §2:

- Before coding (§2.1): `00-index.md` (project brief and scope contract §1.1), `01-brd.md`, `02-prd.md`, `03-srs.md`, `04-sad.md`, `07-ddd.md`, `08-api-spec.md`, `10-tdd.md`, `14-drp.md`, the phase plan (`docs/phases/phase-*.md`), the core agent pack (`docs/agents/00-project-rules.md`, `15-workflow.md`, `20-roadmap.md`), and the requirements-quality checklist `docs/checklists/requirements.md`.
- Before the related stage (§2.2): `05-hld.md` and `06-lld.md` (before implementation phases), `09-uiux-spec.md` (before UI phases), `11-test-plan.md` (before QA), `12-deployment-plan.md` and `13-operations-runbook.md` (before deployment / Gate 2), and `docs/checklists/web-launch.md` (before deployment for projects with a web UI; `N/A — no web UI` otherwise).

Confirm the consistency check is clean first. Present the list with a one-line reason per document, share the review digest (`scripts/review-digest.sh`) so every `[ASSUMPTION]` and key decision is visible, and ask the user to initial §2.4 Decisions to confirm. Wait for the user's explicit confirmation, and record the sign-off in `docs/00-index.md` §2.3 (waivers and resolved clarifications in §2.4). Update every relevant row of the verification coverage map (§2.6) to `Verified`, `Agent-checked`, or `N/A — lean mode`; no unexplained `Pending` row required for coding may remain. If the user requests changes, update the documents, rerun clarify/consistency checks, refresh the coverage map and Decisions to confirm, and re-confirm. Do not start Phase 4 until the required documents are marked verified, Decisions to confirm are initialed, and Gate 1 passes. Verify §2.2 documents before starting their stage (for example `05-hld.md`/`06-lld.md` before implementation phases, `12-deployment-plan.md`/`13-operations-runbook.md` before deploy).

Then complete execution readiness:

1. Fill `docs/checklists/pre-execution.md` with evidence for the active phase (mark `N/A` with a reason only when an item truly does not apply).
2. Confirm the phase passes the Definition of Ready in `references/phase-planning.md` (dependencies, tests-first plan, test baseline, rollback, memory read).
3. Run `bash <skill-base-dir>/scripts/preflight.sh <project-dir>` and fix every `ERROR`.
4. Ask the user to confirm the completed checklist and record it in `docs/00-index.md` §2.5 (`G1-14`).

### Phase 4 — Sequential execution

- Before dispatching the first task: run the preflight, read `docs/agents/14-project-memory.md` (last handoff, open questions, relevant ADRs), and confirm the active phase's Definition of Ready.
- Execute exactly one phase per iteration, following the agent roles in `docs/agents/03-orchestrator.md` and the loop in `docs/agents/15-workflow.md`.
- Start only when the previous phase is Done, the plan's acceptance criteria pass, the user verification checklist in `docs/00-index.md` §2.1–§2.2 is marked verified in §2.3, Decisions to confirm (§2.4) are initialed, the verification coverage map (§2.6) has no unexplained `Pending` rows for the stage, and `G1-14` is confirmed.
- Enforce the scope contract (`docs/00-index.md` §1.1). Stop out-of-scope work, record a `CR-xx`, and ask the user.
- If `ui-ux-pro-max` is enabled, load it for UI phases. When a design already exists, use it only for UX, accessibility, and stack guidance and keep the existing design as source of truth. If `security-audit` is enabled, use its diff review mode for changes when practical.
- Before marking a phase Done, run the converge check in `references/converge.md`: assess code, tests, and docs against the phase's intent, append remaining gaps to the phase file as `CT-xx` tasks (append-only), and re-check until the verdict is `Converged` or the user explicitly accepts the remaining items in writing.
- After each phase: run tests, update `docs/checklists/web-launch.md` evidence for touched web pages (or `N/A — no web UI`), record evidence, update `docs/00-index.md` and `docs/agents/14-project-memory.md` (decisions, lessons, session handoff), summarize the result, and ask to proceed.

### Phase 5 — Pre-deploy gate

Run Gate 2 in `references/security-gates.md`: reduce attack surface, harden access, visibility & recovery, plus the 3-2-1-1-0 backup design, MFA, account separation, secret scanning, the final converge verdict across all phases (`VR-11`), and the memory audit (`VR-12`).

For projects with a web UI, complete `docs/checklists/web-launch.md` (`WL-01`–`WL-20`: real-phone check, page goals and specific CTAs, working links, helpful 404, contrast, real social proof, forms and confirmation, privacy policy, unique titles/meta/OG/favicon/alt text, robots.txt/noindex, sitemap, analytics, cross-browser testing) and record the summary and `WR-01` in `docs/12-deployment-plan.md` §10. Any failing applicable item blocks deployment. Projects without a web UI record `N/A — no web UI`.

If `security-audit` is enabled, run its audit workflow and attach the report as Gate 2 evidence (fix or explicitly accept critical/high findings). If it cannot run, say so and fall back to the built-in checklist.

Any failing item blocks deployment.

### Phase 6 — Post-deploy gate

Run Gate 3: restore drill with 0 errors, monitoring and alerting verified, runbook and DRP updated with real values, backup access confirmed separate. For web UIs, re-check live web items (`PD-09`: titles/meta/OG/favicon, robots.txt and sitemap, analytics traffic and conversion events, real-device smoke on key pages) and record the result in `docs/12-deployment-plan.md` §10. Record the deploy result, restore evidence, and remaining risks in project memory.

Record the evidence in the runbook and DRP.

## Output layout

```text
<project>/
├── README.md
├── AGENTS.md
├── .env.example
├── .gitignore
└── docs/
    ├── 00-index.md
    ├── 01-brd.md
    ├── 02-prd.md
    ├── 03-srs.md
    ├── 04-sad.md
    ├── 05-hld.md
    ├── 06-lld.md
    ├── 07-ddd.md
    ├── 08-api-spec.md
    ├── 09-uiux-spec.md
    ├── 10-tdd.md
    ├── 11-test-plan.md
    ├── 12-deployment-plan.md
    ├── 13-operations-runbook.md
    ├── 14-drp.md
    ├── checklists/
    │   ├── requirements.md
    │   ├── pre-execution.md
    │   └── web-launch.md
    ├── design/
    │   └── .gitkeep            # optional existing-design references (Figma exports, screenshots, tokens)
    ├── agents/
    │   ├── README.md
    │   ├── 00-project-rules.md
    │   ├── 01-system-overview.md
    │   ├── 02-architecture.md
    │   ├── 03-orchestrator.md ... 12-reporter-agent.md
    │   ├── 13-agent-communication.md
    │   ├── 14-project-memory.md
    │   ├── 15-workflow.md
    │   ├── 16-repository-structure.md
    │   ├── 17-coding-standard.md
    │   ├── 18-testing-standard.md
    │   ├── 19-deployment.md
    │   └── 20-roadmap.md
    └── phases/
        ├── phase-01-....md
        └── ...
```

Full blueprint layout is shown. Lean mode omits `05-hld.md`, `06-lld.md`, `10-tdd.md`, `13-operations-runbook.md` and the non-core agent files, and uses the lean agent index (`references/scaffold/agents-readme-lean.md`).

## References

| File | Use |
|---|---|
| `references/discovery.md` | Question bank for Phase 0 (batches of at most 3 questions) |
| `references/question-tools.md` | Portable question protocol: harness matrix, limits, field mapping, plain-text fallback, recovery rules |
| `references/clarify.md` | Marker semantics, ambiguity scan, targeted clarify questions (Phase 2.5) |
| `references/consistency-check.md` | Read-only cross-document analysis report format and severity (Phase 2.5) |
| `references/converge.md` | Read-only docs ↔ code ↔ tests convergence check with append-only tasks (Phase 4, Gate 2) |
| `references/scope-guard.md` | Scope contract, forbidden actions, change-request protocol, scope-creep signals |
| `references/memory-protocol.md` | Read/write protocol, entry types, handoff format, compaction, memory audit |
| `references/checklists/requirements.md` | Reviewer-owned requirements-quality checklist (scaffolded to `docs/checklists/`) |
| `references/checklists/pre-execution.md` | Execution-readiness checklist before the first line of code (scaffolded to `docs/checklists/`) |
| `references/checklists/web-launch.md` | Web launch checklist `WL-01`–`WL-20` (mobile, UX, conversion, privacy, SEO, analytics, compatibility) for projects with a web UI; Gate 2 `WR-01`, Gate 3 `PD-09` |
| `references/security-baseline.md` | Security rules and architecture requirements |
| `references/security-gates.md` | Gate 1–3 checklists and evidence |
| `references/phase-planning.md` | Phase file format, task format, and tracker rules |
| `references/integrations.md` | Optional `ui-ux-pro-max` and `security-audit` integrations: consent, install, usage |
| `references/vibe-coding/` | 21 ready-to-fill agent/workflow templates for `docs/agents/` |
| `references/document-templates/` | 15 ready-to-fill document templates |
| `scripts/scaffold.sh` | Generate the project documentation scaffold |
| `scripts/validate-docs.sh` | Deterministic checks: placeholders, fences, links, diagrams, secrets hygiene |
| `scripts/review-digest.sh` | Lists every `[ASSUMPTION]`, `[NEEDS CLARIFICATION]`, and unresolved placeholder across the project's Markdown files for Decisions to confirm (§2.4) |
| `scripts/preflight.sh` | Deterministic execution-readiness check before Phase 4 |

## Portability

This skill uses only Markdown instructions and small bash scripts (`scripts/scaffold.sh`, `scripts/validate-docs.sh`, `scripts/review-digest.sh`, `scripts/preflight.sh`) with no harness-specific tools. Interactive questions use whichever structured question tool the harness exposes, mapped to one portable contract (`references/question-tools.md`), with a numbered plain-text fallback, so it works in any harness that supports Agent Skills (`SKILL.md`). Questions, option labels, generated documents, reports, and phase summaries follow the user's language — for example an Indonesian request produces Indonesian documents — while template headings stay canonical English and document codes, filenames, and IDs stay unchanged so agents and tools can parse them consistently.
