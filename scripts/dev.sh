#!/usr/bin/env bash
set -euo pipefail

# 用法：
#   ./scripts/dev.sh [editor|render|voice]                  默认是八旗（baqi-mg）
#   ./scripts/dev.sh ribuluo-maps [editor|render|voice]     日不落帝国
#   ./scripts/dev.sh shengjie-maps [editor|render|voice]    中国省界（第一次用先在 shengjie-maps 里 npm run geo）
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PROJECT="baqi-mg"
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
