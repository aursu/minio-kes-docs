# 05 — Links, images and downloads of the fork

Date: 2026-12-18. The pages pointed at upstream: MinIO's documentation
(`docs.min.io`, which redirects to MinIO's commercial product), its product
and blog pages, the closed playground `play.min.io`, `minio/kes` releases,
wiki and images that the fork does not publish. They now point at the fork:
the aursu/minio documentation at <https://aursu.github.io/minio/>, the
`aursu/minio-kes` releases and image, and the pages of this site.

## What

- **MinIO documentation**: the 13 `docs.min.io/community/minio-object-store/<path>`
  links go to `https://aursu.github.io/minio/<path>`, which keeps upstream's
  paths; each page was checked to exist in `aursu/docs`, and each anchor on
  the published page. `?ref=kes-docs` is dropped. One anchor
  (`#review-the-systemd-service-file`, for "environment variable file")
  matched no section even upstream; it goes to
  `#create-the-minio-environment-file`.
- **MinIO product, blog and download pages**: the start page's MinIO link
  goes to the aursu/minio documentation; "static binary" to
  <https://aursu.github.io/downloads/>; the "MinIO Blog Posts" section (one
  link to `blog.min.io`) is removed.
- **`play.min.io:7373`** (closed): the 20 sample requests of the KES API
  page call `https://127.0.0.1:7373`, and a note says to use one's own
  server, key and certificate (and `--cacert` for a self-signed server).
- **The fork's releases**: binaries from
  `github.com/aursu/minio-kes/releases/latest/download/kes-linux-<arch>`,
  verified with the fork's minisign key
  (`RWTvgOld+/06Lrk1N2l2Xl/dlFuXqfNFB94zvnrREww9vLNQix3OIt16`, key ID
  `2E3AFDFB5DE980EF`, the key `kes update` uses), on the CLI page, Getting
  Started and systemd. The fork builds Linux `amd64` and `arm64` only, so
  the darwin, windows, ppc64le and s390x rows, and the macOS and Windows
  notes, are removed. The systemd download gains `curl -L`: GitHub answers
  a release download with a redirect, and without `-L` the file saved was
  the redirect page.
- **Container image**: `docker pull ghcr.io/aursu/kes`; the Podman examples
  (Azure Key Vault, Google Cloud Secret Manager, Hashicorp Vault) run
  `ghcr.io/aursu/kes:2025-03-12T09-35-18Z.aursu.1` and
  `ghcr.io/aursu/minio:RELEASE.2026-12-17T22-36-52Z.aursu.17`, the pair the
  fork's image smoke test runs together.
- **Install methods**: the Homebrew tab (`minio/stable/kes`, MinIO's tap) is
  removed; "Source" builds the fork (`git clone --branch fork` and
  `go build ./cmd/kes`) instead of `go install github.com/minio/kes/cmd/kes@latest`,
  which fetches upstream: the fork keeps the module path
  `github.com/minio/kes`.
- **`kes update`**: the page says the binaries come from the fork's
  releases and are verified with its key; valid architectures `amd64`,
  `arm64`, operating system `linux`; the examples use the fork's release
  tags, as `kes update --help` does.
- **Upstream release and source links**: the archive note links the
  `2025-03-12T09-35-18Z` tag in `aursu/minio-kes` and says the fork
  continues from it; `server-config.yaml` and the Grafana dashboard link to
  the `fork` branch; the seven links to MinIO's release
  `RELEASE.2023-02-17T17-52-43Z` go to the same tag in `aursu/minio`.
- **Wiki**: links to `minio/kes`'s wiki go to the pages of this site that
  cover the same (KES API, Filesystem Keystore, Hashicorp Vault); the
  systemd unit's `Documentation=` is this site. The two images taken from
  the wiki (`fortanix-sdkms-step2.png`, `KES-audit-log.png`) are the copies
  already in `content/images`.

## Why this way

- **Same paths on the aursu/minio documentation.** It keeps upstream's page
  paths, so a link maps by its path and can be checked against `aursu/docs`.
- **Only what the fork publishes.** A link to a binary, image or tap the
  fork does not build would send readers back to upstream's last release or
  fail.
- **Kept as they are**:
  - the sample output of `kes server` (`cli/kes-server`), which shows
    `https://min.io/` and `https://docs.min.io/community/minio-kes/`: it is
    a printout of an upstream release, inside a code block, not a link. The
    fork's binary prints `https://min.io/docs/kes`; the help text changes in
    a later KES release, and the sample with it;
  - the nine "Go SDK Doc" links to `pkg.go.dev/github.com/minio/kes`: the
    fork keeps that module path, and Go's documentation site is not MinIO's;
  - links that answer 404 or refuse checkers but are not upstream's own:
    the Wikipedia article "Secure by default" is deleted (nine pages link
    it), Entrust answers 403 and Fortanix does not answer automated
    requests. They are a separate change.

## Checks

On the build host: `build-pages.sh` of `fork` and of this branch, 89 pages
each, no warnings. A comparison of the visible text and the link targets of
every page: 20 of 68 pages change, all as listed above.

- No link to a `min.io` host is left (the two in the `kes server` sample
  output are text in a code block).
- 76 external links: all answer 200 except the two `releases/latest`
  binary downloads (404 until the first release of `aursu/minio-kes`) and
  the three pages named above.
- Every `aursu.github.io/minio/` page exists in `aursu/docs`, and every
  anchor exists on the published page.
- The MD3 browser checks of notes 02–04 pass again.

The binary downloads, `ghcr.io/aursu/kes` and the `kes update` examples
need the release `2025-03-12T09-35-18Z.aursu.1` of `aursu/minio-kes`; the
site should be published after it.
