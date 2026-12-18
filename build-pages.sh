#!/bin/bash
#
# build-pages.sh: build the HTML documentation published at
# https://aursu.github.io/minio/kes/ (the aursu/aursu.github.io workflow calls
# it).
#
# Usage: ./build-pages.sh OUTPUT_DIR
#
# Needs: Hugo extended (install-hugo.sh installs the release it is built
# with), node and npm, git. Runs in a clone with its full history: each
# page's "last modified" date comes from git (lastmod: :git).
#   1. the theme's CSS and JS (tailwind, esbuild) from its package-lock.json;
#   2. hugo, with the baseURL of config.toml.

set -euo pipefail

log() { printf '%s build-pages: %s\n' "$(date -u +%H:%M:%S)" "$*" >&2; }

build_assets() {
   log "theme CSS and JS"
   (cd themes/kes-docs-theme && npm ci --no-audit --no-fund && npm run build)
}

build_html() {
   log "hugo into $1 ($(hugo version))"
   hugo --destination "$1"
}

main() {
   local out=${1:?usage: $0 OUTPUT_DIR}
   cd "$(dirname "$0")"
   [[ $(git rev-parse --is-shallow-repository) == false ]] ||
      { log "shallow clone: page dates need the full history (fetch-depth: 0)"; exit 1; }
   build_assets
   build_html "$out"
   log "done: $(find "$out" -name '*.html' | wc -l) pages"
}

main "$@"
