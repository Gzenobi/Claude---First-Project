# 05 — HLD: High-Level Design

| Field | Value |
|---|---|
| Project | {{PROJECT_NAME}} |
| Document ID | HLD |
| Version | 0.1 |
| Status | Draft |
| Owner | [Fill] |
| Created | {{DATE}} |
| Last updated | {{DATE}} |
| Related | SAD, LLD |

## 1. Overview

[Fill: one page describing the system and its major parts.]

## 2. Module breakdown

| Module | Responsibility | Interfaces | Owner |
|---|---|---|---|
| M-01 | [Fill] | [Fill] | [Fill] |
| M-02 | [Fill] | [Fill] | [Fill] |

## 3. Key flows

### 3.1 Authentication flow

```mermaid
sequenceDiagram
    actor U as User
    participant FE as Frontend
    participant API as API
    participant IDP as Identity Provider
    U->>FE: Enter credentials
    FE->>IDP: Authenticate
    IDP-->>FE: Token / session
    FE->>API: Request with token
    API-->>FE: Authorized response
```

### 3.2 Core action flow

```mermaid
sequenceDiagram
    actor U as User
    participant FE as Frontend
    participant API as API
    participant DB as Database
    U->>FE: Perform action
    FE->>API: Request
    API->>DB: Read / write
    DB-->>API: Result
    API-->>FE: Response
```

### 3.3 Backup and restore flow

```mermaid
sequenceDiagram
    participant SCH as Scheduler
    participant DB as Production DB
    participant BK as Backup Storage
    participant OPS as Operator
    SCH->>DB: Snapshot
    DB-->>BK: Encrypted copy (offsite + immutable)
    OPS->>BK: Restore drill
    BK-->>OPS: Restored instance (0 errors)
```

## 4. High-level data model

[Fill: list main entities and relationships; full ERD in DDD.]

| Entity | Purpose | Key relationships |
|---|---|---|
| [Fill] | [Fill] | [Fill] |

## 5. API overview

[Fill: API style, versioning, auth, main resource groups; details in API Spec.]

## 6. Infrastructure overview

| Layer | Choice | Notes |
|---|---|---|
| Compute | [Fill] | [Fill] |
| Database | [Fill] | [Fill] |
| Storage | [Fill] | [Fill] |
| Network | [Fill] | [Fill] |
| CI/CD | [Fill] | [Fill] |

## 7. Security controls (high level)

- MFA for privileged access
- RBAC and least privilege
- Separate service and user accounts
- Secrets in a secret manager; no `.env` in git
- TLS everywhere; security headers
- Audit logging and alerting
- 3-2-1-1-0 backups with restore drills

## 8. Open issues

| ID | Issue | Owner | Due |
|---|---|---|---|
| HLD-Q-01 | [Fill] | [Fill] | [Fill] |

## Completion checklist

- [ ] Diagrams render
- [ ] Modules cover every functional requirement
- [ ] Security controls align with SAD
- [ ] Status updated in `00-index.md`
