#!/usr/bin/env bash
# Sends the committed tree to the server and rebuilds the containers there.
#
#   tools/deploy.sh          deploy HEAD
#   tools/deploy.sh --check  only show what is live
#
# Where to: deploy/target (not in git), three lines:
#   HOST=user@server
#   DIR=/home/user/ctrl-alt-defend-2
#   PORT=8092
# One ssh connection is shared by every step, so the server never sees a burst of logins.
set -euo pipefail
cd "$(dirname "$0")/.."
# shellcheck disable=SC1091
source deploy/target
CTL="${XDG_RUNTIME_DIR:-/tmp}/cad2-%C"
SSH=(ssh -o ControlMaster=auto -o "ControlPath=$CTL" -o ControlPersist=15m)
live() { "${SSH[@]}" "$HOST" "curl -fsS -m 5 http://127.0.0.1:$PORT/version.json 2>/dev/null || true"; }
if [[ "${1:-}" == "--check" ]]; then live; exit 0; fi

if [[ -n "$(git status --porcelain)" ]]; then echo "Working tree not clean. Commit first." >&2; exit 1; fi
COMMIT="$(git rev-parse --short HEAD)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
git archive HEAD | tar x -C "$TMP"
"${SSH[@]}" "$HOST" "mkdir -p '$DIR'"
rsync -az --delete --exclude .env --exclude deploy.log --exclude deploy.exit -e "${SSH[*]}" "$TMP/" "$HOST:$DIR/"
# In the background on the server: a dropped connection does not stop the build.
"${SSH[@]}" "$HOST" "cd '$DIR' && rm -f deploy.exit && (GIT_COMMIT=$COMMIT setsid nohup sh -c 'docker compose up -d --build --remove-orphans; echo \$? > deploy.exit' > deploy.log 2>&1 < /dev/null &)"
echo "Building $COMMIT on the server"
for _ in $(seq 1 110); do
  sleep 5
  CODE="$("${SSH[@]}" "$HOST" "cat '$DIR/deploy.exit' 2>/dev/null || true")"
  [[ -n "$CODE" ]] && break
done
if [[ "${CODE:-}" != "0" ]]; then
  echo "Build failed or still busy (exit: ${CODE:-none}). Last lines:" >&2
  "${SSH[@]}" "$HOST" "tail -n 40 '$DIR/deploy.log'" >&2
  exit 1
fi
for _ in $(seq 1 12); do
  V="$(live)"
  if grep -q "\"commit\":\"$COMMIT\"" <<< "$V"; then 
    MP="$("${SSH[@]}" "$HOST" "curl -fsS -m 5 http://127.0.0.1:$PORT/mp/health 2>/dev/null || true")"
    API="$("${SSH[@]}" "$HOST" "curl -fsS -m 5 http://127.0.0.1:$PORT/api/health 2>/dev/null || true")"
    [[ -n "$MP" && -n "$API" ]] || { sleep 2; continue; }
    echo "Live: $V"; echo "Teams: $MP"; echo "Relay: $API"; exit 0
  fi
  sleep 2
done
echo "Built, but not everything answers. version.json: ${V:-nothing}, teams: ${MP:-nothing}, relay: ${API:-nothing}" >&2
exit 1
