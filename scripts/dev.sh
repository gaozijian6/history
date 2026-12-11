#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT/ribuluo-maps"

case "${1:-}" in
  "")
    exec npm run studio
    ;;
  editor)
    exec npm run editor
    ;;
  render)
    exec npm run render:all
    ;;
  voice)
    exec npm run render:voice
    ;;
  *)
    echo "用法: ./scripts/dev.sh [editor|render|voice]"
    exit 1
    ;;
esac
