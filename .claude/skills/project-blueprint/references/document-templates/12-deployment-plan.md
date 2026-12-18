# 12 — Deployment Plan

| Field | Value |
|---|---|
| Project | {{PROJECT_NAME}} |
| Document ID | DEPLOY |
| Version | 0.1 |
| Status | Draft |
| Owner | [Fill: DevOps/release owner] |
| Created | {{DATE}} |
| Last updated | {{DATE}} |
| Related | Test Plan, Runbook, DRP, Security Gates |

> **User verification required (before deployment / Gate 2).** The user must read and sign off on this document in `docs/00-index.md` §2 before any deployment.

## 1. Environments

| Environment | Hosting | URL | Data | Access |
|---|---|---|---|---|
| Staging | [Fill] | [Fill] | Anonymized | MFA |
| Production | [Fill] | [Fill] | Real | MFA + least privilege |

## 2. Release strategy

| Item | Value |
|---|---|
| Strategy | Rolling / blue-green / canary |
| Window | [Fill] |
| Freeze periods | [Fill] |
| Feature flags | [Fill] |

## 3. CI/CD pipeline

| Stage | Tool | Gate |
|---|---|---|
| Lint + typecheck | [Fill] | Must pass |
| Unit + integration tests | [Fill] | Must pass |
| SAST + dependency + secret scan | [Fill] | No critical/high |
| Build + image scan | [Fill] | Must pass |
| Deploy staging | [Fill] | Automatic |
| Smoke tests | [Fill] | Must pass |
| Deploy production | [Fill] | Manual approval + Gate 2 |
| Post-deploy checks | [Fill] | Gate 3 |

## 4. Pre-deploy checklist

- [ ] Gate 2 in `security-gates.md` fully passed and signed
- [ ] Backup taken immediately before deploy and verified
- [ ] Restore drill evidence within the last 30 days
- [ ] Migrations reviewed and reversible
- [ ] Rollback plan tested
- [ ] On-call and stakeholders notified
- [ ] Monitoring and alerts active
- [ ] Web launch checklist `docs/checklists/web-launch.md` complete with evidence (`WR-01`) when the project has a web UI; N/A recorded otherwise
- [ ] `robots.txt` and `noindex` checked: staging/preview blocked from indexing, production important pages not blocked (or N/A)
- [ ] Sitemap contains only indexable URLs and is submitted to Google Search Console or equivalent (or N/A)
- [ ] Analytics installed, consent/privacy disclosure matches SRS, CTA/form events verified (or N/A)
- [ ] Page titles, meta descriptions, Open Graph images, favicon, and privacy policy links verified (or N/A)

## 5. Deployment steps

| Step | Action | Owner | Verification |
|---|---|---|---|
| 1 | Take pre-deploy backup | [Fill] | Backup ID recorded |
| 2 | Apply migrations | [Fill] | Migration log clean |
| 3 | Deploy application | [Fill] | Health check passes |
| 4 | Run smoke tests | [Fill] | All pass |
| 5 | Verify monitoring | [Fill] | Dashboards green |
| 6 | Announce release | [Fill] | [Fill] |

## 6. Database migrations

| Migration | Type | Lock risk | Rollback |
|---|---|---|---|
| [Fill] | Additive / destructive | [Fill] | [Fill] |

Destructive migrations require a backup and explicit approval.

## 7. Smoke tests

| ID | Check | Expected |
|---|---|---|
| ST-01 | Health endpoint | 200 OK |
| ST-02 | Login | Success |
| ST-03 | Core action | Success |
| ST-04 | [Fill] | [Fill] |

## 8. Rollback plan

| Trigger | Action | Owner | Time target |
|---|---|---|---|
| Health check fails | Redeploy previous image | [Fill] | [Fill] |
| Error rate spike | Rollback + investigate | [Fill] | [Fill] |
| Migration failure | Restore backup | [Fill] | [Fill] |

## 9. Post-deploy verification

- [ ] Gate 3 in `security-gates.md` passed
- [ ] Test alert delivered to on-call
- [ ] Logs flowing with request IDs
- [ ] No unexpected error spike for 30 minutes
- [ ] Runbook and DRP updated with this release
- [ ] Production `robots.txt` and sitemap reachable; Search Console accepted the sitemap (or N/A)
- [ ] Analytics receiving traffic and CTA/form conversion events on production (or N/A)
- [ ] Shared-link preview (Open Graph), favicon, and privacy policy verified live (or N/A)
- [ ] Real-device mobile smoke check passed on production key pages (or N/A)

## 10. Web launch record (if the project has a web UI)

The detailed evidence lives in `docs/checklists/web-launch.md` (`WR-01`). Summarize the outcome here for Gate 2 and Gate 3 (`PD-09`).

| Item | Value |
|---|---|
| Applicability | [Fill: Web UI (public / internal / indexed) or N/A — no web UI] |
| `WL-01`–`WL-20` result | [Fill: all applicable items pass, or list open/N/A items with reasons] |
| Waivers (ID, owner, expiry) | [Fill: link to `docs/00-index.md` §2.4] |
| Evidence summary | [Fill: link to the checklist evidence table or folder] |
| Post-deploy re-check (`PD-09`) | [Fill: date + result for live metadata, robots/sitemap, and analytics] |

## 11. Communication

| Audience | Channel | When | Owner |
|---|---|---|---|
| [Fill] | [Fill] | [Fill] | [Fill] |

## 12. Approval

| Role | Name | Date | Decision |
|---|---|---|---|
| Release owner | [Fill] | [Fill] | [Fill] |

## Completion checklist

- [ ] Gate 2 evidence attached
- [ ] Rollback tested
- [ ] Post-deploy checks defined
- [ ] Web launch checklist passed or N/A recorded (`WR-01`)
- [ ] Status updated in `00-index.md`
