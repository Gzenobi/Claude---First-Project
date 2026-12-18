# 18 — Testing Standard

| Field | Value |
|---|---|
| Project | {{PROJECT_NAME}} |
| Pack | Vibe Coding |
| Version | 0.1 |
| Status | Draft |
| Created | {{DATE}} |
| Related | Test Plan (`docs/11-test-plan.md`) |

## 1. Levels and targets

| Level | Scope | Tool | Target |
|---|---|---|---|
| Unit | Functions/components | [Fill] | [Fill: e.g. 80% critical paths] |
| Integration | API + DB | [Fill] | All endpoints |
| E2E | Critical journeys | [Fill] | Login + core flows |
| Security | Authz, input, secrets | [Fill] | Every release |
| Performance | Key endpoints | [Fill] | [Fill] |
| Compatibility | Real devices and browsers (Chrome, Safari, Firefox, Edge) | Manual / device lab | Pre-release |
| Web launch | Mobile UX, links, 404, contrast, forms, privacy, SEO metadata, robots/sitemap, analytics | Manual + automated (axe/Lighthouse, link crawl) | Pre-release |

## 2. Test rules

- Every change ships with tests.
- Regression test for every fixed defect.
- Tests are deterministic; no sleeps unless unavoidable.
- No production PII in fixtures.
- One behavior per test; clear arrange/act/assert.
- Test names describe behavior, not implementation.
- Never skip or delete a failing test to make CI pass.
- For web UIs, test on at least one real phone (not only a desktop simulator) and record the device model, OS, and browser version.
- Before release, execute `docs/checklists/web-launch.md` (`WL-01`–`WL-20`) and fill the compatibility matrix in `docs/11-test-plan.md` §9; failed applicable items block Gate 2 (`WR-01`).
- Check links, the 404 page, contrast, form labels/errors/confirmation, privacy policy links, titles/meta/OG/favicon, alt text, `robots.txt`/noindex, sitemap, and analytics events — not just happy-path UI.

## 3. Commands

| Task | Command |
|---|---|
| Unit tests | [Fill] |
| Integration tests | [Fill] |
| E2E tests | [Fill] |
| Coverage | [Fill] |
| Lint | [Fill] |

## 4. Fixtures and data

| Item | Rule |
|---|---|
| Factories | [Fill] |
| Seed data | Synthetic only |
| Reset | [Fill: per-test transaction / script] |
| Secrets | Dummy values only |

## 5. Evidence

- CI run link or log
- Coverage summary
- Security scan result
- Restore drill log (when applicable)
- Compatibility matrix (device, OS, browser version + result)
- Web launch checklist evidence rows (`WL-01`–`WL-20`, or `N/A — no web UI`)

## 6. Done criteria

- [ ] Tests added for the change
- [ ] All suites pass
- [ ] Coverage meets target
- [ ] Web quality and compatibility checks pass for touched pages, or `N/A — no web UI`
- [ ] Evidence recorded in the phase file
- [ ] Test plan updated when scope changes
