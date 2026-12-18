# 11 — Test Plan

| Field | Value |
|---|---|
| Project | {{PROJECT_NAME}} |
| Document ID | TEST |
| Version | 0.1 |
| Status | Draft |
| Owner | [Fill: QA lead] |
| Created | {{DATE}} |
| Last updated | {{DATE}} |
| Related | SRS, TDD, Deployment Plan |

> **User verification required (before QA).** The user must read and sign off on this document in `docs/00-index.md` §2 before QA execution starts.

## 1. Scope

[Fill: what is tested and what is explicitly not.]

### 1.1 Existing test baseline

Record the current test, build, and lint result before changing anything. For a new project, write `None — new project`. For an existing repository, run its existing checks and paste the real result — this baseline is what regression detection depends on.

| Baseline check | Command | Result | Date |
|---|---|---|---|
| [Fill: e.g. existing unit tests, build, lint] | [Fill: command] | [Fill: e.g. 42 passed, 0 failed] | [Fill: YYYY-MM-DD] |

## 2. Test strategy

| Level | Scope | Tool | When |
|---|---|---|---|
| Unit | Functions/components | [Fill] | Every commit |
| Integration | API + DB | [Fill] | Every PR |
| E2E | Critical journeys | [Fill] | Pre-deploy |
| Security | SAST/DAST/deps/secrets | [Fill] | Every PR + pre-deploy |
| Performance | [Fill] | [Fill] | Pre-release |
| UAT | Business acceptance | Manual | Pre-release |

## 3. Environments

| Environment | URL | Data | Access |
|---|---|---|---|
| Development | [Fill] | Synthetic | [Fill] |
| Staging | [Fill] | Anonymized | MFA |
| Production | [Fill] | Real | MFA + least privilege |

## 4. Test data

- No production PII in dev/staging.
- Seed data script: [Fill]
- Data reset procedure: [Fill]

## 5. Entry and exit criteria

### Entry

- [ ] Build deployed to test environment
- [ ] Migrations applied
- [ ] Test data ready

### Exit

- [ ] All Must-priority test cases pass
- [ ] No open critical/high defects
- [ ] Security scans clean or accepted
- [ ] Restore drill passed (0 errors)
- [ ] Web launch checklist complete with evidence (`docs/checklists/web-launch.md`, `WR-01`) when the project has a web UI; N/A recorded otherwise
- [ ] Gate 2 evidence recorded

## 6. Test cases

| ID | Requirement | Scenario | Steps | Expected | Priority | Result |
|---|---|---|---|---|---|---|
| TC-01 | FR-01 | Happy path | [Fill] | [Fill] | Must | Not run |
| TC-02 | FR-01 | Invalid input | [Fill] | [Fill] | Must | Not run |
| TC-03 | NFR-03 | MFA enforced | [Fill] | [Fill] | Must | Not run |

## 7. Security testing

| Test | Tool / method | Frequency | Pass criteria |
|---|---|---|---|
| SAST | [Fill] | Every PR | No critical/high |
| Dependency audit | [Fill] | Every PR | No critical/high |
| Secret scan | [Fill] | Every PR | 0 findings |
| DAST | [Fill] | Pre-deploy | No critical/high |
| AuthZ tests | Manual/automated | Pre-deploy | No privilege bypass |
| Rate limit test | [Fill] | Pre-deploy | 429 as designed |

## 8. Backup restore test

| Item | Value |
|---|---|
| Frequency | At least monthly |
| Procedure | See DRP restore section |
| Pass criteria | Restored data matches, 0 errors |
| Evidence | Log + screenshot + date |

## 9. Web quality and compatibility tests

Applies to projects with a web UI; otherwise write "N/A — no web UI". Each check maps to an item in `docs/checklists/web-launch.md` (`WL-01`–`WL-20`).

### 9.1 Compatibility matrix

Test on real devices and real browsers, not only a desktop simulator or one browser. Record the exact device, OS, and browser version.

| Device / browser | OS / version | Viewport | Owner | Result |
|---|---|---|---|---|
| Real Android phone (mid-range) | [Fill] | [Fill: e.g. 390×844] | [Fill] | Not run |
| Real iPhone (Safari) | [Fill] | [Fill: e.g. 390×844] | [Fill] | Not run |
| Older / low-end device | [Fill] | [Fill] | [Fill] | Not run |
| Desktop — Chrome | [Fill] | ≥ 1280 px | [Fill] | Not run |
| Desktop — Safari | [Fill] | ≥ 1280 px | [Fill] | Not run |
| Desktop — Firefox | [Fill] | ≥ 1280 px | [Fill] | Not run |
| Desktop — Edge | [Fill] | ≥ 1280 px | [Fill] | Not run |

### 9.2 Web launch test cases

| ID | WL item | Scenario | Expected | Priority | Result |
|---|---|---|---|---|---|
| TC-W01 | WL-01 | Open key pages on a real phone | Menus not clipped, touch targets ≥ 44×44 px, no horizontal scroll, text readable without zoom | Must | Not run |
| TC-W02 | WL-02–WL-03 | Review every page goal and primary CTA copy | One primary goal per page; CTA names the action and object; visible without scrolling on mobile | Must | Not run |
| TC-W03 | WL-05 | Click every nav, footer, CTA, and anchor link | No wrong destination, dead link, empty route, or placeholder page | Must | Not run |
| TC-W04 | WL-06 | Open a wrong or moved URL | Branded 404 with home link, search (if the site has search), and contact/primary CTA | Must | Not run |
| TC-W05 | WL-07 | Check contrast tokens and run axe or Lighthouse | Body text ≥ 4.5:1, UI/large text ≥ 3:1; no light-gray text on white | Must | Not run |
| TC-W06 | WL-09–WL-10 | Submit forms empty, invalid, then valid | Required fields marked; specific error messages; confirmation with received data, response time, next step; no double submit | Must | Not run |
| TC-W07 | WL-11 | Inspect footer and form privacy links | Privacy policy page exists, lists data collected and usage, matches SRS; links work | Must | Not run |
| TC-W08 | WL-12–WL-15 | View page source and check share preview | Unique titles `<Page> \| <Brand>`, unique meta descriptions, Open Graph image renders, favicon shows in tab | Must | Not run |
| TC-W09 | WL-16 | Inspect informative and decorative images | Functional alt text for products/diagrams/portfolio; empty alt for decorative; no `IMG_001`-style alt | Should | Not run |
| TC-W10 | WL-17–WL-18 | Fetch `robots.txt`, inspect meta robots, list sitemap URLs and Search Console status | Staging `noindex`; production important pages indexable; sitemap only indexable URLs and submitted | Must | Not run |
| TC-W11 | WL-19 | Verify analytics before launch and events on production after deploy | Analytics receives traffic; traffic source, exit pages, and CTA/form events visible; consent matches privacy policy | Must | Not run |
| TC-W12 | WL-20 | Run the compatibility matrix above | Pass on Chrome, Safari, Firefox, Edge and real devices, or issues logged and explicitly accepted | Must | Not run |

### 9.3 Evidence

Record for each test: device/browser + version, screenshot or URL/log, date, and the matching `WL-xx` row in `docs/checklists/web-launch.md`. Any failed applicable item is a defect; blockers must be fixed or explicitly accepted before Gate 2 (`WR-01`). Summarize final results in `docs/12-deployment-plan.md` §10.

## 10. Defect management

| Severity | Definition | Response |
|---|---|---|
| Critical | Data loss, auth bypass, outage | Fix before release |
| High | Major feature broken | Fix before release |
| Medium | Workaround exists | Schedule |
| Low | Cosmetic | Backlog |

## 11. Schedule and roles

| Activity | Owner | Start | End |
|---|---|---|---|
| [Fill] | [Fill] | [Fill] | [Fill] |

## 12. Approval

| Role | Name | Date | Decision |
|---|---|---|---|
| QA lead | [Fill] | [Fill] | [Fill] |

## Completion checklist

- [ ] Must-priority requirements have test cases
- [ ] Security and restore tests included
- [ ] Web quality and compatibility tests included (or N/A for non-web projects)
- [ ] Exit criteria match Gate 2
- [ ] Status updated in `00-index.md`
