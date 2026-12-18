# 01 — Published at aursu.github.io/minio/kes: theme, header, build

Date: 2026-12-18. The KES documentation is published as part of
`https://aursu.github.io/` (repository `aursu/aursu.github.io`), under
`/minio/kes/`, next to the aursu/minio documentation under `/minio/`.
Upstream published it at `min.io/docs/kes/`, which now redirects to MinIO's
commercial product.

## What

- **Theme in the repository.** `themes/kes-docs-theme` was a submodule of
  `minio/kes-docs-theme`. Its files are now committed here, byte-identical to
  the submodule pin `1eb9c4b` (one commit, checked against that commit's
  tree), and `.gitmodules` is gone. The theme's `package-lock.json` is
  committed too (it was ignored), so `npm ci` installs the same packages on
  every build.
- **Header** (`site-header.html`): a text title `aursu/minio-kes` linking to
  the start page, and links to the aursu/minio documentation, the site, the
  blog, the downloads and GitHub (`aursu/minio-kes`), as on the aursu/minio
  documentation. MinIO's logo is gone. Below 640px only the title and the
  GitHub icon stay.
- **Footer** (`site-footer.html`): names the fork, the source
  (`minio/kes-docs` by MinIO, Inc.) and that it was modified, as CC BY 4.0
  asks; MinIO's copyright stays, the fork's changes are added.
- **No DocSearch tags** (`head/meta.html`): the two `docsearch:` meta tags
  belonged to MinIO's Algolia index. The site searches with the theme's own
  FlexSearch index (`search/en.data.min.json`), which is unchanged.
- **`config.toml`**: the title names the fork; the footer text parameter and
  the `[menu]` section (MinIO's product, solutions and company menus, about
  240 lines of `min.io` links) are removed. The theme renders no `main`
  menu, so the pages do not change by it; the links simply go.
- **Build**: `install-hugo.sh` (Hugo extended 0.138.0, SHA-256 checked
  against the release's checksums file) and `build-pages.sh OUTPUT_DIR`
  (theme assets with `npm ci`, then `hugo`). `build-docs.sh` and `stage.sh`
  copied the site to MinIO's servers and are removed; `make build` runs
  `build-pages.sh public`.
- **Workflows**: upstream's `makefile.yml` (push to `main`) and
  `pr-ci-cd.yml` (pull requests) built the site and copied it with rsync to
  MinIO's production and staging servers, with secrets this repository does
  not have; on a pull request here the staging step failed. They are
  replaced by `build.yml`: on every pull request and push to `fork`, Node
  24.22.3, the two scripts, then a check that no page links to the site
  root (`href="/..."`), which would leave `/minio/kes/`.

## Why this way

- **`baseURL` stays empty**, as upstream had it under `min.io/docs/kes/`.
  The theme is built for relative links: `relativeURLs` turns every
  root-relative link into one relative to the page, and the theme's script
  finds the site root by counting `../` in `data-rel-url` to fetch the
  search index and to build result links. With `baseURL =
  'https://aursu.github.io/minio/kes/'` both break: `relativeURLs` turned
  `/minio/kes/tutorials/` into `../minio/kes/tutorials/` (tried: every menu
  link pointed under `/minio/kes/minio/kes/`), and `data-rel-url` became an
  absolute URL without `../`, so search would fetch `/search/...` from the
  host root. Where the site is published is decided by the directory the
  aursu.github.io workflow builds into. The cost: `og:url` and the sitemap
  carry paths without the host, as upstream's did.
- **Theme committed, not a submodule of MinIO's repository.** The fork must
  change the theme (header, footer), and a build should not depend on a
  repository MinIO may archive or remove, as it did with `minio/kes`.
- **Hugo 0.138.0**, the version upstream's workflows built the site with;
  it builds without warnings. A newer Hugo is a separate change, checked
  page by page.
- **The `theme.toml` menus are left as they are.** Hugo does not read menus
  from a theme's `theme.toml` (it is the theme's description), so upstream's
  platform and "KES / MinIO / DirectPV Documentation" switches were never
  rendered; the header link to the aursu/minio documentation replaces the
  switch.

## Checks

On the build host (Node 24.22.3, Hugo extended 0.138.0):

- `build-pages.sh`: 89 pages, no warnings or errors; the same set of files as
  a build of upstream's `main` (hashed asset names aside); `npm ci` from the
  committed lockfile.
- No link to the site root in any page. Links to `min.io`: 37, all in the
  page content (a separate change); the theme's header, footer and meta
  tags have none.
- Chromium (Playwright 1.65.1), the site served under `/minio/kes/`, at
  1440px and 412px: five pages (start, Concepts, `kes server`, Azure Key
  Vault with images, KES for MinIO): no failed request, no console error, no
  broken image, the icon sprite loaded; the title links to `/minio/kes/`;
  search for "policy" from the start page and from `cli/kes-server/` finds 7
  pages, all under `/minio/kes/`, the first answers 200.
- `actionlint` 1.7.12 and `shellcheck`: clean.

## Not changed

- The page content, including its `min.io`, `docs.min.io` and `play.min.io`
  links, the `quay.io/minio/kes` image references and the download links: a
  separate change.
- The theme's design, fonts and decorative artwork; the favicon.
