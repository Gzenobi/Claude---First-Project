# Discovery Question Bank

Use this in Phase 0. Ask in the user's language, in rounds that fit the portable question contract in `references/question-tools.md`.

**Opening hint:** at the start of discovery, tell the user once (in their language) that they can reply `default` at any round to accept the recommended options for that round, or `default for the rest` to accept them for all remaining rounds. For Indonesian, for example: "Kapan aja kamu bisa balas `default` untuk pakai rekomendasi di round ini, atau `default untuk sisanya` untuk semua round berikutnya." Questions without a recommended option (for example existing design/docs/code, sensitive data, compliance, timeline, or deploy target) still need their explicit answer.

## How to ask

1. **Use the harness's structured question tool when available.** OpenCode `question`, Claude Code `AskUserQuestion`, Codex `request_user_input`, Antigravity `ask_question`, Gemini CLI `ask_user`, GitHub Copilot `askQuestions`, Cursor `AskQuestion`, Cline/Roo/Kilo `ask_followup_question`, or any other multiple-choice prompt tool. See `references/question-tools.md` for the field mapping.
2. **One round = one tool call.** Every round below holds at most 3 questions, the strictest per-call limit (Codex). Wait for the answers, then run the next round.
3. **Portable limits:** header ≤12 characters, 2–3 options for single-select questions, 2–4 options for multi-select questions, option label 1–5 words, recommended option first with `(Recommended)`, and a one-line description per option. **Plain language:** never leave a bare acronym or technical term as the only clue — put a short gloss in the label (for example `Data privacy (UU PDP / GDPR)`, `Card payments (PCI-DSS)`, `Health data (HIPAA)`) and spell out the meaning in the description; some UIs show only the label.
4. **Translate** every header, question, option label, and description into the user's language.
5. **Free text is always allowed.** OpenCode, Claude Code, Antigravity, Cursor, and Copilot add a free-text option automatically, so never add an `Other` option yourself. On Codex, add an `Other` option only when you need a free-text escape, or omit `options` for a free-form question.
6. **Multi-select questions** (marked in the heading): pass the harness multi-select flag (`multiple`, `multiSelect`, `is_multi_select`, `allow_multiple` / `allowMultiple`). On tools without multi-select (Codex, Cline/Roo/Kilo), ask that round as a plain-text checklist.
7. **No structured tool, or the tool fails?** Ask the same round as a numbered plain-text list (format in `references/question-tools.md`) and accept free-form answers.
8. **Fast path ("default"):** if the user types `default`, `recommended`, or `use recommended defaults` (or the equivalent in their language — for Indonesian: `default`, `rekomendasi`, or `pakai rekomendasi`), choose the `(Recommended)` option for every question in that round that has one. If they say `default for the rest` / `use recommended defaults for the rest` (Indonesian: `default untuk sisanya` or `pakai rekomendasi untuk sisanya`), apply it to all remaining rounds as well. Never invent an answer for a question without a `(Recommended)` option — ask it explicitly or record it as open in `docs/00-index.md`. Show every applied default in the confirmation summary.
9. **Never invent answers** for data sensitivity, compliance, budget, timeline, or deploy target. If the user skips a question, re-ask it or mark it open in `docs/00-index.md`.
10. **Free-text questions** (problem statement, custom features) still get preset options, but invite the user to type their own answer.

## Round 0 — Project mode

Ask this first, before any business or technical question: the answer decides which documents are generated and which rounds are skipped. If the user already wrote "lean mode" / "mode lean" or asked for specific documents in their first message, skip this question and set the matching mode; confirm the choice in the summary.

### Q0.1 — Project documentation mode

- header: `Mode`
- question: `How much documentation should this project get?`
- options:
  - `Full blueprint (Recommended)` — All 14 project documents, the 21-doc agent pack, full discovery, and all gates.
  - `Lean mode` — Core documents only for small or solo projects; security gates stay mandatory.
  - `Custom subset` — Pick exactly which documents to generate; the rest are marked N/A.

**Small-project recommendation:** when the project is clearly small or solo (one developer, single app, no compliance regime, tight timeline), move `Lean mode` first and mark it `(Recommended)` instead of `Full blueprint`, so the fewer generated documents are realistically read in full; explain the trade-off (core set only, skipped docs marked `N/A`, upgrade later via `CR-xx`). Otherwise keep `Full blueprint (Recommended)`. Record the chosen mode and reason in the summary. All security gates and user verification stay mandatory in every mode.

Mode behavior:

- **Full blueprint** — Every round below (1A–5D, Round 6), all 14 project documents + index, the 21-document agent pack + index. The `default` fast path picks this option when it is the recommended one.
- **Lean mode** — Keep Rounds 1A–1C, 2A–2B, 3A–3C, 5C–5D (only for web UIs), and Round 6. Skip Round 4 and record both optional skills as `No — lean mode` in the Integrations table. Skip Rounds 5A–5B and record the defaults in the Project brief: Team size `Solo`, Repo layout `Monorepo (one repo)`, Environments `Dev + production`, Release strategy `Simple recreate`. Generate only the core documents + index (`00-index`, `01-brd`, `02-prd`, `03-srs`, `04-sad`, `07-ddd`, `08-api-spec`*, `09-uiux-spec`*, `11-test-plan`, `12-deployment-plan`, `14-drp`) and the core agent pack (`README`, `00-project-rules`, `03-orchestrator`, `04-planner-agent`, `12-reporter-agent`, `14-project-memory`, `15-workflow`, `20-roadmap`); `05-hld`, `06-lld`, `10-tdd`, and `13-operations-runbook` are marked `N/A`. All three checklists, user verification, and every security gate stay mandatory. (* `08-api-spec` and `09-uiux-spec` are `N/A` only when the project has no API or UI.)
- **Custom subset** — Ask which documents the user wants (plain text is fine) and mark the rest `N/A` in the tracker; the security-relevant documents (`03-srs`, `04-sad`, `07-ddd`, `14-drp` when applicable) and all gates stay mandatory unless the user explicitly accepts the risk in `docs/00-index.md` §2.4.

Record the chosen mode in the Project brief row `Project mode` of `docs/00-index.md`.

## Round 1A — Business and users

### Q1.1 — Project type

- header: `Project type`
- question: `What kind of project are we building?`
- options:
  - `Web app` — Browser-based app with pages and a server.
  - `Mobile app` — Android/iOS app, with or without a server.
  - `API/CLI or desktop app` — Backend service, command-line tool, or desktop program.

### Q1.2 — Primary users

- header: `Main users`
- question: `Who are the primary users?`
- options:
  - `Internal team` — Employees or internal team members.
  - `Businesses / developers` — Companies, teams, or developers who will build on it.
  - `Consumers (general public)` — Everyday people using the product directly.

### Q1.3 — Main problem

- header: `Main goal`
- question: `What problem should this project solve?`
- options:
  - `Operational efficiency` — Reduce manual work and record keeping.
  - `Sales & growth` — Reach customers or increase sales.
  - `Data & collaboration` — Manage data cleanly or coordinate team work.

## Round 1B — Timeline and scale

### Q1.4 — Target release

- header: `Release`
- question: `When is the target for v1?`
- options:
  - `Under 1 month` — Ship v1 within four weeks.
  - `1–3 months` — Typical v1 timeline.
  - `Over 3 months` — Longer build; phase it carefully.

### Q1.5 — Initial scale

- header: `Scale`
- question: `How many users do you expect at launch?`
- options:
  - `Small (< 100)` — Fewer than 100 users at launch.
  - `Medium (100–10,000)` — Hundreds to ten thousand users at launch.
  - `Large (10,000+)` — More than ten thousand users at launch.

## Round 1C — Existing design, documents, and code

Ask these three questions explicitly: they describe what already exists, so none has a `(Recommended)` option and the `default` fast path never answers them. They make the skill work for brownfield projects and for projects whose design is already done.

### Q1.6 — Existing design assets (multi-select)

- header: `Designs`
- question: `Which design or brand assets already exist?`
- options:
  - `None — new design` — No screen designs, design system, or brand assets yet.
  - `Screen designs or mockups` — Figma, wireframes, prototypes, or screenshots of existing screens.
  - `Design system or brand` — Logo, colors, fonts, tokens, or an existing component library.

### Q1.7 — Existing documents and architecture (multi-select)

- header: `Prior docs`
- question: `Which project documents or architecture already exist?`
- options:
  - `None — new documents` — No architecture, database, API, or business docs yet.
  - `Architecture or system design` — Diagrams, module breakdowns, or decided tech stack notes.
  - `Data model or endpoints` — Existing database schema, entity-relationship diagram, or API contract.
  - `Business or product docs` — Existing business case, product requirements, or requirement notes.

### Q1.8 — Existing code or repository

- header: `Codebase`
- question: `Is there existing code or a repository to extend?`
- options:
  - `No — new repository` — Start a new codebase from scratch.
  - `Yes — existing repository` — Extend or refactor a codebase that already exists.
  - `Yes — prototype only` — Reference a throwaway prototype or partial code.

**Collect existing assets before Round 2:** ask the user for links, exports, or file paths (Figma or screenshots, design tokens or brand guide, existing BRD/PRD/ERD/architecture/API documents, repository URL or local path). If the user shares local files, copy design references into `docs/design/` only with their consent; never commit secrets, customer data, or PII. Record every source in the Project brief rows `Design source` and `Existing docs & code` (or `None — new design` / `None — new project`), and list design sources in `09-uiux-spec.md` §9.

Existing assets are **source of truth** inputs:

- Read existing design and documents before asking questions they already answer; confirm the summary with the user instead of re-asking.
- Existing screen designs, design systems, and brand assets must not be redesigned or replaced. Extract their tokens, typography, components, and brand assets into `09-uiux-spec.md` §10–§14; record contrast or accessibility problems as findings and `[NEEDS CLARIFICATION]` / open questions.
- For Q4.1, when screen designs or a design system/brand exist, use the existing-design variant described there (`No, skip` recommended).
- Existing architecture, schema, API contracts, and code become the as-is baseline (`04-sad.md` §1.1, `07-ddd.md`, `08-api-spec.md`, `11-test-plan.md` §1.1). Do not rewrite them from scratch without explicit user approval.

## Round 2A — Scope, data, and compliance

All three questions are multi-select. If the active tool has no multi-select flag (for example Codex `request_user_input`), ask this round as a plain-text checklist with "Select all that apply."

### Q2.1 — Core features (multi-select)

- header: `v1 features`
- question: `Which features are must-have for v1?`
- options:
  - `Login & users` — User accounts, roles, and permissions.
  - `Core data management` — Create, view, edit, and delete the main records.
  - `Dashboard & reports` — Summary views, charts, and exportable reports.
  - `Notifications & integrations` — Email/WhatsApp alerts, payments, or connections to other services.

### Q2.2 — Sensitive data (multi-select)

- header: `Sensitive`
- question: `What sensitive data will be stored?`
- options:
  - `None` — Public or internal non-sensitive data only.
  - `Personal data` — Names, emails, phones, or addresses (privacy rules such as UU PDP apply).
  - `Payment data` — Card details or payment transactions (PCI-DSS card-security rules apply).
  - `Health data` — Medical records or other special-category personal data.

### Q2.3 — Compliance (multi-select)

- header: `Compliance`
- question: `Which compliance rules apply (privacy, payment cards, health data)?`
- options:
  - `None` — No formal compliance rules apply.
  - `Data privacy (UU PDP / GDPR)` — Indonesia's UU PDP and EU GDPR rules for personal data.
  - `Card payments (PCI-DSS)` — Security standard for handling payment card data.
  - `Health data (HIPAA)` — US privacy and security rules for medical records.

## Round 2B — Availability

### Q2.4 — Availability target

- header: `Availability`
- question: `How reliable must the service be (uptime target)?`
- options:
  - `99.9% (Recommended)` — Standard uptime; about 43 minutes of downtime per month.
  - `99%` — Best effort for non-critical services; about 7 hours downtime per month.
  - `99.99%` — Mission-critical high availability; about 4 minutes downtime per month.

## Round 3A — Application and data stack

If the user has no preference, propose one stack based on the project type with a one-line reason per choice and mark it `(Recommended)`; move the `(Recommended)` marker to the option that fits the chosen stack. Unlisted stacks (for example Laravel, Bun/Hono, Rust) can be typed via free text.

### Q3.1 — Frontend

- header: `Frontend`
- question: `Which frontend framework do you want (the screens users see)?`
- options:
  - `Next.js (React) (Recommended)` — React framework with server rendering; good default for web apps.
  - `React (Vite single-page)` — Single-page app that runs in the browser; simpler hosting.
  - `Vue / Nuxt / SvelteKit` — Alternative component-based frameworks.

If the project is mobile, ask `Which mobile framework do you want?` with `React Native (Expo) (Recommended)`, `Flutter`, and `Native (Swift/Kotlin)` instead. If the project is API/CLI only, skip this question and record "None — API/backend only".

### Q3.2 — Backend

- header: `Backend`
- question: `Which backend technology do you want (the server side)?`
- options:
  - `Node.js (NestJS / Express)` — Same language as a JavaScript frontend.
  - `Go (Chi / Gin)` — Simple, fast, and low memory use.
  - `Python (FastAPI / Django)` — Fast to build with a large ecosystem.

### Q3.3 — Database

- header: `Database`
- question: `Which database do you want (where the data is stored)?`
- options:
  - `PostgreSQL (Recommended)` — Relational SQL database with strict data rules and a strong ecosystem.
  - `MySQL / MariaDB / SQLite` — Familiar relational SQL alternatives.
  - `Document database (MongoDB)` — Flexible document-style store (NoSQL) instead of tables.

## Round 3B — Auth, hosting, and CI/CD

### Q3.4 — Authentication

- header: `Auth`
- question: `Which login and account system do you want?`
- options:
  - `Auth.js / NextAuth (Recommended)` — Self-hosted login library for JavaScript frameworks.
  - `Managed (Clerk / Auth0 / Supabase)` — Hosted login service; less maintenance, usually paid.
  - `Keycloak (self-hosted)` — Self-hosted identity server; supports single sign-on (SSO).

### Q3.5 — Hosting

- header: `Hosting`
- question: `Where will the app be hosted?`
- options:
  - `Vercel / Netlify / Cloudflare (Recommended)` — Managed cloud hosting for web apps, easy deploys.
  - `Virtual server (Hetzner/DigitalOcean)` — Rented virtual private server (VPS); full control, low monthly cost.
  - `Cloud (AWS / GCP / Azure)` — Amazon, Google, or Microsoft cloud services for scale and compliance.

### Q3.6 — CI/CD

- header: `CI/CD`
- question: `Which CI/CD platform do you want (automated build and tests)?`
- options:
  - `GitHub Actions (Recommended)` — Built into GitHub; runs tests and deploys automatically.
  - `GitLab CI` — Built into GitLab; runs tests and deploys automatically.
  - `Not sure` — Use the recommended default for the chosen host.

## Round 3C — Monitoring and backup

### Q3.7 — Observability

- header: `Monitoring`
- question: `Which monitoring setup do you want (errors, logs, uptime)?`
- options:
  - `Sentry + Grafana Cloud (Recommended)` — Hosted error tracking, logs, and dashboards.
  - `Sentry + self-hosted stack` — Self-hosted error tracking with Prometheus and Grafana dashboards.
  - `Cloud-native` — CloudWatch or Cloud Monitoring from your cloud provider.

### Q3.8 — Backup and DR

- header: `Backup & DR`
- question: `Which backup and disaster-recovery setup do you want?`
- options:
  - `Cloud snapshots + locked storage (Recommended)` — Automated snapshots plus locked object storage (3-2-1-1-0 backup rule).
  - `Managed DB backups` — Provider database backups plus a locked, undeletable copy.
  - `Self-hosted + offline drive` — Own server plus rotated offline drives.

## Round 4 — Optional skill integrations

Ask after the tech stack rounds and before delivery. See `references/integrations.md` for install steps, prerequisites, and how each skill is used in the workflow. Ask both questions in one call (2 questions). Skip Q4.1 for API-only/CLI projects and record "Not relevant" in `docs/00-index.md`. In Lean mode, skip this round and record both integrations as `No — lean mode` in `docs/00-index.md`.

### Q4.1 — UI/UX Pro Max (only if the project has a UI)

- header: `UI/UX skill`
- question: `Should we install and use the ui-ux-pro-max skill for interface design?`
- options:
  - `Yes, install & use (Recommended)` — Install into your AI tool's skills folder; use it for 09-uiux-spec.md and UI phases.
  - `Yes, already installed` — Verify the existing installation and use it as-is.
  - `No, skip` — Build 09-uiux-spec.md from the built-in template only.

**Existing-design variant (Q1.6 is `Screen designs or mockups` or `Design system or brand`):** move `No, skip` first and mark it `(Recommended)` with the description `Keep the existing design as source of truth; build 09-uiux-spec.md from it.` If the user still chooses an install option, use `ui-ux-pro-max` only for UX, accessibility, and stack guidance — never to replace the existing design system or brand. Record the choice in the Integrations table (`Skipped — existing design` when skipped for this reason).

### Q4.2 — Security Audit (always)

- header: `Security`
- question: `Should we install and use the Cloudflare security-audit skill for security reviews?`
- options:
  - `Yes, install & use (Recommended)` — Install into your AI tool's skills folder; use it for the security threat review and Gate 2 audit evidence.
  - `Yes, already installed` — Verify the existing installation and use it as-is.
  - `No, skip` — Use the built-in Gate 2 checklist only.

## Round 5A — Team and environments

In Lean mode, skip Rounds 5A–5B and record these defaults in the Project brief: Team size `Solo`, Repo layout `Monorepo (one repo)`, Environments `Dev + production`, Release strategy `Simple recreate`.

### Q5.1 — Team size

- header: `Team size`
- question: `How big is the team?`
- options:
  - `Solo (Recommended)` — One developer; keep process lightweight.
  - `2–5 people` — Small team; light coordination.
  - `6+ people` — Larger team; explicit handoffs matter.

### Q5.2 — Repository layout

- header: `Repo layout`
- question: `One repository or separate repositories?`
- options:
  - `Monorepo (one repo) (Recommended)` — One repository holding the app and packages.
  - `Separate repositories` — One repository per service or app.
  - `Not sure` — Use the recommended default.

### Q5.3 — Environments

- header: `Environments`
- question: `Which environments do you need?`
- options:
  - `Dev + staging + prod (Recommended)` — Development, pre-release staging, and live production.
  - `Dev + production` — Development and live production only; lighter setup.
  - `Dev only for now` — Single development environment to start.

## Round 5B — Release strategy

### Q5.4 — Release strategy

- header: `Release`
- question: `Which release strategy do you prefer?`
- options:
  - `Simple recreate (Recommended)` — Stop, replace, start; simplest for small apps.
  - `Rolling` — Replace instances gradually with no downtime.
  - `Blue-green / canary` — Two side-by-side environments or a gradual rollout to a small share of users.

## Round 5C — Web visibility and conversion (only if the project has a web UI)

Ask only when the project has a web UI (for example Q1.1 is `Web app` or a public-facing site). For API/CLI/mobile-only/desktop-only projects, skip Rounds 5C and 5D and record "N/A — no web UI" for the web launch fields. If the project has a UI but is private/internal, still ask Q5.6 and Q5.7.

### Q5.5 — Search visibility

- header: `Search`
- question: `Should search engines show the public pages in results?`
- options:
  - `Public and indexed (Recommended)` — Public pages meant to appear in Google results.
  - `Private / internal` — Login-only or internal tool; hidden from search engines.
  - `Mixed (public + app)` — Public marketing pages plus a private app.

### Q5.6 — Conversion goal

- header: `Goal`
- question: `What is the primary action visitors should take?`
- options:
  - `Contact or inquiry` — WhatsApp, email, or contact form messages.
  - `Purchase or order` — Checkout, cart, or order form.
  - `Sign up or book` — Account registration, booking, or demo request.

### Q5.7 — Contact channel

- header: `Contact`
- question: `Which contact channel should be easy to find?`
- options:
  - `WhatsApp` — Tap-to-chat link with a monitored number.
  - `Email or form` — Contact form and/or email address.
  - `No contact channel` — Product has no visitor contact path.

## Round 5D — Web measurement (only if the project has a web UI)

### Q5.8 — Analytics

- header: `Analytics`
- question: `Which analytics setup do you want from launch (visitor tracking)?`
- options:
  - `Privacy-friendly (Recommended)` — Traffic tracking without cookies (for example Plausible or Umami).
  - `Google Analytics 4` — Google Analytics with a consent banner when required.
  - `None for now` — No visitor analytics at launch; record the gap.

## Round 6 — Project identity (plain text)

Ask in normal chat (free-form):

1. Project name (display name and folder name)?
2. Where should the project folder be created?

## Output

Record all answers in the "Project brief" section of `docs/00-index.md`, including the `Project mode` row, the tech stack decision table, and the Integrations table (status of `ui-ux-pro-max` and `security-audit`, or `No — lean mode`). Record the Round 1C answers in the brief's `Design source` and `Existing docs & code` rows and in the scope boundaries (§1.1), and use them to fill the as-is baseline sections (`04-sad.md` §1.1, `09-uiux-spec.md` §9–§14, `11-test-plan.md` §1.1) — or write `None — new design` / `None — new project`. In Lean mode, also record the defaulted Team size, Repo layout, Environments, and Release strategy answers from Round 5A–5B. Record the Round 5C–5D answers in the brief's Web presence, Primary conversion goal, Contact channel, and Analytics rows (or "N/A — no web UI") and use them to fill `09-uiux-spec.md` §4–§6 and §14–§15, `03-srs.md` NFR-13–NFR-16, and `11-test-plan.md` §9, then confirm the summary with the user before scaffolding. Questions, option labels, and documents are written in the user's language (for example Indonesian input produces Indonesian documents); keep template headings in canonical English and filenames unchanged.

## Tech stack decision table

Fill this in the project brief. Every choice needs a reason.

| Layer | Choice | Reason | Alternatives considered |
|---|---|---|---|
| Frontend | | | |
| Backend | | | |
| Database | | | |
| Auth | | | |
| Hosting | | | |
| CI/CD | | | |
| Observability | | | |
| Backup/DR | | | |
