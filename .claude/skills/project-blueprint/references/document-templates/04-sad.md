# 04 — SAD: Software Architecture Document

| Field | Value |
|---|---|
| Project | {{PROJECT_NAME}} |
| Document ID | SAD |
| Version | 0.1 |
| Status | Draft |
| Owner | [Fill: architect/tech lead] |
| Created | {{DATE}} |
| Last updated | {{DATE}} |
| Related | SRS, HLD, LLD, DDD, DRP |

> **User verification required (before coding).** The user must read and sign off on this document in `docs/00-index.md` §2 before the AI starts coding.

## 1. Architecture drivers

| Driver | Source | Impact |
|---|---|---|
| [Fill: e.g. must handle 10k users] | PRD/SRS | [Fill] |
| Security baseline | Skill hard rules | MFA, backups, least privilege |
| Compliance | [Fill] | Data residency, retention |

### 1.1 Current state (as-is baseline)

Record what already exists before proposing changes. For a new project, write `None — new project`. For an existing project or repository, cite the sources from `docs/00-index.md` and mark every new or changed part later in this document as **to-be**. Do not rewrite working parts from scratch without explicit user approval.

| Source (doc / repo / path) | What exists today | Gaps or risks | Action (keep / extend / replace) |
|---|---|---|---|
| [Fill: e.g. existing repo, architecture diagram, ERD, or "None — new project"] | [Fill] | [Fill] | [Fill] |

## 2. System context

```mermaid
flowchart LR
    U[Users] --> FE[Frontend]
    FE --> API[Backend API]
    API --> DB[(Primary Database)]
    API --> OBJ[(Object Storage)]
    API --> EXT[External Services]
```

[Fill: describe actors and external systems.]

## 3. Container / component view

```mermaid
flowchart TB
    CDN[CDN / WAF] --> WEB[Web App]
    WEB --> API[API Service]
    API --> DB[(Database)]
    API --> CACHE[(Cache)]
    API --> QUEUE[[Job Queue]]
    QUEUE --> WORKER[Worker]
    WORKER --> DB
```

| Component | Responsibility | Technology | Scaling |
|---|---|---|---|
| [Fill] | [Fill] | [Fill] | [Fill] |

## 4. Technology decisions

| ID | Decision | Choice | Alternatives | Rationale |
|---|---|---|---|---|
| ADR-01 | Frontend | [Fill] | [Fill] | [Fill] |
| ADR-02 | Backend | [Fill] | [Fill] | [Fill] |
| ADR-03 | Database | [Fill] | [Fill] | [Fill] |
| ADR-04 | Hosting | [Fill] | [Fill] | [Fill] |
| ADR-05 | Auth | [Fill] | [Fill] | [Fill] |

## 5. Data flow

[Fill: describe main data flows and trust boundaries.]

| Flow | From | To | Data | Transport / encryption |
|---|---|---|---|---|
| DF-01 | [Fill] | [Fill] | [Fill] | TLS |

## 6. Security architecture

### 6.1 Authentication and authorization

| Topic | Design |
|---|---|
| User auth | [Fill: provider, sessions, tokens] |
| MFA | Required for privileged roles; [Fill method] |
| Roles / RBAC | [Fill roles and permissions] |
| Service accounts | [Fill: list, scope, rotation] |
| Break-glass | [Fill: procedure, who, logging] |

### 6.2 Network and boundary controls

| Control | Design |
|---|---|
| Firewall / security groups | Default deny; allow list: [Fill] |
| Public exposure | [Fill: CDN/WAF, TLS termination] |
| Private resources | [Fill: private subnets, VPC] |
| Secrets | [Fill: secret manager, rotation] |

### 6.3 Threat model (STRIDE)

| Threat | Scenario | Mitigation | Residual risk |
|---|---|---|---|
| Spoofing | [Fill] | MFA, TLS | [Fill] |
| Tampering | [Fill] | [Fill] | [Fill] |
| Repudiation | [Fill] | Audit log | [Fill] |
| Information disclosure | [Fill] | Encryption, redaction | [Fill] |
| Denial of service | [Fill] | Rate limit, WAF | [Fill] |
| Elevation of privilege | [Fill] | Least privilege | [Fill] |

## 7. Backup architecture (3-2-1-1-0)

| Rule | Implementation | Storage / location | Media | Encryption | Owner |
|---|---|---|---|---|---|
| 3 copies | [Fill] | — | — | — | — |
| 2 media types | — | — | [Fill: e.g. block snapshot + object storage] | — | — |
| 1 offsite | — | [Fill: region/provider] | — | — | — |
| 1 immutable/offline | — | [Fill: object lock/offline] | — | — | — |
| 0 restore errors | Restore drill schedule: [Fill] | Evidence: [Fill] | — | — | — |

Access separation: production credentials cannot delete or disable backups; backup credentials cannot modify production.

## 8. Deployment topology

| Environment | Purpose | Hosting | Data | Access |
|---|---|---|---|---|
| Development | [Fill] | [Fill] | Synthetic | [Fill] |
| Staging | [Fill] | [Fill] | Anonymized | [Fill] |
| Production | [Fill] | [Fill] | Real | MFA + least privilege |

## 9. Observability

| Signal | Tool | Retention | Alerts |
|---|---|---|---|
| Logs | [Fill] | [Fill] | [Fill] |
| Metrics | [Fill] | [Fill] | [Fill] |
| Traces | [Fill] | [Fill] | [Fill] |
| Audit log | [Fill] | [Fill] | [Fill] |

## 10. Reliability and failure modes

| Failure | Impact | Mitigation | Recovery |
|---|---|---|---|
| [Fill] | [Fill] | [Fill] | [Fill] |

## 11. Architecture risks

| ID | Risk | Impact | Mitigation |
|---|---|---|---|
| AR-01 | [Fill] | [Fill] | [Fill] |

## 12. Approval

| Role | Name | Date | Decision |
|---|---|---|---|
| Architect | [Fill] | [Fill] | [Fill] |

## Completion checklist

- [ ] Diagrams render (Mermaid syntax valid)
- [ ] Every tech choice has a reason
- [ ] Backup table fully maps 3-2-1-1-0
- [ ] STRIDE pass completed
- [ ] Status updated in `00-index.md`
