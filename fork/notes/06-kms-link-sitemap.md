# 06 — MinIO KMS link, sitemap addresses, link check

Date: 2026-12-18. Found on the published site after the first Pages run.

## What

- **MinIO KMS link** (start page). Upstream wrote it without a scheme,
  `[AIStor Key Manager](docs.min.io/enterprise/aistor-key-manager)`, so the
  browser took it as a path on this site:
  `https://aursu.github.io/minio/kes/docs.min.io/enterprise/aistor-key-manager`,
  404. The address redirects to <https://docs.min.io/kms/>, the
  documentation of the product, "MinIO Key Management Service (KMS),
  formerly known as AIStor Key Manager". The link goes there directly and
  names the product as that page does: "MinIO KMS (formerly AIStor Key
  Manager)". A link to MinIO's site stays when it is alive and leads to the
  new product itself; dead links and links that land on a general page do
  not (note 05).
- **Sitemap.** Hugo writes `.Permalink` into `<loc>`, and with the empty
  `baseURL` (`config.toml`) that is `/<path>/`: a search engine reads it as
  `https://aursu.github.io/<path>/`. `layouts/sitemap.xml` is Hugo 0.138.0's
  built-in template with `params.publishURL` + `.RelPermalink`, so every
  address is `https://aursu.github.io/minio/kes/<path>/`. The translation
  links of the built-in template are left out: the site has one language.
- **Link check** (`fork/test/check-links.py`, run by the "Build" workflow).
  Every `href` and `src` without a scheme must resolve, from its page, to a
  file of the built site, and must not leave it; every `<loc>` of the sitemap
  must start with the publishing address and name a page. Links with a
  scheme are not fetched: the external links stay a check by hand (note 05),
  which looked at `https://` links only and so missed the one above.

## Why not

- **A `baseURL` with the full address** would make `.Permalink` absolute,
  but breaks relative links and the theme's search (`config.toml`).
- **Fetching external links in CI** makes the build depend on other
  people's sites; the check stays on what this repository builds.

## Checks

On the build host, `build-pages.sh` for `fork` (b2d4c91) and for this
branch, then `check-links.py` on each:

- `fork`: 67 failures: the KMS link and the 66 sitemap addresses;
- this branch: 0 failures; the sitemap lists 66 pages, all under
  `https://aursu.github.io/minio/kes/`;
- a hand-made site: a link above the site root, a link to `/`, and a missing
  page are each reported; `mailto:` and `#` links are skipped.

## Not changed

- The sitemap lists the `_includes/` pages (upstream's include fragments,
  each published as a page), as before.
- No sitemap of this site, nor of `/minio/`, is named in the host's
  `robots.txt` (`aursu/aursu.github.io`); a crawler finds them only through
  links.
