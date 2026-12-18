#!/bin/bash
#
# install-hugo.sh: install the Hugo release this documentation is built with
# into a directory, after checking its SHA-256 against the release's
# checksums file.
#
# Usage: ./install-hugo.sh DIR
#
# Installs DIR/hugo (Hugo extended, linux-amd64: the theme's SCSS needs the
# extended build). Needs curl, sha256sum and tar.

set -euo pipefail

HUGO_VERSION=0.138.0

TMP_DIR=

log() { printf '%s install-hugo: %s\n' "$(date -u +%H:%M:%S)" "$*" >&2; }

main() {
   local dir=${1:?usage: $0 DIR} archive base
   base="https://github.com/gohugoio/hugo/releases/download/v${HUGO_VERSION}"
   archive="hugo_extended_${HUGO_VERSION}_linux-amd64.tar.gz"
   TMP_DIR=$(mktemp -d)
   trap 'rm -rf "$TMP_DIR"' EXIT

   log "Hugo extended ${HUGO_VERSION}"
   curl -fsSL --retry 5 -o "$TMP_DIR/$archive" "$base/$archive"
   curl -fsSL --retry 5 -o "$TMP_DIR/checksums.txt" "$base/hugo_${HUGO_VERSION}_checksums.txt"
   (cd "$TMP_DIR" && grep -E " ${archive//./\\.}\$" checksums.txt | sha256sum -c --strict -)

   mkdir -p "$dir"
   tar xzf "$TMP_DIR/$archive" -C "$dir" hugo
   "$dir/hugo" version
}

main "$@"
