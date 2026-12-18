#!/usr/bin/env bash
#
# Project Blueprint — deterministic document validator
#
# Usage:
#   validate-docs.sh <project-dir> [--quiet]
#
# Exit codes:
#   0  no errors (warnings allowed)
#   1  errors found
#   2  usage error or missing prerequisite
#
# Deterministic checks:
#   - determine the project mode (Full blueprint vs Lean mode) from 00-index.md;
#     Lean mode requires only the core agent pack and skips docs marked N/A
#   - required project files exist (docs marked N/A in 00-index.md tracker are skipped)
#   - no unresolved placeholders ([Fill], [Fill: ...], {{NAME}}, TODO, TBD, [NEEDS CLARIFICATION])
#     outside fenced code blocks and inline code
#   - balanced Markdown code fences
#   - required Mermaid diagrams and hard-rule anchors (3-2-1-1-0, MFA, RTO/RPO, 3NF, erDiagram)
#   - scope contract (§1.1), verification assets (Decisions to confirm §2.4, coverage map §2.6),
#     existing-asset records (Design source, as-is baseline, design sources, test baseline), execution readiness (§2.5), pre-execution checklist, memory handoff
#   - web launch checklist (WR-01) and web launch anchors in 09-uiux-spec, 11-test-plan, 12-deployment-plan
#   - relative Markdown links to other .md files resolve
#   - .env is git-ignored, .env.example exists, no .env-like file is tracked
#
# The manual, read-only analysis lives in references/consistency-check.md.

set -euo pipefail

ERRORS=0
WARNINGS=0
QUIET=0

usage() {
  cat <<'EOF'
Usage: validate-docs.sh <project-dir> [--quiet]

Deterministic document checks for a generated Project Blueprint project.
Exit code 0 = no errors, 1 = errors found, 2 = usage error.
EOF
}

case "${1:-}" in
  -h|--help|"")
    usage
    exit 0
    ;;
esac

TARGET="$1"
shift || true

for arg in "$@"; do
  case "$arg" in
    --quiet) QUIET=1 ;;
    *)
      echo "error: unknown option: $arg" >&2
      usage >&2
      exit 2
      ;;
  esac
done

command -v perl >/dev/null 2>&1 || {
  echo "error: perl is required" >&2
  exit 2
}

if [[ ! -d "$TARGET" ]]; then
  echo "error: project directory not found: $TARGET" >&2
  exit 2
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
TPL_DIR="$SKILL_DIR/references/document-templates"
VIBE_DIR="$SKILL_DIR/references/vibe-coding"

if [[ ! -d "$TPL_DIR" || ! -d "$VIBE_DIR" ]]; then
  echo "error: run this script from the project-blueprint skill (references/ not found)" >&2
  exit 2
fi

TARGET="$(cd "$TARGET" && pwd)"
DOCS="$TARGET/docs"

# Project mode: Lean mode projects mark skipped documents N/A in 00-index.md and
# ship only the core agent pack. Anything else is treated as Full blueprint.
MODE="full"
if [[ -f "$DOCS/00-index.md" ]] && grep -Eq '^\|[[:space:]]*Project mode[[:space:]]*\|[[:space:]]*Lean mode[[:space:]]*\|' "$DOCS/00-index.md"; then
  MODE="lean"
fi
LEAN_AGENT_DOCS=" README.md 00-project-rules.md 03-orchestrator.md 04-planner-agent.md 12-reporter-agent.md 14-project-memory.md 15-workflow.md 20-roadmap.md "

error() {
  ERRORS=$((ERRORS + 1))
  printf 'ERROR: %s\n' "$*"
}

warn() {
  WARNINGS=$((WARNINGS + 1))
  printf 'WARN:  %s\n' "$*"
}

ok() {
  if [[ "$QUIET" != "1" ]]; then
    printf 'ok:    %s\n' "$*"
  fi
}

# A document listed with status N/A in docs/00-index.md is optional.
is_na_doc() {
  local name="$1"
  local index="$DOCS/00-index.md"
  [[ -f "$index" ]] || return 1
  grep -Eq "\|[[:space:]]*${name}[[:space:]]*\|[[:space:]]*N/A[[:space:]]*\|" "$index"
}

# check_required <relative-path> <allow-na: 0|1>
check_required() {
  local rel="$1"
  local allow_na="$2"
  local path="$TARGET/$rel"

  if [[ -f "$path" ]]; then
    ok "exists: $rel"
  elif [[ "$allow_na" == "1" ]] && is_na_doc "$(basename "$rel")"; then
    ok "marked N/A in 00-index tracker: $rel"
  else
    error "missing required file: $rel"
  fi
}

# check_contains <relative-path> <needle> <label> <allow-na: 0|1>
check_contains() {
  local rel="$1"
  local needle="$2"
  local label="$3"
  local allow_na="$4"
  local path="$TARGET/$rel"

  [[ -f "$path" ]] || return 0
  if [[ "$allow_na" == "1" ]] && is_na_doc "$(basename "$rel")"; then
    return 0
  fi

  if grep -qF -- "$needle" "$path"; then
    ok "$label"
  else
    error "$label (missing '$needle' in $rel)"
  fi
}

echo "== Required files =="
ok "project mode: $MODE"

check_required "README.md" 0
check_required "AGENTS.md" 0
check_required ".env.example" 0
check_required ".gitignore" 0

for tpl in "$TPL_DIR"/*.md; do
  check_required "docs/$(basename "$tpl")" 1
done

for tpl in "$VIBE_DIR"/*.md; do
  base="$(basename "$tpl")"
  if [[ "$MODE" == "lean" && "$LEAN_AGENT_DOCS" != *" $base "* ]]; then
    continue
  fi
  check_required "docs/agents/$base" 0
done

check_required "docs/checklists/requirements.md" 0
check_required "docs/checklists/pre-execution.md" 0
check_required "docs/checklists/web-launch.md" 0

echo "== Required content =="

check_contains "docs/04-sad.md" "3-2-1-1-0" "SAD maps the 3-2-1-1-0 backup architecture" 1
check_contains "docs/04-sad.md" "Current state (as-is baseline)" "SAD records the as-is baseline (§1.1)" 1
check_contains "docs/04-sad.md" "MFA" "SAD covers MFA" 1
check_contains "docs/04-sad.md" '```mermaid' "SAD contains Mermaid diagrams" 1
check_contains "docs/14-drp.md" "3-2-1-1-0" "DRP maps the 3-2-1-1-0 backup architecture" 1
check_contains "docs/14-drp.md" "RTO" "DRP defines RTO" 1
check_contains "docs/14-drp.md" "RPO" "DRP defines RPO" 1
check_contains "docs/07-ddd.md" "3NF" "DDD addresses 3NF/BCNF normalization" 1
check_contains "docs/07-ddd.md" "erDiagram" "DDD contains an ERD (Mermaid erDiagram)" 1
check_contains "docs/agents/15-workflow.md" '```mermaid' "Workflow contains Mermaid diagrams" 0
check_contains "docs/00-index.md" "1.1 Scope boundaries" "Index defines the agent-facing scope contract (§1.1)" 0
check_contains "docs/00-index.md" "Project mode" "Index records the project mode" 0
check_contains "docs/00-index.md" "Decisions to confirm" "Index has the Decisions to confirm table (§2.4)" 0
check_contains "docs/00-index.md" "2.6 Verification coverage map" "Index has the verification coverage map (§2.6)" 0
check_contains "docs/00-index.md" "Design source" "Index records the design source row in the project brief" 0
check_contains "docs/00-index.md" "Existing docs & code" "Index records the existing docs and code row in the project brief" 0
check_contains "docs/00-index.md" "2.5 Execution readiness" "Index records execution readiness (§2.5)" 0
check_contains "docs/checklists/pre-execution.md" "G1-14" "Pre-execution checklist is linked to G1-14" 0
check_contains "docs/checklists/web-launch.md" "WR-01" "Web launch checklist is linked to WR-01" 0
check_contains "docs/checklists/web-launch.md" "WL-20" "Web launch checklist covers WL-01–WL-20" 0
check_contains "docs/agents/14-project-memory.md" "Session handoff" "Project memory has a session handoff log" 0
check_contains "docs/03-srs.md" "NFR-16" "SRS defines web quality NFRs (NFR-13–NFR-16)" 1
check_contains "docs/09-uiux-spec.md" "Design sources and wireframes" "UI/UX spec records design sources and wireframes (§9)" 1
check_contains "docs/09-uiux-spec.md" "Page inventory, goals and CTAs" "UI/UX spec defines page goals and CTAs (§4)" 1
check_contains "docs/09-uiux-spec.md" "SEO, share metadata and branding" "UI/UX spec defines SEO and share metadata (§14)" 1
check_contains "docs/09-uiux-spec.md" "Measurement and analytics" "UI/UX spec defines measurement and analytics (§15)" 1
check_contains "docs/11-test-plan.md" "Compatibility matrix" "Test plan defines the compatibility matrix (§9)" 1
check_contains "docs/11-test-plan.md" "Existing test baseline" "Test plan records the existing test baseline (§1.1)" 1
check_contains "docs/12-deployment-plan.md" "Web launch record" "Deployment plan has a web launch record (§10)" 1

echo "== Markdown files =="

while IFS= read -r file; do
  rel="${file#"$TARGET"/}"

  # 1. Unresolved placeholders outside code blocks and inline code.
  while IFS= read -r hit; do
    [[ -z "$hit" ]] && continue
    error "unresolved placeholder in $rel:$hit"
  done < <(perl -ne '
    if (/^[[:space:]]*(```|~~~)/) { $fence = !$fence; next; }
    next if $fence;
    my $line = $_;
    $line =~ s/`[^`]*`//g;
    while ($line =~ /(\[Fill(?::[^\]]*)?\]|\{\{[A-Z0-9_]+\}\}|\[NEEDS CLARIFICATION[^\]]*\]|\bTODO\b|\bTBD\b)/g) {
      print "$.:$1\n";
    }
  ' "$file")

  # 2. Balanced code fences.
  fence_count="$(grep -cE '^[[:space:]]*(```|~~~)' "$file" || true)"
  if [[ $((fence_count % 2)) -ne 0 ]]; then
    error "unbalanced code fences in $rel"
  fi

  # 3. Relative links to other Markdown files resolve.
  while IFS= read -r link; do
    [[ -z "$link" ]] && continue
    if [[ ! -f "$(dirname "$file")/$link" ]]; then
      error "broken Markdown link in $rel -> $link"
    fi
  done < <(perl -ne '
    if (/^[[:space:]]*(```|~~~)/) { $fence = !$fence; next; }
    next if $fence;
    while (/\]\(([^)]+)\)/g) {
      my $t = $1;
      $t =~ s/^<//; $t =~ s/>$//;
      $t =~ s/\s.*$//;
      $t =~ s/#.*$//;
      next if $t eq "" || $t =~ m{^(https?:|mailto:|tel:|data:|/|~)}i;
      next unless $t =~ /\.md$/i;
      print "$t\n";
    }
  ' "$file")
done < <(find "$TARGET" -type d \( -name .git -o -name node_modules \) -prune -o -type f -name '*.md' -print | sort)

echo "== Secrets hygiene =="

if [[ -f "$TARGET/.gitignore" ]]; then
  if grep -Eq '^/?\.env$' "$TARGET/.gitignore"; then
    ok ".gitignore ignores .env"
  else
    error ".gitignore does not ignore .env"
  fi

  if grep -qx '!.env.example' "$TARGET/.gitignore"; then
    ok ".gitignore keeps .env.example"
  else
    warn ".gitignore should contain the line '!.env.example'"
  fi
fi

if [[ -f "$TARGET/.env" ]]; then
  warn ".env exists in the project root (local file only; never commit it)"
fi

if [[ -d "$TARGET/.git" ]] && command -v git >/dev/null 2>&1; then
  tracked="$(git -C "$TARGET" ls-files 2>/dev/null || true)"
  bad_env=""

  while IFS= read -r tracked_file; do
    [[ -z "$tracked_file" ]] && continue
    [[ "$tracked_file" == ".env.example" || "$tracked_file" == */.env.example ]] && continue
    case "$tracked_file" in
      .env|*/.env|.env.*|*/.env.*)
        bad_env="$tracked_file"
        break
        ;;
    esac
  done <<EOF
$tracked
EOF

  if [[ -n "$bad_env" ]]; then
    error "tracked .env-style file in git: $bad_env (only .env.example may be tracked)"
  else
    ok "no tracked .env files"
  fi

  key_files="$(printf '%s\n' "$tracked" | grep -E '(^|/)(id_rsa|id_ed25519)$|\.(pem|key|p12|pfx)$' | grep -v '\.example$' || true)"
  if [[ -n "$key_files" ]]; then
    warn "tracked key-like files (verify they are not secrets): $(printf '%s' "$key_files" | tr '\n' ' ')"
  fi
fi

echo
echo "Summary: $ERRORS error(s), $WARNINGS warning(s)"

if [[ "$ERRORS" -gt 0 ]]; then
  echo "Result: FAIL"
  exit 1
fi

echo "Result: PASS"
