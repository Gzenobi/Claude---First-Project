# 02 — PRD: Product Requirement Document

| Field | Value |
|---|---|
| Project | {{PROJECT_NAME}} |
| Document ID | PRD |
| Version | 0.1 |
| Status | Draft |
| Owner | [Fill: product owner] |
| Created | {{DATE}} |
| Last updated | {{DATE}} |
| Related | BRD, SRS, UI/UX Spec |

> **User verification required (before coding).** The user must read and sign off on this document in `docs/00-index.md` §2 before the AI starts coding.

## 1. Product vision

[Fill: one paragraph — what the product is, for whom, and why it wins.]

## 2. Goals and non-goals

### Goals

- [Fill]

### Non-goals (v1)

- [Fill]

## 3. Target users and personas

| Persona | Role | Key need | Pain today |
|---|---|---|---|
| P-01 | [Fill] | [Fill] | [Fill] |
| P-02 | [Fill] | [Fill] | [Fill] |

## 4. User journeys

[Fill: 3–5 short numbered journeys, e.g. "Sign up → create first item → invite team".]

1. [Fill]
2. [Fill]

## 5. User stories

| ID | As a | I want | So that | Priority | Acceptance criteria |
|---|---|---|---|---|---|
| US-01 | [Fill] | [Fill] | [Fill] | Must | [Fill] |
| US-02 | [Fill] | [Fill] | [Fill] | Should | [Fill] |

## 6. Functional requirements

| ID | Requirement | Related BR | Related story | Priority |
|---|---|---|---|---|
| FR-01 | [Fill] | BR-01 | US-01 | Must |
| FR-02 | [Fill] | BR-01 | US-02 | Should |

## 7. Non-functional summary

[Fill: brief summary — full details in SRS section 5.]

| Area | Target |
|---|---|
| Performance | [Fill] |
| Availability | [Fill] |
| Security | MFA, least privilege, 3-2-1-1-0 backups (see SRS/SAD) |
| Scalability | [Fill] |
| Compliance | [Fill] |
| Accessibility | WCAG 2.2 AA (see UI/UX spec §11) |
| SEO and sharing | Unique titles, meta descriptions, Open Graph images, favicon (see UI/UX spec §14) |
| Analytics and privacy | Analytics live at launch; privacy policy and consent documented (see SRS) |

## 8. Release scope

| Release | Included features | Target date |
|---|---|---|
| MVP | [Fill] | [Fill] |
| v1.1 | [Fill] | [Fill] |

## 9. Success metrics

| Metric | Baseline | Target | Measured by |
|---|---|---|---|
| [Fill] | [Fill] | [Fill] | [Fill] |

## 10. Web conversion and trust (only if the project has a web UI)

Fill this section for any browser-accessible UI; otherwise write "N/A — no web UI" and mark the related web launch checks `N/A`. Page-level copy and placement live in `docs/09-uiux-spec.md` §4–§6 and §14–§15.

| Item | Value |
|---|---|
| Primary conversion goal | [Fill: contact/lead, purchase, or sign-up/booking] |
| Contact channels | [Fill: WhatsApp / email / form, or N/A] |
| Response time promise | [Fill: e.g. replies within 1 business day] |
| Analytics tool and owner | [Fill: e.g. Plausible, GA4, none for now] |
| Privacy policy route and owner | [Fill: /privacy, owner] |

### 10.1 Trust and social proof inventory

Use only real, verifiable proof; remove empty claims ("terbaik", "terpercaya", "nomor 1"). Tracked by `docs/checklists/web-launch.md` WL-08.

| Claim | Proof type (review / portfolio / product photo / number / case study) | Source | Permission recorded (Y/N) | Shown on |
|---|---|---|---|---|
| [Fill] | [Fill] | [Fill] | [Fill] | [Fill] |

## 11. Dependencies and assumptions

- [Fill]

## 12. Open questions

| ID | Question | Owner | Due |
|---|---|---|---|
| Q-01 | [Fill] | [Fill] | [Fill] |

## 13. Approval

| Role | Name | Date | Decision |
|---|---|---|---|
| Product owner | [Fill] | [Fill] | [Fill] |

## Completion checklist

- [ ] All `[Fill: ...]` placeholders replaced
- [ ] Every user story has acceptance criteria
- [ ] Functional requirements map to BRD IDs
- [ ] Web conversion, trust proof, contact channels, analytics, and privacy policy defined (or N/A)
- [ ] Status updated in `00-index.md`
