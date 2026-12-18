# Web Launch Checklist — {{PROJECT_NAME}}

| Field | Value |
|---|---|
| Release / phase | [Fill: phase-NN or release] |
| Prepared by | [Fill: agent/role] |
| Date | [Fill: YYYY-MM-DD] |
| User confirmation | [Fill: name + date] |
| Gate | WR-01 |

> **Conditional, evidence-based gate.** Complete this checklist for any browser-accessible UI before deployment (Gate 2, item `WR-01`), and re-verify the live items after deploy (Gate 3, `PD-09`). Mark `[x]` only when the evidence exists. Mark `N/A` with a one-line reason only when an item truly does not apply to the project scope. The user confirms waivers in `docs/00-index.md` §2.4; the AI must never confirm or waive on the user's behalf. A failing applicable item blocks deployment.

## Applicability

Fill this table first, then use the **Applies to** column to decide which items are `N/A`.

| Question | Answer |
|---|---|
| Does the project have a browser-accessible UI? | [Fill: Yes / No] |
| Is it public-facing (visitors outside the team)? | [Fill: Yes / No] |
| Should public pages be indexed by search engines? | [Fill: Yes / No / Mixed] |

Applies-to key:

- **Web UI** — any browser-accessible UI, public or internal.
- **Public web** — public-facing pages: landing, marketing, storefront, public web app.
- **Indexed web** — public pages that search engines should index.

If the project has no web UI, mark every item `N/A` with the reason "No web UI", link this checklist in `docs/12-deployment-plan.md`, and record `WR-01` as `N/A`.

## A. Appearance, navigation and UX

- [ ] **WL-01 Real-device mobile check** (`Web UI`). Tested on at least one real phone (record model + OS), not only a desktop simulator: menus and drawers are not clipped, touch targets are at least 44×44 px, body text is readable without zoom, and no page scrolls horizontally or overlaps content. Evidence: device model + screenshots of each key page.
- [ ] **WL-02 One clear goal per page** (`Web UI`). Every page has exactly one primary goal (buy, register, read, or contact) recorded in `docs/09-uiux-spec.md` §4; competing actions are visually secondary.
- [ ] **WL-03 Specific CTA copy** (`Web UI`). Primary buttons name the action and object (for example "Beli Sekarang", "Lihat Harga", "Chat WhatsApp", "Daftar Gratis"); generic labels such as "Mulai", "Klik Di Sini", or "Pelajari Lagi" are replaced. The primary CTA is visible without scrolling on mobile.
- [ ] **WL-04 Contact easy to find** (`Public web`). The chosen contact channel (WhatsApp, email, or contact form) appears in the header, footer, and near the primary CTA; links are tappable and tested (`wa.me`, `mailto:`, form submit). Mark `N/A` if the product has no visitor contact path.
- [ ] **WL-05 Menus and links work** (`Web UI`). Every navigation item, footer link, CTA, and in-page anchor is checked: no wrong destination, dead link, empty route, or placeholder page. External links open as specified.
- [ ] **WL-06 Helpful 404 page** (`Web UI`). Wrong or moved URLs show a branded 404 page with a way forward: link to the home page, search (when the site has search), and contact or primary CTA — not bare error text.
- [ ] **WL-07 Text contrast clear** (`Web UI`). Body text meets at least 4.5:1 contrast and large text, buttons, icons, and form controls meet at least 3:1 (WCAG 2.2 AA); no light-gray text on white. Contrast pairs are documented in `docs/09-uiux-spec.md` §10.1 and checked manually plus with an automated check (for example axe or Lighthouse).

## B. Conversion, forms and trust

- [ ] **WL-08 Real social proof** (`Public web`). Marketing claims are backed by real evidence: reviews, portfolio, product photos, numbers, or case studies, with the source and permission recorded in `docs/02-prd.md` §10. Unverifiable superlatives ("terbaik", "terpercaya", "nomor 1") are removed. Mark `N/A` if the page makes no trust claims.
- [ ] **WL-09 Easy to complete forms** (`Web UI`, when forms exist). Forms ask only for necessary data, mark required fields, use visible labels (not placeholder-only), and show specific error messages that explain what is wrong and how to fix it — not only a red border.
- [ ] **WL-10 Form confirmation message** (`Web UI`, when forms exist). After submit, the user sees a confirmation with what was received, expected response time, and the next step; no silent redirect or dead end. Double-submit is prevented or handled.
- [ ] **WL-11 Privacy policy page** (`Web UI`, when personal data is collected). A short linked page explains what data is collected (forms, analytics, newsletter, WhatsApp), why, how long it is kept, who it is shared with, and how to contact the owner; it is linked from the footer and near forms and matches `docs/03-srs.md` NFR privacy rows.

## C. SEO, branding and sharing

- [ ] **WL-12 Unique page titles** (`Web UI`). Every page has a unique, descriptive browser title in the format `<Page> | <Brand>` (for example `Harga Jasa Desain | Namamu`), recorded in `docs/09-uiux-spec.md` §14.
- [ ] **WL-13 Meta description** (`Indexed web`). Every indexable page has a unique, natural-language meta description that summarizes the page; no keyword stuffing and no empty or duplicated descriptions.
- [ ] **WL-14 Open Graph preview image** (`Public web`). Important pages have a dedicated Open Graph image (plus a default fallback), 1200×630, reachable by an absolute URL; the shared link preview is checked (for example WhatsApp or a social debugger).
- [ ] **WL-15 Favicon** (`Web UI`). The brand logo or symbol is installed as favicon (ICO/PNG/SVG plus apple-touch-icon as needed) and appears in the browser tab.
- [ ] **WL-16 Image alt text** (`Web UI`). Informative images (products, diagrams, portfolio, team) have functional alt text describing their purpose; decorative images use empty alt; no filename-only alt text such as `IMG_001`.

## D. Technical, data and testing

- [ ] **WL-17 Robots.txt and noindex** (`Indexed web`). `robots.txt` is valid; staging/preview environments send `noindex`; production does not accidentally block important pages with `noindex`, `robots.txt` disallow, or auth walls. Checked with a crawler or Search Console URL inspection.
- [ ] **WL-18 Sitemap submitted** (`Indexed web`). The sitemap lists only pages intended for indexing (no 404, redirect, or noindex URLs); it is reachable in production, ownership is verified in Google Search Console (or equivalent), and submission is recorded.
- [ ] **WL-19 Analytics from day one** (`Public web`). Analytics is installed and receiving data in production before launch; it tracks traffic source, exit/outbound pages, and CTA/form conversion events listed in `docs/09-uiux-spec.md` §15. Consent and privacy disclosures match `docs/03-srs.md` and the privacy policy. Mark `N/A` only if the user chose "None for now" in discovery; record the gap.
- [ ] **WL-20 Cross-device and cross-browser testing** (`Web UI`). Tested on a real phone, a laptop, and an older or low-end device, across Chrome, Safari, Firefox, and Edge where available (at least Chrome, Safari, and one more). The compatibility matrix in `docs/11-test-plan.md` is filled; defects are logged and fixed or explicitly accepted.

## Evidence

Record one row per item. Link screenshots, logs, URLs, or device notes — not just "ok".

| ID | Result (Pass / Fail / N/A) | Evidence (link, screenshot, log) | Verified by | Date |
|---|---|---|---|---|
| WL-01 | | | | |
| WL-02 | | | | |
| WL-03 | | | | |
| WL-04 | | | | |
| WL-05 | | | | |
| WL-06 | | | | |
| WL-07 | | | | |
| WL-08 | | | | |
| WL-09 | | | | |
| WL-10 | | | | |
| WL-11 | | | | |
| WL-12 | | | | |
| WL-13 | | | | |
| WL-14 | | | | |
| WL-15 | | | | |
| WL-16 | | | | |
| WL-17 | | | | |
| WL-18 | | | | |
| WL-19 | | | | |
| WL-20 | | | | |

## Sign-off

| Role | Name | Date | Decision |
|---|---|---|---|
| Agent (prepared) | [Fill] | [Fill] | Prepared |
| User (confirmed) | [Fill] | [Fill] | [Fill: Confirmed / Changes requested / N/A] |

Record the gate result (`WR-01`) and the evidence summary in `docs/12-deployment-plan.md` §10. After deploy, re-check the live items (at least WL-12–WL-19) and record the result for Gate 3 (`PD-09`).
