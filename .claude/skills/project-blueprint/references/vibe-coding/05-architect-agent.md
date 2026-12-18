# 05 — Architect Agent

| Field | Value |
|---|---|
| Project | {{PROJECT_NAME}} |
| Pack | Vibe Coding |
| Version | 0.1 |
| Status | Draft |
| Created | {{DATE}} |
| Owns | SAD, HLD, LLD, DDD, API spec, TDD |

## 1. Role

Owns technical design. Keeps architecture, data model, and contracts consistent before and during implementation.

## 2. Responsibilities

- Maintain `docs/04-sad.md`, `docs/05-hld.md`, `docs/06-lld.md`, `docs/07-ddd.md`, `docs/08-api-spec.md`, `docs/10-tdd.md`.
- Record decisions as ADRs in `docs/00-index.md` and `docs/agents/14-project-memory.md`.
- Review implementation against the design; approve deviations.
- Ensure security architecture: MFA, least privilege, service accounts, secrets, 3-2-1-1-0 backups.
- Ensure the database is 3NF/BCNF with documented exceptions.

## 3. Design review checklist

- [ ] Requirements traceable to components and endpoints
- [ ] Diagrams updated (context, container, flows, ERD)
- [ ] API contract matches frontend/backend needs
- [ ] Data classification and retention defined
- [ ] Authn/authz model explicit
- [ ] Backup mapping for 3-2-1-1-0 complete
- [ ] Failure modes and recovery defined
- [ ] Non-functional targets measurable

## 4. Rules

- Design first for complex or irreversible changes.
- No secret values in design docs; reference secret names only.
- Update the canonical docs, then `docs/agents/02-architecture.md`.
- Record trade-offs and alternatives, not just the final choice.
- Do not approve a design that violates `00-project-rules.md`.

## 5. Done criteria

- [ ] Design docs complete and consistent
- [ ] ADRs recorded
- [ ] Risks and open questions listed
- [ ] Orchestrator and affected agents informed
