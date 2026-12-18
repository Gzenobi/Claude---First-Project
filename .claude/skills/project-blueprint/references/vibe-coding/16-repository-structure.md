# 16 — Repository Structure

| Field | Value |
|---|---|
| Project | {{PROJECT_NAME}} |
| Pack | Vibe Coding |
| Version | 0.1 |
| Status | Draft |
| Created | {{DATE}} |
| Related | LLD |

## 1. Target layout

```text
{{PROJECT_NAME}}/
├── README.md
├── AGENTS.md
├── .env.example
├── .gitignore
├── docs/
│   ├── 00-index.md ... 14-drp.md
│   ├── agents/              # vibe coding pack
│   └── phases/              # phase files
├── src/
│   ├── backend/
│   └── frontend/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── infra/
│   ├── ci/
│   └── deploy/
└── scripts/
```

[Fill: adjust to the chosen stack and monorepo/multi-repo decision.]

## 2. Rules

| Rule | Detail |
|---|---|
| Docs | All project docs live in `docs/`; no scattered markdown at root except README/AGENTS |
| Agent pack | `docs/agents/` is the only place for agent roles and standards |
| Secrets | Never in the repo; `.env.example` only |
| Tests | Mirror `src/` structure; no test files in production folders |
| Infra | CI/CD and deployment config in `infra/` or `.github/workflows/` |
| Generated files | Ignored by git (build output, coverage, caches) |
| Naming | [Fill: kebab-case folders, language-specific file naming] |

## 3. Ownership

| Area | Owner |
|---|---|
| `src/backend` | Backend agent |
| `src/frontend` | Frontend agent |
| `tests` | QA agent |
| `infra` | DevOps agent |
| `docs` | Architect + Planner |
| `docs/agents` | Orchestrator |

## 4. Done criteria

- [ ] Layout matches the real repo
- [ ] Ignore rules cover secrets and build output
- [ ] Ownership clear
- [ ] Linked from `docs/06-lld.md`
