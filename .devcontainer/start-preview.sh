#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

is_running() {
  node -e 'const http = require("node:http"); const req = http.get("http://127.0.0.1:4173/", (res) => { res.resume(); process.exit(res.statusCode === 200 ? 0 : 1); }); req.on("error", () => process.exit(1)); req.setTimeout(1500, () => { req.destroy(); process.exit(1); });'
}

if is_running; then
  printf 'Mavi DEV preview is already running on port 4173.\n'
  exit 0
fi

nohup node server.mjs >/tmp/mavi-codespaces-preview.log 2>&1 </dev/null &

for _ in {1..30}; do
  if is_running; then
    printf 'Mavi DEV preview ready at http://127.0.0.1:4173/\n'
    exit 0
  fi
  sleep 0.5
done

printf 'Mavi DEV preview failed to start. Server log follows:\n' >&2
cat /tmp/mavi-codespaces-preview.log >&2 || true
exit 1
