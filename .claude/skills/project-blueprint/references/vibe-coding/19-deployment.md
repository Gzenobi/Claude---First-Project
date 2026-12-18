# 19 — Deployment (Agent Index)

| Field | Value |
|---|---|
| Project | {{PROJECT_NAME}} |
| Pack | Vibe Coding |
| Version | 0.1 |
| Status | Draft |
| Created | {{DATE}} |
| Canonical doc | `docs/12-deployment-plan.md` |

> This file is an index for agents. The full deployment plan, rollback, and evidence live in `docs/12-deployment-plan.md`. Do not duplicate it here.

## 1. Environments

| Environment | URL | Deploy trigger |
|---|---|---|
| Staging | [Fill] | [Fill] |
| Production | [Fill] | Manual approval + Gate 2 |

## 2. Quick checklist

- [ ] Gate 2 passed (`references/security-gates.md`)
- [ ] Pre-deploy backup verified
- [ ] Migrations reviewed and reversible
- [ ] Rollback plan tested
- [ ] Smoke tests ready
- [ ] Monitoring and alerts active
- [ ] On-call notified

## 3. Post-deploy

- [ ] Smoke tests pass
- [ ] Test alert delivered
- [ ] No error spike for 30 minutes
- [ ] Gate 3 recorded
- [ ] Runbook and DRP updated

## 4. Rollback trigger

[Fill: conditions that require rollback and who decides.]

## 5. Links

| Item | Location |
|---|---|
| Deployment plan | `docs/12-deployment-plan.md` |
| Runbook | `docs/13-operations-runbook.md` |
| DRP | `docs/14-drp.md` |
| Security gates | `references/security-gates.md` |
