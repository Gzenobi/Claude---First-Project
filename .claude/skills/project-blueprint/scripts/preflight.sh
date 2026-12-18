#!/usr/bin/env bash
#
# Project Blueprint — deterministic execution-readiness preflight
#
# Usage:
#   preflight.sh <project-dir> [--phase <file>] [--quiet]
#
# Exit codes:
#   0  ready for Phase 4 (warnings allowed)
#   1  not ready (errors found)
#   2  usage error or missing prerequisite
#
# This script checks only deterministic facts. It never replaces the user's
# sign-off or the agent's judgement.
#
# Deterministic checks:
#   - required readiness files exist
#   - validate-docs.sh reports no ERROR
#   - docs/00-index.md has the scope contract (§1.1) and execution-readiness
#     record (§2.5, G1-14)
#   - docs/checklists/pre-execution.md has no unchecked item and is signed off
#   - the active phase file has scope sections, traceable tasks, acceptance
#     criteria, security checks, and an evidence table
#   - docs/agents/14-project-memory.md has a session handoff and a health check
#
# Manual, non-deterministic checks live in references/checklists/pre-execution.md.

set -euo pipefail

ERRORS=0
WARNINGS=0
QUIET=0
PHASE_ARG=""

usage() {
  cat <<'EOF'
Usage: preflight.sh <project-dir> [--phase <file>] [--quiet]

Checks that a generated project is ready for Phase 4 (first line of code).
Exit code 0 = ready, 1 = errors found, 2 = usage error.

Options:
  --phase <file>  Phase file to check, relative to the project or docs/phases.
                  Defaults to the only phase file, or the one marked In progress.
  --quiet         Print only errors and warnings.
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

while [[ $# -gt 0 ]]; do
  case "$1" in
    --phase)
      [[ $# -ge 2 ]] || {
        echo "error: --phase requires a file" >&2
        exit 2
      }
      PHASE_ARG="$2"
      shift 2
      ;;
    --quiet)
      QUIET=1
      shift
      ;;
    *)
      echo "error: unknown option: $1" >&2
      usage >&2
      exit 2
      ;;
  esac
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [[ ! -d "$TARGET" ]]; then
  echo "error: project directory not found: $TARGET" >&2
  exit 2
fi

TARGET="$(cd "$TARGET" && pwd)"
DOCS="$TARGET/docs"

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

require_file() {
  local rel="$1"
  if [[ -f "$TARGET/$rel" ]]; then
    ok "exists: $rel"
  else
    error "missing required file: $rel"
  fi
}

echo "== Readiness files =="

require_file "docs/00-index.md"
require_file "docs/checklists/pre-execution.md"
require_file "docs/agents/14-project-memory.md"
require_file "docs/agents/00-project-rules.md"

echo "== Document validation =="

if [[ -x "$SCRIPT_DIR/validate-docs.sh" || -f "$SCRIPT_DIR/validate-docs.sh" ]]; then
  if validation="$(bash "$SCRIPT_DIR/validate-docs.sh" "$TARGET" --quiet 2>&1)"; then
    ok "validate-docs.sh reports no errors"
  else
    error "validate-docs.sh failed:"
    printf '%s\n' "$validation" | sed 's/^/       /'
  fi
else
  warn "validate-docs.sh not found next to preflight.sh; skipped"
fi

echo "== Scope contract =="

INDEX="$DOCS/00-index.md"
if [[ -f "$INDEX" ]]; then
  if grep -qE '^#{2,3} 1\.1 Scope boundaries' "$INDEX"; then
    ok "00-index has the scope contract (§1.1)"
  else
    error "00-index is missing §1.1 Scope boundaries"
  fi

  for needle in "Allowed paths" "Read-only areas" "Forbidden actions" "Approved dependencies/services"; do
    if grep -qF -- "$needle" "$INDEX"; then
      ok "scope contract covers: $needle"
    else
      error "scope contract is missing: $needle"
    fi
  done

  if grep -qE '^#{2,3} 2\.5 Execution readiness' "$INDEX"; then
    ok "00-index has the execution-readiness record (§2.5)"
  else
    error "00-index is missing §2.5 Execution readiness"
  fi

  if grep -qF "G1-14" "$INDEX"; then
    ok "G1-14 is recorded in 00-index"
  else
    error "G1-14 is not recorded in 00-index"
  fi
fi

echo "== Pre-execution checklist =="

CHECKLIST="$DOCS/checklists/pre-execution.md"
if [[ -f "$CHECKLIST" ]]; then
  if grep -qF "G1-14" "$CHECKLIST"; then
    ok "checklist is linked to G1-14"
  else
    error "checklist does not mention G1-14"
  fi

  unchecked="$(grep -cE '^[[:space:]]*- \[ \]' "$CHECKLIST" || true)"
  if [[ "${unchecked:-0}" -eq 0 ]]; then
    ok "no unchecked checklist items"
  else
    error "$unchecked unchecked pre-execution item(s) remain"
  fi

  if grep -qE '^\|[[:space:]]*User \(confirmed\)' "$CHECKLIST"; then
    ok "checklist has a user sign-off row"
  else
    error "checklist is missing the 'User (confirmed)' sign-off row"
  fi
fi

echo "== Active phase =="

PHASE=""
if [[ -n "$PHASE_ARG" ]]; then
  if [[ -f "$PHASE_ARG" ]]; then
    PHASE="$PHASE_ARG"
  elif [[ -f "$DOCS/phases/$PHASE_ARG" ]]; then
    PHASE="$DOCS/phases/$PHASE_ARG"
  elif [[ -f "$TARGET/$PHASE_ARG" ]]; then
    PHASE="$TARGET/$PHASE_ARG"
  else
    error "phase file not found: $PHASE_ARG"
  fi
else
  shopt -s nullglob
  phase_files=("$DOCS"/phases/phase-*.md)
  shopt -u nullglob

  if [[ ${#phase_files[@]} -eq 1 ]]; then
    PHASE="${phase_files[0]}"
  elif [[ ${#phase_files[@]} -gt 1 ]]; then
    in_progress=()
    for f in "${phase_files[@]}"; do
      if grep -qE '^\|[[:space:]]*Status[[:space:]]*\|[[:space:]]*In progress[[:space:]]*\|' "$f"; then
        in_progress+=("$f")
      fi
    done
    if [[ ${#in_progress[@]} -eq 1 ]]; then
      PHASE="${in_progress[0]}"
    elif [[ ${#in_progress[@]} -eq 0 ]]; then
      error "no phase marked 'In progress'; pass --phase <file>"
    else
      error "multiple phases marked 'In progress'; pass --phase <file>"
    fi
  else
    error "no phase file found in docs/phases/"
  fi
fi

if [[ -n "$PHASE" ]]; then
  rel="${PHASE#"$TARGET"/}"
  ok "active phase: $rel"

  for section in "## Scope" "## Tasks" "## Acceptance criteria" "## Security checks" "## Verification evidence"; do
    if grep -qF -- "$section" "$PHASE"; then
      ok "phase has '$section'"
    else
      error "phase is missing '$section'"
    fi
  done

  if grep -qE '^- \[[ x]\] T-[0-9]+' "$PHASE"; then
    ok "phase has traceable tasks (T-xxx)"
  else
    error "phase has no traceable tasks (T-xxx)"
  fi

  if grep -qE '\[(BR|FR|NFR|AC|SC)-[0-9]+\]' "$PHASE"; then
    ok "phase tasks carry requirement trace tags"
  else
    error "phase tasks have no requirement trace tags"
  fi

  if grep -qE '^\|[[:space:]]*Status[[:space:]]*\|[[:space:]]*Done[[:space:]]*\|' "$PHASE"; then
    warn "active phase is already marked Done"
  fi
fi

echo "== Project memory =="

MEMORY="$DOCS/agents/14-project-memory.md"
if [[ -f "$MEMORY" ]]; then
  if grep -qF "## 9. Session handoff log" "$MEMORY"; then
    ok "memory has a session handoff log"
  else
    error "memory is missing the session handoff log"
  fi

  if grep -qE '^\|[[:space:]]*SH-[0-9]+' "$MEMORY"; then
    ok "memory has at least one session handoff (SH-xxx)"
  else
    error "memory has no session handoff row (SH-xxx)"
  fi

  if grep -qF "## 12. Memory health check" "$MEMORY"; then
    ok "memory has a health check section"
  else
    error "memory is missing the memory health check"
  fi
fi

echo
echo "Summary: $ERRORS error(s), $WARNINGS warning(s)"

if [[ "$ERRORS" -gt 0 ]]; then
  echo "Result: NOT READY"
  exit 1
fi

echo "Result: READY (manual user sign-off still required)"
