# aursu/minio-kes-docs

The documentation of [aursu/minio-kes](https://github.com/aursu/minio-kes), a
maintained fork of MinIO's KES (upstream archived `minio/kes` on 2025-05-27).
It is a fork of [minio/kes-docs](https://github.com/minio/kes-docs) and is
published at <https://aursu.github.io/minio/kes/>, next to the aursu/minio
documentation at <https://aursu.github.io/minio/>.

## Branches

- **`fork`**: the fork's changes. It starts at upstream's `main` as of commit
  `67cc5e5` (2025-08-12).
- **`main`**: upstream's `main`, unchanged.
- `theme` and `enterprise`: upstream's branches, unchanged and not used.

## Building and publishing

`./install-hugo.sh DIR` installs the Hugo release the site is built with
(extended, checksum checked); `./build-pages.sh OUTPUT_DIR` builds the theme's
CSS and JS from `package-lock.json` and runs Hugo. It needs Node (the
workflows use 24.22.3) and a clone with its full history: page dates come
from git.

The "Build" workflow runs both on every pull request and push to `fork`, then
checks the built site: no link to the host root, every link without a scheme
resolves to a page of the site, and the sitemap has full addresses
(`fork/test/check-links.py`).
Publishing is done by [aursu/aursu.github.io](https://github.com/aursu/aursu.github.io):
its Pages workflow builds this repository into `/minio/kes/`.

## Notes

| # | Change |
|---|--------|
| 01 | [published at aursu.github.io/minio/kes: theme in the repository, fork header and footer, build](notes/01-publishing.md) |
| 02 | [Material Design 3, step 1: tokens, fonts, top app bar](notes/02-md3-foundation.md) |
| 03 | [Material Design 3, step 2: navigation drawer, sticky app bar, "On This Page"](notes/03-md3-navigation.md) |
| 04 | [Material Design 3, step 3: admonitions, tables, code blocks and copy, tabs, FAB, ripple](notes/04-md3-components.md) |
| 05 | [links, images and downloads of the fork](notes/05-fork-links.md) |
| 06 | [MinIO KMS link, sitemap addresses, link check](notes/06-kms-link-sitemap.md) |
| 07 | [the CLI pages against kes aursu.1](notes/07-cli-against-aursu1.md) |
| 08 | [the concept pages against kes aursu.1](notes/08-concepts-against-aursu1.md) |
| 09 | [the tutorials and the sample config against kes aursu.1](notes/09-tutorials-against-aursu1.md) |
| 10 | [the integration pages against kes aursu.1](notes/10-integrations-against-aursu1.md) |
| 11 | [the page spans the window](notes/11-full-width-layout.md) |
| 12 | [diagrams as SVG in the theme's style](notes/12-diagrams.md) |
| 13 | [the pages brought to kes aursu.2](notes/13-pages-against-aursu2.md) |
