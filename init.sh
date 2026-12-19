#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"
# Git Bash also supports installations that only expose the Windows shim.
if command -v npm >/dev/null 2>&1; then
  npm_bin=npm
elif command -v npm.cmd >/dev/null 2>&1; then
  npm_bin=npm.cmd
else
  echo "npm is required. Install Node.js 22 and npm first." >&2
  exit 127
fi

echo "=== Tests ==="
"$npm_bin" test
echo "=== TypeScript and production build ==="
"$npm_bin" run build
echo "=== Verification complete ==="
