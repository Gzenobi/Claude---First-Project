# Security Baseline

Mandatory security requirements for every project bootstrapped with this skill. These rules feed the SRS, SAD, deployment plan, runbook, and DRP. They are not optional suggestions.

## 1. Data classification

Every data field must be classified before schema design:

| Class | Examples | Handling |
|---|---|---|
| Public | Marketing copy, public catalog | Integrity protection |
| Internal | Operational metrics, internal notes | Access control |
| Confidential | Customer PII, contracts | Encryption at rest and in transit, least privilege |
| Restricted | Credentials, payment data, health data | Secret manager, strict access, audit logging |

Record the classification in the DDD and SRS.

## 2. Backup: 3-2-1-1-0

| Rule | Meaning | Minimum implementation |
|---|---|---|
| **3** | Three copies of data | Production data + 2 backups |
| **2** | Two different media types | Example: block storage snapshots + object storage |
| **1** | One copy offsite | Different region, provider, or physical location |
| **1** | One immutable or offline copy | Object lock / WORM bucket / offline drive |
| **0** | Zero errors on restore test | Latest drill restores successfully and is recorded |

Additional rules:

- Encrypt backups at rest and in transit.
- Separate backup credentials, roles, and accounts from production.
- Test a restore on a schedule (at least monthly) and record the evidence in the DRP.
- A backup that has never been restored is not a backup.

## 3. Access management

### User accounts

- Unique account per person. No shared logins.
- MFA/2FA required for email, cloud, repository, database admin, and backup systems.
- Least privilege via roles, not per-user permissions.
- Quarterly access review; revoke on offboarding.

### Service accounts

- Separate from user accounts. Never used for interactive login.
- Scoped to the minimum permissions needed.
- Credentials stored in a secret manager and rotated on a schedule.
- No wildcard or administrator keys for application runtime.
- Document every service account and its purpose in the runbook.

### Production vs backup separation

- Different credentials, roles, and preferably different accounts.
- Production access must not be able to delete or disable backups.
- Backup access must not be able to modify production.
- Break-glass procedure documented and tested.

## 4. Secrets management

- `.env` files never enter git. `.gitignore` must list `.env` and `.env.*`.
- Commit `.env.example` with placeholder keys only.
- Use a secret manager (cloud secret manager, Vault, 1Password, etc.) for real values.
- Rotate secrets on a schedule and after any suspected leak.
- Run secret scanning in CI (e.g., gitleaks, trufflehog) and block on findings.
- Never log secrets, tokens, or full request headers.

## 5. Application hardening

- TLS everywhere; redirect HTTP to HTTPS; HSTS enabled.
- Security headers: CSP, X-Content-Type-Options, Referrer-Policy, frame-ancestors.
- Validate input server-side; encode output; use parameterized queries.
- Disable debug mode and verbose errors in production.
- Rate limiting and a WAF on public endpoints where available.
- Remove unused endpoints, admin panels, sample apps, and default credentials.
- Keep dependencies patched; commit lockfiles; audit in CI.

## 6. Database rules

- Normalize to 3NF minimum; BCNF where practical.
- Every denormalization needs a written reason in the DDD.
- Use primary keys, foreign keys, unique constraints, and NOT NULL where applicable.
- Application DB users get only the privileges they need; no schema owner at runtime.
- Encrypt data at rest and in transit.
- Migrations are versioned, reviewed, and reversible.
- Define retention and archival rules.

## 7. Logging, monitoring, and audit

- Structured logs with request IDs and timestamps.
- Redact PII and secrets from logs.
- Audit trail for authentication, authorization changes, admin actions, and data exports.
- Alerts with an owner and a threshold for: error rate, latency, saturation, failed logins, backup failures, and certificate expiry.
- Logs and backups must survive the loss of the primary environment.

## 8. The three fundamentals

### Reduce attack surface

- Expose only the ports, services, and endpoints that are required.
- Default-deny firewall and network policies.
- Minimal dependencies; remove unused packages and features.
- No debug endpoints, stack traces, or sample apps in production.

### Harden access

- MFA, least privilege, and role-based access.
- Separate service and user accounts.
- Secrets in a manager, never in code.
- Strong session handling and secure cookies.

### Visibility and recovery

- Centralized logs, metrics, and alerts.
- Audit trail that cannot be silently erased.
- 3-2-1-1-0 backups with tested restores.
- A DRP with real RTO/RPO and contacts.

## 9. Threat modeling

Before development, run a short STRIDE pass on the architecture:

| Threat | Question |
|---|---|
| Spoofing | Can an attacker impersonate a user or service? |
| Tampering | Can data or requests be modified in transit or at rest? |
| Repudiation | Can an action be denied without evidence? |
| Information disclosure | Can sensitive data leak through errors, logs, or APIs? |
| Denial of service | Can a cheap request exhaust resources? |
| Elevation of privilege | Can a low-privilege account gain admin rights? |

Record findings and mitigations in the SAD.
