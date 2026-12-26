#!/bin/sh
# 只发布 dist 文件，不改动工作树、分支和用户现有暂存内容。
set -eu
cd "$(git rev-parse --show-toplevel)"
test -z "$(git status --porcelain)" || { echo '请先提交源码改动'; exit 1; }
rev=$(git rev-parse HEAD)
test "$(git ls-remote origin refs/heads/main | cut -f1)" = "$rev" || { echo '请先将当前源码推送到 origin/main'; exit 1; }
npm test
npm run build:pages
test -f dist/.nojekyll && test -s dist/index.html && test -s dist/sw.js || exit 1
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
previous=$(git ls-remote origin refs/heads/gh-pages) || exit 1
set --
if [ -n "$previous" ]; then
 git fetch origin refs/heads/gh-pages
 set -- -p "$(git rev-parse FETCH_HEAD)"
fi
export GIT_INDEX_FILE="$tmp/index"
git --work-tree="$PWD/dist" add -f --all -- .
tree=$(git write-tree)
git ls-tree --name-only "$tree" | grep -qx index.html
if git ls-tree --name-only "$tree" | grep -qvE '^(index.html|assets|voice|sw.js|LICENSE.txt|voice-[0-9a-f]+.bin|\.nojekyll)$'; then
 echo '发现非站点文件，已停止发布'
 exit 1
fi
commit=$(git commit-tree "$tree" "$@" -m "部署日语小镇 $rev")
git push origin "$commit:refs/heads/gh-pages"
