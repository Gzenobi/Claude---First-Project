# 14 — DRP: Disaster Recovery Plan

| Field | Value |
|---|---|
| Project | {{PROJECT_NAME}} |
| Document ID | DRP |
| Version | 0.1 |
| Status | Draft |
| Owner | [Fill: recovery owner] |
| Created | {{DATE}} |
| Last updated | {{DATE}} |
| Related | SAD, Runbook, Deployment Plan |

> **User verification required (before coding).** The user must read and sign off on this document in `docs/00-index.md` §2 before the AI starts coding.

## 1. Purpose and scope

[Fill: which systems and data this plan covers, and what it does not.]

## 2. Business impact analysis

| System / data | Criticality | Impact if down | RTO | RPO |
|---|---|---|---|---|
| [Fill] | Critical/High/Medium | [Fill] | [Fill] | [Fill] |

RTO = maximum acceptable downtime. RPO = maximum acceptable data loss.

## 3. Disaster scenarios

| ID | Scenario | Likelihood | Impact | Response |
|---|---|---|---|---|
| D-01 | Region/provider outage | [Fill] | [Fill] | Failover to [Fill] |
| D-02 | Data corruption / ransomware | [Fill] | [Fill] | Restore from immutable backup |
| D-03 | Accidental deletion | [Fill] | [Fill] | Point-in-time restore |
| D-04 | Credential compromise | [Fill] | [Fill] | Rotate, revoke, audit |
| D-05 | [Fill] | [Fill] | [Fill] | [Fill] |

## 4. Backup strategy (3-2-1-1-0)

| Rule | Implementation | Location | Media | Encryption | Retention |
|---|---|---|---|---|---|
| 3 copies | [Fill] | — | — | — | — |
| 2 media types | — | — | [Fill] | — | — |
| 1 offsite | — | [Fill] | — | — | — |
| 1 immutable/offline | — | [Fill] | — | — | — |
| 0 restore errors | Drill schedule: [Fill] | — | — | — | — |

Access separation:

- Production credentials cannot delete, disable, or overwrite backups.
- Backup credentials cannot modify production.
- Both require MFA; both are audited.

## 5. Restore procedure

1. Declare the incident and assign the recovery lead.
2. Identify the last known good backup (timestamp + integrity check).
3. Provision an isolated restore target (never restore over production first).
4. Decrypt and restore the data.
5. Run integrity checks: row counts, checksums, referential integrity.
6. Validate the application against the restored data.
7. Record the result: pass/fail, errors, duration.
8. If pass, switch traffic using the documented cutover procedure.
9. Verify monitoring, alerts, and logs on the recovered system.
10. Write the post-incident review and update this DRP.

## 6. Failover and alternate site

| Component | Failover target | Trigger | Owner |
|---|---|---|---|
| [Fill] | [Fill] | [Fill] | [Fill] |

## 7. Communication plan

| Audience | Channel | Message | Owner |
|---|---|---|---|
| Users | [Fill] | Status update | [Fill] |
| Internal team | [Fill] | Incident channel | [Fill] |
| Regulator | [Fill] | If required by law | [Fill] |

## 8. Roles

| Role | Name | Responsibility |
|---|---|---|
| Recovery lead | [Fill] | Coordinates recovery |
| DBA | [Fill] | Restore and validate data |
| Infra | [Fill] | Provision and cut over |
| Comms | [Fill] | Stakeholder updates |

## 9. Test schedule and results

| Date | Test type | Result | Errors | Duration | Evidence |
|---|---|---|---|---|---|
| {{DATE}} | Tabletop | [Fill] | — | — | [Fill] |
| [Fill] | Restore drill | [Fill] | Must be 0 | [Fill] | [Fill] |

A backup is only valid when a restore drill passes with 0 errors.

## 10. Recovery validation checklist

- [ ] Data restored with 0 errors
- [ ] Row counts / checksums match
- [ ] Application health checks pass
- [ ] Auth and MFA work on recovered system
- [ ] Monitoring and alerts active
- [ ] Backups re-enabled after recovery
- [ ] Incident review completed

## 11. Plan maintenance

| Activity | Frequency | Owner |
|---|---|---|
| Restore drill | Monthly | [Fill] |
| Full DR test | Quarterly | [Fill] |
| Contact review | Quarterly | [Fill] |
| Plan update | After every incident/release | [Fill] |

## 12. Approval

| Role | Name | Date | Decision |
|---|---|---|---|
| Recovery owner | [Fill] | [Fill] | [Fill] |

## Completion checklist

- [ ] RTO/RPO defined per system
- [ ] 3-2-1-1-0 table complete
- [ ] Restore procedure tested end to end
- [ ] Test results recorded with 0 errors
- [ ] Status updated in `00-index.md`
