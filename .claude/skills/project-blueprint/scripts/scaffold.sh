#!/usr/bin/env bash
#
# Project Blueprint — scaffold generator
#
# Usage:
#   scaffold.sh <target-dir> [project-name] [--mode full|lean]
#
# Modes:
#   full      All 15 document templates and the 21-document agent pack (default).
#   lean      Core documents + core agent pack for small or solo projects;
#             skipped documents are marked N/A in docs/00-index.md.
#
# Creates:
#   README.md
#   docs/00-index.md ... docs/14-drp.md (Full; Lean generates the core set)
#   docs/agents/00-project-rules.md ... docs/agents/20-roadmap.md (Full; Lean core)
#   docs/checklists/requirements.md
#   docs/checklists/pre-execution.md
#   docs/checklists/web-launch.md
#   docs/design/            (optional existing-design references)
#   docs/phases/
#   AGENTS.md
#   .env.example
#   .gitignore
#
# Environment:
#   FORCE=1        Overwrite existing files instead of skipping them.
#   MODE=full|lean Same as --mode (a --mode flag overrides it).

set -euo pipefail

usage() {
  cat <<'EOF'
Usage: scaffold.sh <target-dir> [project-name] [--mode full|lean]

Creates the Project Blueprint documentation scaffold in <target-dir>.

Modes:
  full    All 15 document templates and the 21-document agent pack (default).
  lean    Core documents and core agent pack; skipped documents are tracked
          as N/A in docs/00-index.md. Security gates stay mandatory.

Environment:
  FORCE=1        Overwrite existing files instead of skipping them.
  MODE=full|lean Same as --mode (a --mode flag overrides it).
EOF
}

MODE="${MODE:-full}"
TARGET=""
PROJECT_NAME=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    -h|--help)
      usage
      exit 0
      ;;
    --mode)
      if [[ $# -lt 2 ]]; then
        echo "error: --mode requires a value (full or lean)" >&2
        usage >&2
        exit 2
      fi
      MODE="$2"
      shift 2
      ;;
    --mode=*)
      MODE="${1#*=}"
      shift
      ;;
    --)
      shift
      while [[ $# -gt 0 ]]; do
        if [[ -z "$TARGET" ]]; then
          TARGET="$1"
        elif [[ -z "$PROJECT_NAME" ]]; then
          PROJECT_NAME="$1"
        else
          echo "error: unexpected argument: $1" >&2
          exit 2
        fi
        shift
      done
      ;;
    -*)
      echo "error: unknown option: $1" >&2
      usage >&2
      exit 2
      ;;
    *)
      if [[ -z "$TARGET" ]]; then
        TARGET="$1"
      elif [[ -z "$PROJECT_NAME" ]]; then
        PROJECT_NAME="$1"
      else
        echo "error: unexpected argument: $1" >&2
        exit 2
      fi
      shift
      ;;
  esac
done

if [[ -z "$TARGET" ]]; then
  usage
  exit 0
fi

MODE="$(printf '%s' "$MODE" | tr '[:upper:]' '[:lower:]')"
case "$MODE" in
  full|lean) ;;
  *)
    echo "error: unknown mode '$MODE' (expected: full or lean)" >&2
    usage >&2
    exit 2
    ;;
esac

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
TPL_DIR="$SKILL_DIR/references/document-templates"
VIBE_DIR="$SKILL_DIR/references/vibe-coding"
CHECKLIST_DIR="$SKILL_DIR/references/checklists"
SCAFFOLD_DIR="$SKILL_DIR/references/scaffold"

if [[ ! -d "$TPL_DIR" ]]; then
  echo "error: template directory not found: $TPL_DIR" >&2
  exit 1
fi

if [[ ! -d "$SCAFFOLD_DIR" ]]; then
  echo "error: scaffold directory not found: $SCAFFOLD_DIR" >&2
  exit 1
fi

command -v perl >/dev/null 2>&1 || {
  echo "error: perl is required for placeholder substitution" >&2
  exit 1
}

mkdir -p "$TARGET"
TARGET="$(cd "$TARGET" && pwd)"
PROJECT_NAME="${PROJECT_NAME:-$(basename "$TARGET")}"
DOC_DATE="$(date +%Y-%m-%d)"

# Documents skipped in Lean mode (marked N/A in docs/00-index.md).
LEAN_SKIP_DOCS=" 05-hld.md 06-lld.md 10-tdd.md 13-operations-runbook.md "
# Agent-pack documents copied in Lean mode (plus the lean README template).
LEAN_AGENT_DOCS=" README.md 00-project-rules.md 03-orchestrator.md 04-planner-agent.md 12-reporter-agent.md 14-project-memory.md 15-workflow.md 20-roadmap.md "

LAST_RENDERED=0
render() {
  # render <source> <destination>
  local src="$1"
  local dest="$2"

  if [[ -e "$dest" && "${FORCE:-0}" != "1" ]]; then
    LAST_RENDERED=0
    echo "skip (exists): $dest"
    return 0
  fi

  PROJECT_NAME="$PROJECT_NAME" DOC_DATE="$DOC_DATE" \
    perl -pe 's/\{\{PROJECT_NAME\}\}/$ENV{PROJECT_NAME}/g; s/\{\{DATE\}\}/$ENV{DOC_DATE}/g' "$src" > "$dest"

  LAST_RENDERED=1
  echo "create: $dest"
}

mkdir -p "$TARGET/docs/phases"
mkdir -p "$TARGET/docs/agents"
mkdir -p "$TARGET/docs/checklists"
mkdir -p "$TARGET/docs/design"

INDEX_CREATED=0
for tpl in "$TPL_DIR"/*.md; do
  base="$(basename "$tpl")"
  if [[ "$MODE" == "lean" && "$LEAN_SKIP_DOCS" == *" $base "* ]]; then
    continue
  fi
  render "$tpl" "$TARGET/docs/$base"
  if [[ "$base" == "00-index.md" && "$LAST_RENDERED" == "1" ]]; then
    INDEX_CREATED=1
  fi
done

if [[ "$INDEX_CREATED" == "1" ]]; then
  INDEX_FILE="$TARGET/docs/00-index.md"
  if [[ "$MODE" == "lean" ]]; then
    perl -pi -e 's/\| Project mode \| \[Fill: Full blueprint \/ Lean mode \/ Custom subset\] \|/| Project mode | Lean mode |/' "$INDEX_FILE"
    perl -pi -e 's/\| (05-hld|06-lld|10-tdd|13-operations-runbook)\.md \| Draft \|/| $1.md | N\/A |/' "$INDEX_FILE"
    perl -pi -e '
      if (/`docs\/(?:05-hld|06-lld|10-tdd|13-operations-runbook)\.md`/) { s/\| Pending \|$/| N\/A — lean mode |/; }
      if (/`docs\/agents\/(?!README\.md`|00-project-rules\.md`|03-orchestrator\.md`|04-planner-agent\.md`|12-reporter-agent\.md`|14-project-memory\.md`|15-workflow\.md`|20-roadmap\.md`)[^`]+\.md`/) { s/\| Pending \|$/| N\/A — lean mode |/; }
    ' "$INDEX_FILE"
  else
    perl -pi -e 's/\| Project mode \| \[Fill: Full blueprint \/ Lean mode \/ Custom subset\] \|/| Project mode | Full blueprint |/' "$INDEX_FILE"
  fi
fi

if [[ -d "$VIBE_DIR" ]]; then
  for tpl in "$VIBE_DIR"/*.md; do
    base="$(basename "$tpl")"
    if [[ "$MODE" == "lean" ]]; then
      if [[ "$base" == "README.md" ]]; then
        continue
      fi
      if [[ "$LEAN_AGENT_DOCS" != *" $base "* ]]; then
        continue
      fi
    fi
    render "$tpl" "$TARGET/docs/agents/$base"
  done
fi

if [[ "$MODE" == "lean" ]]; then
  render "$SCAFFOLD_DIR/agents-readme-lean.md" "$TARGET/docs/agents/README.md"
fi

if [[ -d "$CHECKLIST_DIR" ]]; then
  for tpl in "$CHECKLIST_DIR"/*.md; do
    render "$tpl" "$TARGET/docs/checklists/$(basename "$tpl")"
  done
fi

if [[ ! -e "$TARGET/docs/phases/.gitkeep" ]]; then
  : > "$TARGET/docs/phases/.gitkeep"
fi

if [[ ! -e "$TARGET/docs/design/.gitkeep" ]]; then
  : > "$TARGET/docs/design/.gitkeep"
fi

render "$SCAFFOLD_DIR/README.md" "$TARGET/README.md"
render "$SCAFFOLD_DIR/AGENTS.md" "$TARGET/AGENTS.md"
render "$SCAFFOLD_DIR/.env.example" "$TARGET/.env.example"
render "$SCAFFOLD_DIR/gitignore" "$TARGET/.gitignore"

if [[ "$MODE" == "lean" ]]; then
  MODE_LABEL="Lean mode"
  NEXT_STEP_2="  2. Complete the generated core documents (skipped documents 05-hld, 06-lld, 10-tdd,
     13-operations-runbook are marked N/A in docs/00-index.md; add them later through
     a CR-xx change request when upgrading to the Full blueprint)."
else
  MODE_LABEL="Full blueprint"
  NEXT_STEP_2="  2. Complete the documents in order (01-brd -> 14-drp)."
fi

cat <<EOF

Scaffold ready: $TARGET
Project name : $PROJECT_NAME
Date         : $DOC_DATE
Mode         : $MODE_LABEL

Next steps:
  1. Record existing design, architecture docs, and code sources (or "None — new project")
     and fill the "Project brief" and "Scope boundaries" (1.1) in docs/00-index.md.
$NEXT_STEP_2
  3. Complete the vibe coding pack in docs/agents/ (start with 00-project-rules.md;
     record initial decisions and the first handoff in 14-project-memory.md).
  4. Run clarify and consistency checks before asking for user sign-off.
  5. Create docs/phases/phase-NN-*.md and update the trackers.
  6. Complete docs/checklists/pre-execution.md, get the user to confirm G1-14,
     and run scripts/preflight.sh <project-dir> before the first line of code.
  7. For projects with a web UI, complete docs/checklists/web-launch.md (WR-01)
     before deploy (Gate 2); mark it N/A for projects with no web UI.
EOF
