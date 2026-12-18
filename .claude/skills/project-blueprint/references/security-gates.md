# Security Gates

Three gates protect the project. A gate is binary: every item must pass with evidence. No partial passes.

## Gate 1 — Design gate (before coding)

| ID | Check | Evidence |
|---|---|---|
| G1-01 | Project brief and tech stack confirmed | `docs/00-index.md` |
| G1-02 | Data classified (public/internal/confidential/restricted) | `docs/07-ddd.md` |
| G1-03 | STRIDE threat model completed (may use security-audit threat-model draft when enabled) | `docs/04-sad.md` |
| G1-04 | Authn/authz design defined (MFA, roles, sessions) | `docs/03-srs.md`, `docs/04-sad.md` |
| G1-05 | Service vs user accounts defined | `docs/04-sad.md` |
| G1-06 | Secrets strategy defined (manager, rotation, scanning) | `docs/04-sad.md` |
| G1-07 | 3-2-1-1-0 backup architecture mapped | `docs/04-sad.md`, `docs/14-drp.md` |
| G1-08 | RTO/RPO defined | `docs/14-drp.md` |
| G1-09 | DB normalized to 3NF/BCNF or exceptions documented | `docs/07-ddd.md` |
| G1-10 | Phase plan created with security checks per phase | `docs/phases/` |
| G1-11 | User has read and verified the mandatory pre-coding documents (see `docs/00-index.md` §2) | Sign-off table in `docs/00-index.md` |
| G1-12 | Consistency check passed: `validate-docs.sh` reports no `ERROR`; the analysis report has zero open CRITICAL/HIGH findings; zero unresolved `[NEEDS CLARIFICATION]` on critical items | Validator output + report path (see `references/consistency-check.md`) |
| G1-13 | Requirements-quality checklist reviewed and signed off by the user (unchecked items fixed or waived in `docs/00-index.md` §2.4) | `docs/checklists/requirements.md` |
| G1-14 | Pre-execution checklist complete with evidence, the active phase passes the Definition of Ready, and the user confirmed execution readiness | `docs/checklists/pre-execution.md`; `docs/00-index.md` §2.5 |
| G1-15 | Web launch requirements defined: page goals/CTAs, contact, forms and confirmation, privacy policy, SEO/share metadata, analytics, robots/sitemap, and compatibility matrix documented in `09-uiux-spec.md`, `03-srs.md`, and `11-test-plan.md`; `N/A — no web UI` recorded otherwise | `docs/09-uiux-spec.md`, `docs/03-srs.md`, `docs/11-test-plan.md` |

## Gate 2 — Pre-deploy gate (blocks deployment)

### Reduce attack surface

| ID | Check | Evidence |
|---|---|---|
| AS-01 | Only required ports/services exposed; default-deny firewall | Infra config / screenshot |
| AS-02 | Debug mode off; verbose errors hidden | Prod config |
| AS-03 | Dependencies audited, no critical/high CVEs, lockfile committed | Audit report |
| AS-04 | Security headers configured (HSTS, CSP, nosniff, frame-ancestors) | Header scan |
| AS-05 | Input validation and parameterized queries | Code review |
| AS-06 | Rate limiting / WAF on public endpoints | Config / test |
| AS-07 | Unused endpoints, admin panels, sample apps removed or protected | Route list |
| AS-08 | File uploads validated and stored outside the webroot | Code review |

### Harden access

| ID | Check | Evidence |
|---|---|---|
| HA-01 | MFA enforced for cloud, repo, DB admin, backup | Screenshots / policy |
| HA-02 | RBAC with least privilege; no wildcard admin keys | IAM policy export |
| HA-03 | Service accounts separate, non-interactive, scoped, rotatable | Account inventory |
| HA-04 | Production and backup credentials/roles/accounts separated | IAM policy export |
| HA-05 | Secrets in a manager; `.env` ignored; `.env.example` present | Repo scan |
| HA-06 | Secret scanning and dependency scanning in CI | CI config / run |
| HA-07 | TLS everywhere; secure cookies; strong session settings | Scan / config |
| HA-08 | Break-glass procedure documented and tested | Runbook |
| HA-09 | Access review completed for all accounts | Review record |

### Visibility and recovery

| ID | Check | Evidence |
|---|---|---|
| VR-01 | Structured logs with request IDs; PII redacted | Log sample |
| VR-02 | Audit trail for auth/admin actions | Audit config |
| VR-03 | Monitoring dashboards and alerts with owners | Dashboard links |
| VR-04 | Backups implemented per 3-2-1-1-0; encrypted | Backup config |
| VR-05 | Restore test passed with 0 errors; date recorded | Restore log |
| VR-06 | DRP updated with real RTO/RPO and contacts | `docs/14-drp.md` |
| VR-07 | Runbook covers deploy, rollback, restore, rotation | `docs/13-operations-runbook.md` |
| VR-08 | Alert test fired and reached the on-call owner | Alert test log |
| VR-09 | If `security-audit` integration is enabled: audit report attached; critical/high findings fixed or accepted with owner + expiry | Report path / evidence table |
| VR-10 | User has verified `12-deployment-plan.md` and the pre-deploy checklist | Sign-off table in `docs/00-index.md` |
| VR-11 | Converge verdict for every phase is `Converged`, and a final full-codebase pass before Gate 2 shows no open CRITICAL/HIGH/MEDIUM gaps (or they are accepted in writing with owner + expiry) | `Convergence` section in `docs/phases/phase-NN-*.md`; summary linked in `docs/12-deployment-plan.md` |
| VR-12 | Memory audit passed: last handoff current, ADRs/lessons have status + evidence, open items have owners/due dates, archive is tidy, no secrets or PII | `docs/agents/14-project-memory.md` §12; audit note in `docs/12-deployment-plan.md` |

### Web launch readiness (only projects with a web UI)

Applies when the project has a browser-accessible UI (public site, landing page, storefront, or web app). Mark `N/A` with the reason "No web UI" for API/CLI/desktop-only projects.

| ID | Check | Evidence |
|---|---|---|
| WR-01 | Web launch checklist `docs/checklists/web-launch.md` complete: every applicable `WL-01`–`WL-20` item passes with evidence; `N/A` items have a reason; waivers recorded with owner + expiry; summary recorded in `12-deployment-plan.md` §10 | Checklist evidence table; `docs/12-deployment-plan.md` §10 |

**Rule**: any failing item blocks deployment. Record the exception, owner, and expiry only if the user explicitly accepts the risk in writing.

## Gate 3 — Post-deploy gate (before calling it done)

| ID | Check | Evidence |
|---|---|---|
| PD-01 | Smoke tests pass on production | Test log |
| PD-02 | Monitoring and alerts verified live (test alert) | Alert log |
| PD-03 | Restore drill within the last 30 days with 0 errors | Restore log |
| PD-04 | Runbook and DRP verified against real infrastructure | Review note |
| PD-05 | Backup access confirmed separate from production | IAM check |
| PD-06 | Incident contacts and escalation current | Runbook |
| PD-07 | Post-deploy security scan clean (or accepted) | Scan report |
| PD-08 | If `security-audit` integration is enabled: findings closed or accepted | Audit report |
| PD-09 | Web launch live re-check (or `N/A — no web UI`): page titles/meta/OG/favicon live, `robots.txt`/sitemap working, analytics receiving traffic and conversion events, key pages pass real-device smoke | `docs/12-deployment-plan.md` §10 |

## Evidence table

Copy this into `docs/12-deployment-plan.md` or the phase file and fill it before each release:

| Gate | Item | Evidence (link/output) | Date | Verified by |
|---|---|---|---|---|
| Gate 2 | AS-01 | | | |
| Gate 2 | HA-01 | | | |
| Gate 2 | VR-05 | | | |
| Gate 2 | VR-11 | | | |
| Gate 2 | VR-12 | | | |
| Gate 2 | WR-01 | | | |

## Sign-off

| Gate | Approved by | Date | Notes |
|---|---|---|---|
| Gate 1 | | | |
| Gate 2 | | | |
| Gate 3 | | | |
