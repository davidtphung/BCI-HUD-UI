#!/usr/bin/env bash
# Publish a Vite build as the root of a fast-forward-only gh-pages branch.
set -euo pipefail
cd "$(dirname "$0")"
npm run build
: > dist/.nojekyll
mkdir -p dist/licenses
for pkg in @fontsource-variable/inter @fontsource-variable/jetbrains-mono react react-dom lucide-react three ptmaker-vision-models; do
  cp "node_modules/$pkg/LICENSE" "dist/licenses/${pkg##*/}.txt"
done
gitdir=$(git rev-parse --absolute-git-dir)
scratch=$(mktemp -d "$gitdir/pages.XXXXXXXX")
export GIT_INDEX_FILE="$scratch/index"
prev=()
if git ls-remote --exit-code origin refs/heads/gh-pages >/dev/null; then
  git fetch --no-tags origin refs/heads/gh-pages
  prev=(-p "$(git rev-parse FETCH_HEAD)")
fi
(
  cd dist
  git --git-dir="$gitdir" --work-tree="$PWD" add -f -- .
)
tree=$(git write-tree)
rev=$(git commit-tree "$tree" "${prev[@]}" -m "Publish Telepathy Studio $(git rev-parse --short HEAD)")
git push origin "$rev:refs/heads/gh-pages"
unlink "$scratch/index"
rmdir "$scratch"
