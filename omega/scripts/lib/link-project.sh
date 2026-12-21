#!/usr/bin/env bash
# Internal: symlink omega into a project (.cursor). Used by omega-sync / omega-sync-all.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
OMEGA="${OMEGA:-$(cd "$SCRIPT_DIR/../.." && pwd)}"

usage() {
  echo "usage: link-project.sh /path/to/project" >&2
  echo "       OMEGA=/path/to/omega link-project.sh /path/to/project" >&2
}

if [[ $# -lt 1 ]]; then
  usage
  exit 1
fi

PJ="$(cd "$1" && pwd)"

if [[ ! -d "$OMEGA/commands" || ! -d "$OMEGA/skills" || ! -d "$OMEGA/rules" ]]; then
  echo "omega not found: $OMEGA" >&2
  exit 1
fi

mkdir -p "$PJ/.cursor/rules" "$PJ/.cursor/skills"

link_path() {
  local source="$1"
  local target="$2"

  if [[ -e "$target" && ! -L "$target" ]]; then
    echo "skip (exists as real path): $target" >&2
    return 0
  fi

  ln -sfn "$source" "$target"
}

# Canonical omega index; replace stale copies so re-link picks up updates.
link_path_canonical() {
  local source="$1"
  local target="$2"

  if [[ -e "$target" && ! -L "$target" ]]; then
    rm "$target"
  fi

  ln -sfn "$source" "$target"
}

# Cursor does not index a directory-level symlink at .cursor/commands or .cursor/agents.
# Keep a real directory and symlink each markdown file, matching .cursor/skills.
link_markdown_dir() {
  local source_dir="$1"
  local target_dir="$2"

  if [[ ! -d "$source_dir" ]]; then
    return 0
  fi

  if [[ -L "$target_dir" ]]; then
    rm "$target_dir"
  elif [[ -e "$target_dir" && ! -d "$target_dir" ]]; then
    echo "skip (exists as real path): $target_dir" >&2
    return 0
  fi

  mkdir -p "$target_dir"

  local src name target
  for src in "$source_dir"/*.md; do
    [[ -e "$src" ]] || continue
    name="$(basename "$src")"
    link_path "$src" "$target_dir/$name"
  done

  for target in "$target_dir"/*.md; do
    [[ -e "$target" || -L "$target" ]] || continue
    if [[ -L "$target" && ! -e "$target" ]]; then
      rm "$target"
    fi
  done
}

link_markdown_dir "$OMEGA/commands" "$PJ/.cursor/commands"
link_markdown_dir "$OMEGA/agents" "$PJ/.cursor/agents"

for rule in global.mdc multi-agent-task-enforcement.mdc; do
  link_path "$OMEGA/rules/$rule" "$PJ/.cursor/rules/$rule"
done

# PJ コピーは sync のたびに正本へ差し替え（実ファイルは削除して symlink）
link_path_canonical "$OMEGA/rules/forge-models.mdc" "$PJ/.cursor/rules/forge-models.mdc"

link_path_canonical "$OMEGA/skills/README.md" "$PJ/.cursor/skills/README.md"

for skill in "$OMEGA/skills"/*/; do
  name="$(basename "$skill")"
  link_path "$skill" "$PJ/.cursor/skills/$name"
done

echo "linked omega -> $PJ/.cursor"

