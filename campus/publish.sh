#!/usr/bin/env bash
# Publishes a folder as the only commit of the `live` branch, if something in it changed.
set -euo pipefail

export GIT_INDEX_FILE
GIT_INDEX_FILE="$(mktemp -u)"
trap 'rm -f "$GIT_INDEX_FILE"' EXIT

git --git-dir="$(git rev-parse --absolute-git-dir)" --work-tree="$1" -C "$1" add --all --force .
[ -n "$(git ls-files :/)" ] || { echo "Nothing to publish in $1" >&2; exit 1; }
tree="$(git write-tree)"
if git fetch --quiet --depth 1 origin live 2>/dev/null && [ "$(git rev-parse 'FETCH_HEAD^{tree}')" = "$tree" ]; then
  echo "Nothing new"
  exit 0
fi
commit="$(git -c user.name="github-actions[bot]" -c user.email="41898282+github-actions[bot]@users.noreply.github.com" \
  commit-tree "$tree" -m "chore: redraw the noticeboard and the screen")"
git push --quiet --force origin "$commit:refs/heads/live"
echo "Published"
