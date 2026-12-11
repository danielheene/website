#!/usr/bin/env bash
# Brings develop up to date with main, so develop's history contains every main
# release tag: semantic-release only sees the tags in a branch's own history, and
# without them develop keeps counting release candidates of an old version.
#
# Fast-forwards develop when it has nothing of its own, otherwise adds a merge
# commit. `--keep-develop` records main as merged but keeps develop's files: the
# one-time repair after releases that were squashed into main, whose content
# develop already has.
#
# Run as the release App, the only actor allowed to push to develop directly.
set -euo pipefail

strategy=()
if [ "${1:-}" = "--keep-develop" ]; then
  strategy=(--strategy ours)
fi

git fetch origin main develop

if git merge-base --is-ancestor origin/main origin/develop; then
  echo "develop already contains main"
  exit 0
fi

git checkout -B develop origin/develop

if git merge-base --is-ancestor origin/develop origin/main; then
  git merge --ff-only origin/main
else
  # [skip ci]: the merge adds no code of its own to deploy.
  git merge --no-ff "${strategy[@]}" \
    --message "chore(release): merge main into develop [skip ci]" origin/main
fi

git push origin develop
echo "develop is up to date with main"
