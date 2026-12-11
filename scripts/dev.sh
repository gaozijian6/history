#!/usr/bin/env bash
set -euo pipefail

# 用法：
#   ./scripts/dev.sh [editor|render|voice]            默认是日不落帝国（ribuluo-maps）
#   ./scripts/dev.sh baqi-mg [editor|render|voice]    八旗 MG 动画
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PROJECT="ribuluo-maps"
if [ -n "${1:-}" ] && [ -d "$ROOT/$1" ]; then
  PROJECT="$1"
  shift
fi
cd "$ROOT/$PROJECT"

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
    echo "用法: ./scripts/dev.sh [项目文件夹] [editor|render|voice]"
    exit 1
    ;;
esac
