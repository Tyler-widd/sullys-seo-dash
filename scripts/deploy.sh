#!/usr/bin/env bash
# Rebuild the dashboard for GitHub Pages and force-push the built site to gh-pages.
set -euo pipefail

cd "$(dirname "$0")/.."
REPO="https://github.com/Tyler-widd/sullys-seo-dash.git"

echo "→ Building for https://tyler-widd.github.io/sullys-seo-dash/"
VITE_BASE=/sullys-seo-dash/ npm run build
touch dist/.nojekyll

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
cp -R dist/. "$TMP/"
cd "$TMP"

git init -q
git checkout -q -b gh-pages
git add -A
git commit -qm "Deploy Sully's SEO Dash"
git remote add origin "$REPO"
git push -f -q origin gh-pages

echo "✓ Deployed gh-pages. Pages URL: https://tyler-widd.github.io/sullys-seo-dash/"
