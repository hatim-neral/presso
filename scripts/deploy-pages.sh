#!/bin/sh
# Builds the site for GitHub Pages and publishes it to the repo's gh-pages branch.
# The site is served from https://hatim-neral.github.io/presso/, so it is built with base /presso/.
# Usage: npm run deploy
set -e
cd "$(dirname "$0")/.."

REPO_URL="https://github.com/hatim-neral/presso.git"
export VITE_BASE=/presso/
export VITE_SITE_URL=https://hatim-neral.github.io/presso

npm run build

cd dist
touch .nojekyll # serve files as they are, no Jekyll processing
rm -rf .git
git init -q -b gh-pages
git add -A
git commit -q -m "Deploy $(date -u +%Y-%m-%dT%H:%MZ)"
git push -f -q "$REPO_URL" gh-pages
rm -rf .git
echo "Published to https://hatim-neral.github.io/presso/ (GitHub takes a minute to update)"
