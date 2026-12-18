# {{PROJECT_NAME}}

[Fill: one-paragraph description of what this project is and who it serves.]

## Quick start

```sh
# Install
[Fill]

# Run development
[Fill]

# Run tests
[Fill]
```

## Documentation

| Document | Purpose |
|---|---|
| `docs/00-index.md` | Brief, project mode, scope boundaries (§1.1), trackers, gates |
| `docs/01-brd.md` … `docs/14-drp.md` | Project documents (Lean mode skips some; documents marked `N/A` were not generated) |
| `docs/checklists/requirements.md` | Reviewer-owned requirements-quality checklist |
| `docs/checklists/pre-execution.md` | Execution-readiness checklist before the first line of code (`G1-14`) |
| `docs/checklists/web-launch.md` | Web launch checklist for projects with a web UI (`WR-01`; mark `N/A` otherwise) |
| `docs/design/` | Optional existing-design references (mockups, screenshots, tokens, brand guide) |
| `docs/agents/` | Vibe coding pack: agent roles, workflow, standards, project memory |
| `docs/phases/` | Phase plan and progress |

Start with `docs/00-index.md`, then `docs/agents/00-project-rules.md` and `docs/agents/15-workflow.md`. The project mode (Full blueprint, Lean mode, or Custom subset) is recorded in `docs/00-index.md`; Lean mode ships the core agent pack and marks skipped documents `N/A` in the tracker.

## Review before implementation

The user must read and verify these documents before the AI starts coding (see `docs/00-index.md` §2):

| Document | Why you must verify it |
|---|---|
| `docs/00-index.md` (brief + scope contract) | Single source of truth for scope, constraints, and agent boundaries |
| `docs/01-brd.md` | Business goals, priorities, risks |
| `docs/02-prd.md` | v1 scope and user stories |
| `docs/03-srs.md` | Requirements and security/privacy needs |
| `docs/04-sad.md` | Tech stack, architecture, backup design |
| `docs/07-ddd.md` | ERD and data model |
| `docs/08-api-spec.md` | API contract |
| `docs/10-tdd.md` | Technical design decisions and implementation constraints |
| `docs/14-drp.md` | RTO/RPO, backup, restore procedure |
| `docs/phases/phase-*.md` | Phase order, scope, tasks, acceptance criteria, security checks |
| `docs/agents/00-project-rules.md`, `15-workflow.md`, `20-roadmap.md` | Agent rules, workflow, phase order |

Before implementation phases: `docs/05-hld.md` and `docs/06-lld.md`. Before UI phases: `docs/09-uiux-spec.md` (including the existing design sources in §9, if any). Before QA: `docs/11-test-plan.md`. Before deploy: `docs/12-deployment-plan.md` and `docs/13-operations-runbook.md`, plus the web launch checklist `docs/checklists/web-launch.md` for projects with a web UI (it covers real-phone mobile checks, links, 404, contrast, forms, privacy policy, titles/meta/OG/favicon, robots.txt/sitemap, analytics, and cross-browser testing).

The verification coverage map in `docs/00-index.md` §2.6 lists every generated file and who verifies it (user, agent, or validator). Every `[ASSUMPTION]` and key decision is listed in §2.4 Decisions to confirm and must be initialed by you; run `scripts/review-digest.sh <project-dir>` from the skill to print all markers before sign-off.

Before sign-off, clarify and consistency checks must be clean (no unresolved critical markers, no open CRITICAL/HIGH findings), and you review the requirements-quality checklist `docs/checklists/requirements.md`. Record decisions and waivers in `docs/00-index.md` §2.3–§2.4.

Before the first line of code, the agent completes `docs/checklists/pre-execution.md` with evidence, you confirm execution readiness (`docs/00-index.md` §2.5, `G1-14`), and `scripts/preflight.sh` passes. Scope boundaries in `docs/00-index.md` §1.1 define what agents may touch; out-of-scope work needs a `CR-xx` change request approved by you.

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | [Fill] |
| Backend | [Fill] |
| Database | [Fill] |
| Hosting | [Fill] |
| Auth | [Fill] |

## Security

- Never commit `.env` or secrets. Use `.env.example` and a secret manager.
- MFA for privileged accounts; production and backup access are separate.
- Backups follow 3-2-1-1-0 with restore drills (0 errors).
- No deploy without Gate 2; no done without Gate 3.

## Agent instructions

See `AGENTS.md` and `docs/agents/00-project-rules.md`.

## License

[Fill: license or "Private — all rights reserved".]
