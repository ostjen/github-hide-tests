#!/usr/bin/env bash
# Packages the extension into dist/github-hide-tests-<version>.zip for the Chrome Web Store.
set -euo pipefail
cd "$(dirname "$0")/.."

version=$(node -p "require('./manifest.json').version")
out="dist/github-hide-tests-${version}.zip"

mkdir -p dist
rm -f "$out"
zip -qr "$out" manifest.json src icons/icon16.png icons/icon32.png icons/icon48.png icons/icon128.png
echo "Built $out"
