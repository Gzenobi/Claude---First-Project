# 06 — LLD: Low-Level Design

| Field | Value |
|---|---|
| Project | {{PROJECT_NAME}} |
| Document ID | LLD |
| Version | 0.1 |
| Status | Draft |
| Owner | [Fill] |
| Created | {{DATE}} |
| Last updated | {{DATE}} |
| Related | HLD, TDD, DDD, API Spec |

## 1. Scope

[Fill: which modules this document details.]

## 2. Project structure

```text
[Fill: repository/folder layout with short comments]
```

## 3. Module design

Repeat this block per module.

### 3.1 Module M-01 — [Name]

| Field | Value |
|---|---|
| Responsibility | [Fill] |
| Depends on | [Fill] |
| Exposes | [Fill] |
| Owner | [Fill] |

**Key functions / classes**

| Name | Input | Output | Behavior | Errors |
|---|---|---|---|---|
| [Fill] | [Fill] | [Fill] | [Fill] | [Fill] |

**Pseudocode / algorithm**

```text
[Fill: step-by-step logic for the non-obvious parts]
```

## 4. Database access

[Fill: ORM/query layer, transactions, connection pooling, read/write split.]

| Operation | Tables | Transaction boundary | Notes |
|---|---|---|---|
| [Fill] | [Fill] | [Fill] | [Fill] |

## 5. API implementation notes

| Endpoint | Handler | Validation | Authorization | Notes |
|---|---|---|---|---|
| [Fill] | [Fill] | [Fill] | [Fill] | [Fill] |

## 6. Error handling

| Code | Condition | User message | Log level | Retry |
|---|---|---|---|---|
| [Fill] | [Fill] | [Fill] | [Fill] | [Fill] |

## 7. Configuration

| Variable | Purpose | Required | Default | Secret? |
|---|---|---|---|---|
| [Fill] | [Fill] | Yes/No | [Fill] | Yes/No |

Secrets are provided by the secret manager, never committed. `.env.example` documents names only.

## 8. Logging and telemetry

| Event | Level | Fields | PII risk |
|---|---|---|---|
| [Fill] | Info/Error | [Fill] | [Fill: redact if needed] |

## 9. Testing hooks

[Fill: seams for unit/integration tests, factories, fixtures, test DB strategy.]

## 10. Coding standards

- [Fill: language style guide, formatter, linter]
- [Fill: naming conventions]
- [Fill: commit message convention]
- [Fill: branch strategy]

## 11. Dependencies

| Package | Version | Purpose | License | Risk |
|---|---|---|---|---|
| [Fill] | [Fill] | [Fill] | [Fill] | [Fill] |

## Completion checklist

- [ ] Every module has functions, errors, and config documented
- [ ] Secrets are referenced, never inlined
- [ ] Status updated in `00-index.md`
