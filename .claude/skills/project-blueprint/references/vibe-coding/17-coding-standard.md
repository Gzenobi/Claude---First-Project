# 17 — Coding Standard

| Field | Value |
|---|---|
| Project | {{PROJECT_NAME}} |
| Pack | Vibe Coding |
| Version | 0.1 |
| Status | Draft |
| Created | {{DATE}} |
| Related | LLD |

## 1. Language and tooling

| Item | Value |
|---|---|
| Language(s) | [Fill] |
| Formatter | [Fill] |
| Linter | [Fill] |
| Type checking | [Fill] |
| Package manager | [Fill] |
| Runtime version | [Fill] |

## 2. Naming

| Element | Convention |
|---|---|
| Files/folders | [Fill: kebab-case / snake_case] |
| Variables/functions | [Fill: camelCase / snake_case] |
| Types/classes | [Fill: PascalCase] |
| Constants | [Fill: UPPER_SNAKE_CASE] |
| Database tables | [Fill: snake_case plural] |

## 3. Code rules

- Small functions with one responsibility.
- Explicit error handling; no empty catch blocks.
- No magic numbers; name constants.
- No commented-out code or debug prints in main.
- Comments explain *why*, not *what*.
- Parameterized queries only.
- Validate input at boundaries.
- Log with structure; never log secrets or PII.

## 4. Commits and branches

| Item | Convention |
|---|---|
| Commit format | Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`) |
| Branch names | `feat/<slug>`, `fix/<slug>`, `docs/<slug>` |
| Commit size | One logical change |
| PR size | Small; ideally < 400 changed lines |
| PR description | What, why, evidence, risks |

## 5. Review rules

- Every change reviewed before merge.
- Tests and lint must pass in CI.
- No secrets in diffs; secret scanning enforced.
- Security-sensitive changes need the security agent's review.

## 6. Done criteria

- [ ] Formatter and linter pass
- [ ] Types pass
- [ ] Tests pass
- [ ] Commit message follows convention
- [ ] No secrets or debug code
- [ ] Docs updated when behavior changes
