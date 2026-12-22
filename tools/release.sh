#!/usr/bin/env bash
# One way to release, so version, changelog and build never drift apart:
# VERSION matches the top of CHANGELOG.md, clean tree, checks pass, tag, push, deploy, look.
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION="$(tr -d '[:space:]' < VERSION)"
TOP="$(grep -m1 -oE '^## \[[0-9]+\.[0-9]+\.[0-9]+\]' CHANGELOG.md | tr -d '#[] ')"
if [[ "$VERSION" != "$TOP" ]]; then echo "VERSION is $VERSION, the top of CHANGELOG.md is $TOP." >&2; exit 1; fi
if [[ -n "$(git status --porcelain)" ]]; then echo "Working tree not clean. Commit first." >&2; exit 1; fi
npm run check
npm run build
git rev-parse "v$VERSION" >/dev/null 2>&1 || git tag -a "v$VERSION" -m "v$VERSION"
git push origin main "v$VERSION"
tools/deploy.sh
