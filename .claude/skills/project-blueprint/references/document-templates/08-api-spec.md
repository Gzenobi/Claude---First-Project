# 08 — API Specification

| Field | Value |
|---|---|
| Project | {{PROJECT_NAME}} |
| Document ID | API |
| Version | 0.1 |
| Status | Draft |
| Owner | [Fill] |
| Created | {{DATE}} |
| Last updated | {{DATE}} |
| Related | SRS, LLD, TDD |

> **User verification required (before coding).** The user must read and sign off on this document in `docs/00-index.md` §2 before the AI starts coding.

## 1. Conventions

| Item | Value |
|---|---|
| Base URL | [Fill: e.g. https://api.example.com/v1] |
| Style | REST / GraphQL / tRPC |
| Versioning | [Fill: URL prefix / header] |
| Format | JSON (UTF-8) |
| Naming | camelCase fields, plural resources |
| OpenAPI file | [Fill: path, e.g. docs/openapi.yaml] |

## 2. Authentication and authorization

| Topic | Value |
|---|---|
| Scheme | [Fill: Bearer JWT / session cookie] |
| Token lifetime | [Fill] |
| Refresh | [Fill] |
| MFA | Required for privileged roles |
| Authorization | RBAC; [Fill roles] |
| Rate limit | [Fill: e.g. 100 req/min per user] |

## 3. Headers

| Header | Direction | Required | Notes |
|---|---|---|---|
| Authorization | Request | Yes | Bearer token |
| Content-Type | Request | Yes | application/json |
| X-Request-Id | Both | No | Trace correlation |

## 4. Error format

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable message",
    "details": [{ "field": "email", "issue": "invalid format" }],
    "request_id": "req_..."
  }
}
```

| HTTP status | Code | Meaning |
|---|---|---|
| 400 | VALIDATION_ERROR | Invalid input |
| 401 | UNAUTHENTICATED | Missing/invalid credentials |
| 403 | FORBIDDEN | Authenticated but not allowed |
| 404 | NOT_FOUND | Resource does not exist |
| 409 | CONFLICT | State conflict |
| 429 | RATE_LIMITED | Too many requests |
| 500 | INTERNAL_ERROR | Unexpected failure (no internals leaked) |

## 5. Pagination, filtering, sorting

| Feature | Convention |
|---|---|
| Pagination | [Fill: cursor or page/limit] |
| Filtering | [Fill] |
| Sorting | [Fill] |

## 6. Endpoints

| ID | Method | Path | Auth | Role | Description |
|---|---|---|---|---|---|
| EP-01 | POST | /auth/login | No | — | Log in |
| EP-02 | GET | /users/me | Yes | any | Current user |
| EP-03 | [Fill] | [Fill] | [Fill] | [Fill] | [Fill] |

### EP-01 — POST /auth/login

**Request**

```json
{
  "email": "user@example.com",
  "password": "string"
}
```

**Response 200**

```json
{
  "access_token": "string",
  "expires_in": 3600
}
```

**Errors**: 400, 401, 429.

## 7. Webhooks and events

| Event | Trigger | Payload | Retry | Signature |
|---|---|---|---|---|
| [Fill] | [Fill] | [Fill] | [Fill] | [Fill: HMAC] |

## 8. Idempotency

[Fill: which POST/PUT endpoints accept Idempotency-Key and how duplicates are handled.]

## 9. Changelog

| Version | Date | Change |
|---|---|---|
| 0.1 | {{DATE}} | Initial draft |

## Completion checklist

- [ ] Every endpoint has request/response examples
- [ ] Auth and roles documented per endpoint
- [ ] Error format consistent
- [ ] OpenAPI file exists and matches this document
- [ ] Status updated in `00-index.md`
