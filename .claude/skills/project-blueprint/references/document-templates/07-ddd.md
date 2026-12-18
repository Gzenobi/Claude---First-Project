# 07 — DDD: Database Design Document

| Field | Value |
|---|---|
| Project | {{PROJECT_NAME}} |
| Document ID | DDD |
| Version | 0.1 |
| Status | Draft |
| Owner | [Fill] |
| Created | {{DATE}} |
| Last updated | {{DATE}} |
| Related | SRS, SAD, LLD |

> **User verification required (before coding).** The user must read and sign off on this document in `docs/00-index.md` §2 before the AI starts coding.

## 1. Overview

[Fill: database engine, version, hosting, expected volume, growth.]

| Item | Value |
|---|---|
| Engine | [Fill: e.g. PostgreSQL 16] |
| Hosting | [Fill] |
| ORM / query layer | [Fill] |
| Expected size (year 1) | [Fill] |
| Growth estimate | [Fill] |

## 2. ERD

```mermaid
erDiagram
    USER ||--o{ SESSION : has
    USER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_ITEM : contains
    PRODUCT ||--o{ ORDER_ITEM : referenced

    USER {
        uuid id PK
        string email UK
        string password_hash
        string role
        timestamptz created_at
    }
    ORDER {
        uuid id PK
        uuid user_id FK
        string status
        numeric total
        timestamptz created_at
    }
```

[Fill: adjust entities to match the real schema.]

## 3. Tables

Repeat this block per table.

### 3.1 `users`

| Column | Type | Null | Default | Constraints | Classification |
|---|---|---|---|---|---|
| id | uuid | No | gen_random_uuid() | PK | Internal |
| email | text | No | — | UNIQUE | Confidential |
| password_hash | text | No | — | — | Restricted |
| role | text | No | 'user' | CHECK (role IN (...)) | Internal |
| created_at | timestamptz | No | now() | — | Internal |

## 4. Relationships

| From | To | Cardinality | On delete | Notes |
|---|---|---|---|---|
| [Fill] | [Fill] | 1:N | CASCADE/RESTRICT | [Fill] |

## 5. Normalization analysis

| Table | Current form | Target | Justification |
|---|---|---|---|
| [Fill] | 3NF | 3NF | [Fill] |

### Denormalization log

| Table/column | Denormalized? | Reason | Consistency safeguard |
|---|---|---|---|
| [Fill] | No | — | — |

Rules: 3NF minimum, BCNF where practical. Every denormalized field needs a reason and a consistency plan.

## 6. Indexes

| Table | Index | Columns | Type | Purpose |
|---|---|---|---|---|
| [Fill] | idx_users_email | email | btree unique | Login lookup |

## 7. Constraints and integrity

| Rule | Implementation |
|---|---|
| [Fill] | FK / UNIQUE / CHECK / trigger |

## 8. Migrations

| Tool | [Fill: e.g. Prisma, Flyway, Alembic] |
|---|---|
| Strategy | Versioned, reviewed, reversible |
| Rollback | [Fill: how to revert a migration] |
| Locking impact | [Fill: expected downtime/locks] |

## 9. Retention and archival

| Data | Retention | Archive target | Deletion method |
|---|---|---|---|
| [Fill] | [Fill] | [Fill] | [Fill] |

## 10. Encryption and access

| Item | Design |
|---|---|
| At rest | [Fill: disk/volume encryption, TDE] |
| In transit | TLS required |
| App DB user | Least privilege: SELECT/INSERT/UPDATE/DELETE only where needed |
| Admin DB user | Separate, MFA-protected, audited |
| Backups | Encrypted, 3-2-1-1-0 per DRP |

## 11. Seed and test data

[Fill: seed strategy, fake data rules, no production PII in dev/staging.]

## 12. Approval

| Role | Name | Date | Decision |
|---|---|---|---|
| Data owner | [Fill] | [Fill] | [Fill] |

## Completion checklist

- [ ] ERD matches the table definitions
- [ ] Every table is at least 3NF or the exception is documented
- [ ] Constraints, indexes, and retention are defined
- [ ] Status updated in `00-index.md`
