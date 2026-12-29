#!/usr/bin/env bash
# Build, serve locally with Wrangler and run the browser checks.
set -euo pipefail
cd "$(dirname "$0")/../.."
bunx astro build
bunx wrangler dev --port 8799 --log-level error &
server=$!
trap 'kill $server' EXIT
for _ in $(seq 60); do curl -sf -o /dev/null http://localhost:8799/ && break; sleep 0.5; done
node test/browser/check.mjs http://localhost:8799 "${1:-}"
