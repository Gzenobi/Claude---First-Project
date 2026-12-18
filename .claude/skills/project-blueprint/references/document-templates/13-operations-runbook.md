# 13 — Operations Runbook

| Field | Value |
|---|---|
| Project | {{PROJECT_NAME}} |
| Document ID | RUNBOOK |
| Version | 0.1 |
| Status | Draft |
| Owner | [Fill: operations owner] |
| Created | {{DATE}} |
| Last updated | {{DATE}} |
| Related | Deployment Plan, DRP, SAD |

## 1. Service overview

| Item | Value |
|---|---|
| Service | [Fill] |
| Purpose | [Fill] |
| Repository | [Fill] |
| Environments | [Fill] |
| On-call | [Fill] |

## 2. Contacts and escalation

| Level | Role | Contact | Hours |
|---|---|---|---|
| L1 | [Fill] | [Fill] | [Fill] |
| L2 | [Fill] | [Fill] | [Fill] |
| Vendor | [Fill] | [Fill] | [Fill] |

## 3. Access and accounts

| Account | Type (user/service) | Purpose | Scope | Rotation |
|---|---|---|---|---|
| [Fill] | Service | [Fill] | [Fill] | [Fill] |
| [Fill] | User | [Fill] | [Fill] | MFA |

Rules: service accounts are non-interactive and least-privilege; production and backup access are separate; MFA is required everywhere.

## 4. Dashboards and alerts

| Signal | Dashboard / alert | Threshold | Owner | Action |
|---|---|---|---|---|
| Error rate | [Fill] | [Fill] | [Fill] | [Fill] |
| Latency | [Fill] | [Fill] | [Fill] | [Fill] |
| CPU / memory | [Fill] | [Fill] | [Fill] | [Fill] |
| Failed logins | [Fill] | [Fill] | [Fill] | [Fill] |
| Backup failure | [Fill] | Any failure | [Fill] | [Fill] |
| Certificate expiry | [Fill] | < 30 days | [Fill] | Renew |

## 5. Routine procedures

### 5.1 Deploy

1. [Fill: reference Deployment Plan steps]

### 5.2 Rollback

1. [Fill]

### 5.3 Restart a service

1. [Fill]

### 5.4 Scale up/down

1. [Fill]

### 5.5 Rotate a secret

1. [Fill: create new version → deploy → verify → revoke old]

### 5.6 Rotate TLS certificate

1. [Fill]

### 5.7 Provision or revoke a user

1. [Fill: request → approval → role assignment → MFA enrollment → audit]

### 5.8 Verify backups

1. [Fill: check job status, encryption, offsite copy, immutable copy]

### 5.9 Restore drill

1. [Fill: see DRP restore procedure; record date and 0-error result]

## 6. Incident response

| Step | Action |
|---|---|
| 1. Detect | Alert or report received |
| 2. Triage | Severity, scope, affected users |
| 3. Contain | [Fill: isolate, revoke, block] |
| 4. Eradicate | [Fill] |
| 5. Recover | [Fill: restore/rollback] |
| 6. Review | Post-incident review within [Fill] days |

Severity: SEV1 outage/data loss, SEV2 major degradation, SEV3 minor, SEV4 cosmetic.

## 7. Maintenance windows

| Window | Frequency | Notice | Owner |
|---|---|---|---|
| [Fill] | [Fill] | [Fill] | [Fill] |

## 8. SLAs

| Metric | Target |
|---|---|
| Availability | [Fill] |
| Response time | [Fill] |
| Recovery time (RTO) | [Fill] |
| Data loss (RPO) | [Fill] |

## 9. Known issues

| ID | Issue | Workaround | Status |
|---|---|---|---|
| [Fill] | [Fill] | [Fill] | [Fill] |

## 10. Change log

| Date | Change | By |
|---|---|---|
| {{DATE}} | Initial draft | Project Blueprint |

## Completion checklist

- [ ] Every procedure is copy-pasteable and tested
- [ ] Contacts and escalation current
- [ ] Backup verification and restore drill documented
- [ ] Status updated in `00-index.md`
