#!/usr/bin/env bash
# What real players did, one line for every round, from the relay on the server. It only reads, and shows no names.
#   tools/rounds.sh [--version 0.28.0] [--level 5]
# Where to: deploy/target, like tools/deploy.sh.
set -euo pipefail
cd "$(dirname "$0")/.."
# shellcheck disable=SC1091
source deploy/target
SSH=(ssh -o ControlMaster=auto -o "ControlPath=${XDG_RUNTIME_DIR:-/tmp}/cad2-%C" -o ControlPersist=15m)
"${SSH[@]}" "$HOST" "docker exec -i cad2-relay python report.py --rounds${*:+ $(printf '%q ' "$@")}"
