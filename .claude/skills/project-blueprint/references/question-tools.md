# Portable Interactive Questions

Use the harness's structured question tool when it is available, with one authoring contract that works in every major harness, and fall back to a numbered plain-text list when it is not.

The tool exposed in the current session is authoritative. Use its actual name and field names; the matrix below is a mapping guide, not a substitute for the tool's schema.

## Harness matrix

| Harness | Tool (as exposed to the model) | Questions per call | Header | Options | Multi-select | Free text |
|---|---|---|---|---|---|---|
| OpenCode | `question` | 1+ (batch up to 3) | max 30 chars (use ≤12) | array of `{label, description}` (use 2–3) | `multiple: true` | always added |
| Claude Code | `AskUserQuestion` | 1–4 (batch up to 3) | max 12 chars | 2–4, `{label, description}` (use 2–3) | `multiSelect: true` | always added ("Other") |
| Codex CLI / IDE | `request_user_input` | 1–3 | max 12 chars | up to 3, `{label, description}` | not supported | add an `Other` option, or omit `options` for a free-form question |
| Antigravity IDE / CLI | `ask_question` | 1+ (batch up to 3) | no header field | at least 2 plain strings, no descriptions | `is_multi_select: true` | always added ("Other") |
| Gemini CLI | `ask_user` | 1–4 (batch up to 3) | max 16 chars (use ≤12) | 2–4, `{label, description}` (use 2–3) | `multiSelect: true` | use `type: "text"` for free-form questions |
| GitHub Copilot (VS Code) | `askQuestions` (`vscode_askQuestions`) | 1+ (batch up to 3) | short; keep ≤12 chars | `{label, description, recommended}` (use 2–3) | `multiSelect: true` | on by default (`allowFreeformInput`) |
| Cursor | `AskQuestion` | 1+ (batch up to 3) | no header field | at least 2, `{id, label}` (use 2–3) | `allow_multiple` / `allowMultiple` (use the flag name in the exposed schema) | always added ("Other") |
| Cline / Roo / Kilo | `ask_followup_question` | 1 per call | none | 2–5 plain strings (use 2–3) | not supported | user can always type an answer |
| Other harnesses | any structured question tool | use its schema | — | — | — | if none, use the plain-text fallback |

Harness notes:

- **OpenCode**: `question` with `questions: [{ header, question, options: [{ label, description }], multiple? }]`. A free-text option is added automatically; never add an `Other` option yourself.
- **Claude Code**: `AskUserQuestion` with `questions: [{ header, question, options: [{ label, description }], multiSelect? }]`.
- **Codex**: `request_user_input` with `questions: [{ id, header, question, options: [{ label, description }] }]`. `id` is snake_case. Put the recommended option first and suffix its label with `(Recommended)`. Without a multi-select flag, ask multi-select batches as a plain-text checklist. The tool is exposed only when collaboration/plan tools are enabled (for example Plan mode); when it is not in the tool list, use the fallback.
- **Antigravity**: `ask_question` with `questions: [{ question, options: ["...", "..."], is_multi_select? }]`. There is no header or description field; put the recommended answer first and mark it `(Recommended)`. The UI adds numbering, free-form "Other", and multi-select wording, so do not add `Other` or "select all that apply". The tool is available in interactive sessions; if it is not exposed, use the fallback.
- **Gemini CLI**: `ask_user` with `questions: [{ header, question, type: "choice" | "text" | "yesno", options: [{ label, description }], multiSelect? }]`. Choice options require both `label` and `description`.
- **GitHub Copilot (VS Code)**: `askQuestions` with `questions: [{ header, question, options: [{ label, description?, recommended? }], multiSelect?, allowFreeformInput? }]`. Headers must be unique within a call. `allowFreeformInput` defaults to true; omit `options` for a pure free-text question. If the tool is disabled, or the session runs in autopilot/auto-reply mode, the tool returns an auto-generated answer instead of a user answer — do not treat it as a real answer; use the fallback.
- **Cursor**: `AskQuestion` with `questions: [{ id, prompt, options: [{ id, label }], allow_multiple? }]` (the ACP schema names the multi-select field `allowMultiple` — follow whichever the exposed schema uses). It can be unavailable for some models or modes and auto-skips in headless runs; if the answer is skipped without user input, use the fallback.
- **Cline / Roo / Kilo**: `ask_followup_question` takes one question with 2–5 suggested answers; call it once per question in the batch.

## Portable authoring contract

Author every question to the strictest limits so the same bank works unchanged in every harness:

1. **At most 3 questions per call.** This fits Codex (3), Claude Code and Gemini CLI (4), and the unlimited tools. Wait for the answers before the next call.
2. **Header 12 characters or fewer.** Use a short chip label such as `Frontend`, `Backup & DR`, or `Security`. If the tool has no header field, skip it. Keep headers unique within a call.
3. **One-sentence question ending in `?`.** Make it self-contained. Do not write "select all that apply" or similar — some UIs add that wording themselves.
4. **2–3 options for single-select questions; 2–4 options for multi-select questions.** Option labels are 1–5 words and must be plain-language: when a term is technical or an acronym, add a short gloss in the label (for example `Data privacy (UU PDP / GDPR)`, `Card payments (PCI-DSS)`, `Health data (HIPAA)`) and spell out the meaning in the description — some UIs show only the label. Put a one-line description after the label, separated by ` — `, and mark the recommended option with `(Recommended)` as the first option.
5. **Free text is always reachable.** Never add an `Other` option when the tool adds one automatically (OpenCode, Claude Code, Antigravity, Cursor, GitHub Copilot). On tools without an automatic free-text path (Codex), either add an explicit `Other` option or ask the question without options. In the plain-text fallback, invite the user to type their own answer.
6. **Multi-select only where the tool supports it.** Send multi-select questions with the harness flag (`multiple`, `multiSelect`, `is_multi_select`, `allow_multiple` / `allowMultiple`). Never split one multi-select question into several single-select questions. If the tool has no multi-select flag (Codex, Cline/Roo/Kilo), ask that batch as a plain-text checklist.
7. **Translate everything** — header, question, labels, and descriptions — into the user's language.
8. **Never invent answers.** A skipped, empty, cancelled, or auto-generated response is not an answer. Re-ask in plain text or record the item as open.

## Mapping the bank to each harness

The question bank in `references/discovery.md` stores each option as:

```text
- `Label (Recommended)` — one-line description
```

When calling a tool:

- `label`: the backticked label text.
- `description`: the text after ` — `. Required for Gemini CLI choice options; recommended everywhere else. Omit where the tool has no description field (Antigravity, Cursor) — the label alone is the option string.
- `header`: the `- header:` value; omit where the tool has no header field.
- `multiSelect` / `multiple` / `is_multi_select` / `allow_multiple` (or `allowMultiple`): `true` only for questions whose heading contains `(multi-select)`.

For Antigravity, pass option strings as `"Label"` (label only, no description), recommended first.

For GitHub Copilot, also set `recommended: true` on the recommended option when the field exists in the schema.

## Plain-text fallback

Use this format when no structured tool is available, the tool fails, or the conversation is in a non-interactive mode. Ask at most 3 questions per message.

```text
**1. Frontend** — Which frontend framework do you want (the screens users see)?
- A. Next.js (React) (Recommended) — React framework with server rendering; good default for web apps.
- B. React (Vite single-page) — Single-page app that runs in the browser; simpler hosting.
- C. Vue / Nuxt / SvelteKit — Alternative component-based frameworks.

Answer with a letter, the label, your own answer, or `default` (recommended options for this round).
```

For a multi-select question, add "Select all that apply." and ask the user to reply with all matching letters or their own list.

Translate the answer line and the keyword hint into the user's language. In Indonesian, reply `default` or `rekomendasi` (or `pakai rekomendasi`) for the current round, and `default untuk sisanya` or `pakai rekomendasi untuk sisanya` for all remaining rounds.

If the user replies `default` (or its localized equivalent) during a round, choose the `(Recommended)` option for every question in that round that has one; if they reply `default for the rest` (Indonesian: `default untuk sisanya`), apply that to all remaining rounds too. Never invent an answer for a question without a `(Recommended)` option — ask it explicitly or record it as open in `docs/00-index.md`.

## Recovery rules

- If a structured call fails validation (header too long, too many options, unknown field), trim to the limits above and retry once.
- If the retry fails, or the tool is missing or disabled, switch to the plain-text fallback for that batch and continue the workflow.
- If the tool returns an auto-skipped or auto-generated answer (Copilot autopilot, Cursor headless, cancelled prompt), do not record it as the user's choice; ask the batch again as a numbered list.
- If the user answers a batch in free text instead of picking options, accept it and record the answer.
- If the user writes `default`, `recommended`, or similar free text (Indonesian: `default`, `rekomendasi`, `pakai rekomendasi`), select the `(Recommended)` option for every question in that round that has one. If they say `default for the rest` / `use recommended defaults` (Indonesian: `default untuk sisanya`, `pakai rekomendasi untuk sisanya`), apply it to all remaining rounds. Questions without a `(Recommended)` option (for example existing design/docs/code, sensitive data, compliance, timeline, or deploy target) are never guessed — re-ask them or mark them open in `docs/00-index.md`. Show the applied defaults in the summary and continue.
