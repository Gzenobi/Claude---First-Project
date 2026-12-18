# Optional Skill Integrations

Project Blueprint can optionally install and use two third-party skills. They are **opt-in**: never install or use them without the user's explicit "yes" from the interactive question in discovery Round 4.

| ID | Repository | What it adds | Used in |
|---|---|---|---|
| `ui-ux-pro-max` | https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | UI/UX design intelligence: design systems, styles, palettes, typography, UX rules, stack guidance | Phase 2 (`09-uiux-spec.md`), UI phases in Phase 4 |
| `security-audit` | https://github.com/cloudflare/security-audit-skill | Security review workflows: threat model draft, diff review, full codebase audit | Gate 1 (threat model), Phase 4 (diff review), Gate 2 / Gate 3 (audit evidence) |

## When to ask (discovery Round 4)

Ask after the tech stack rounds (Round 3) and before the delivery rounds (Round 5), using the portable question protocol in `references/question-tools.md`. Order:

1. `ui-ux-pro-max` — only if the project has a UI (web, mobile, or desktop frontend). Skip and record "Not relevant" for API-only/CLI projects.
2. `security-audit` — always.

Ask both questions in one call (2 questions, within the 3-question limit). Options for each question (labels match `references/discovery.md` Round 4):

- **`Yes, install & use (Recommended)`**: install into the harness skills directory, then load and use the skill.
- **`Yes, already installed`**: verify it exists and use it without installing.
- **`No, skip`**: skip; fall back to the blueprint's own templates and checklists.

**If the project already has a design (Q1.6 is `Screen designs or mockups` or `Design system or brand`):** present Q4.1 with `No, skip` first and marked `(Recommended)` — description `Keep the existing design as source of truth; build 09-uiux-spec.md from it.` The tool must never generate a replacement design system or brand when one already exists. If the user still chooses an install option, record that it is limited to UX, accessibility, and stack guidance. Record `Skipped — existing design` in the Integrations table when skipped for this reason.

Record the answers in the "Integrations" table of `docs/00-index.md`.

## Skills directory

The skills directory is the parent of this skill's base directory (for example `~/.config/opencode/skills`). If that is not writable or the harness uses another location, use this table:

| Harness | Skills directory |
|---|---|
| OpenCode | `~/.config/opencode/skills/` |
| Claude Code | `~/.claude/skills/` |
| Codex | `~/.codex/skills/` |
| Cursor | `~/.cursor/skills/` or `~/.agents/skills/` |
| GitHub Copilot | `~/.copilot/skills/` or `~/.agents/skills/` |
| Gemini CLI | `~/.gemini/skills/` or `~/.agents/skills/` |
| Antigravity | `~/.gemini/config/skills/` (global) or `.agents/skills/` in the workspace; older IDE builds: `~/.gemini/antigravity/skills/` |

Call it `<skills-dir>` below. After installing, verify `<skills-dir>/<skill-id>/SKILL.md` exists. Tell the user that a `/reload` or a new session may be needed before the new skill appears in the skill list; if it is not loadable yet, read `<skills-dir>/<skill-id>/SKILL.md` directly and follow it.

## Installing `ui-ux-pro-max`

Prerequisite: Python 3 (`python3 --version`) for its search script. No external Python packages.

Portable install (git clone + copy, works without npm):

```sh
TMP="$(mktemp -d)"
git clone --depth 1 https://github.com/nextlevelbuilder/ui-ux-pro-max-skill.git "$TMP/ui-ux-pro-max-skill"
cp -r "$TMP/ui-ux-pro-max-skill/.claude/skills/ui-ux-pro-max" "<skills-dir>/ui-ux-pro-max"
rm -rf "$TMP"
test -f "<skills-dir>/ui-ux-pro-max/SKILL.md"
```

Alternative official CLI (needs Node/npm):

```sh
npm install -g ui-ux-pro-max-cli
uipro init --ai opencode --global     # or: --ai claude, --ai codex, ...
```

Updating: re-run the clone + copy, or `uipro update` when installed via the CLI.

## Installing `security-audit`

Prerequisites: Node.js 18+, git, and a harness that can start sub-agents.

Upstream install (copy, do not symlink — as the upstream README requires):

```sh
git clone https://github.com/cloudflare/security-audit-skill.git ~/src/security-audit-skill
mkdir -p "<skills-dir>"
rm -rf "<skills-dir>/security-audit"
cp -rL ~/src/security-audit-skill/skills/security-audit "<skills-dir>/security-audit"
test -f "<skills-dir>/security-audit/SKILL.md"
```

Updating: `git -C ~/src/security-audit-skill pull` and repeat the copy.

Upstream rules to respect: the skill recommends running audits in a disposable container or VM, and asks the user before launching agents or fetching dependency data. Follow the skill's own cost, approval, and sandbox guidance.

## Using the skills in the workflow

### `ui-ux-pro-max`

1. Load it via the harness skill tool (ID `ui-ux-pro-max`).
2. **Phase 2 — `09-uiux-spec.md`**: use its `--design-system` flow (pattern, style, colors, typography, effects) and UX guidance to fill the UI/UX specification. If you persist a design system (`design-system/<slug>/MASTER.md`), link it from `09-uiux-spec.md`.
3. **Phase 4 — UI phases**: load it for component, styling, accessibility, and stack-specific UI implementation guidance.
4. **Existing design override**: when screen designs, a design system, or brand guidelines already exist (Q1.6), skip the `--design-system` generation flow. Use the tool only for UX, accessibility, and stack guidance while the existing design stays the visual source of truth; record extracted tokens and components in `09-uiux-spec.md` §10–§14 as described in `SKILL.md` Phase 2.

### `security-audit`

1. Load it via the harness skill tool (ID `security-audit`).
2. **Gate 1 / Phase 4 — threat model** (optional): once the repository has code, use its threat-model draft mode to produce `THREAT-MODEL.md`; link it from the SAD STRIDE section.
3. **Phase 4 — diff review**: use its diff review mode for changes/PRs when practical.
4. **Gate 2 (required when enabled)**: run its audit workflow (full/unit review) before deploy; attach the report path as Gate 2 evidence. Critical/high findings must be fixed or explicitly accepted with an owner and expiry — same rule as every other gate item.
5. **Gate 3**: confirm findings are closed or accepted.
6. If the audit cannot run (missing prerequisites, no sub-agents, cost declined), say so explicitly and fall back to the built-in Gate 2 checklist — never claim an audit happened.

## Rules

- Never install a third-party skill without the user's explicit interactive confirmation.
- Never modify third-party skill files.
- If the project already has a visual design, design system, or brand, never use `ui-ux-pro-max` to replace it; recommend `No, skip` and keep the existing design as source of truth.
- If the user picks "already installed", verify `<skills-dir>/<id>/SKILL.md`; if missing, tell the user and ask whether to install.
- If the harness cannot load external skills, record the integration as unavailable and fall back to the built-in templates/checklists.
- After installing, record the final status in `docs/00-index.md`.
