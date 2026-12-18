#!/usr/bin/env python3
"""Check the links of the built site that stay on it, and its sitemap.

Usage: check-links.py SITE_DIR PUBLISH_URL

SITE_DIR is the build output that is published at PUBLISH_URL
(https://aursu.github.io/minio/kes/). Checked:

- every href and src of every HTML page that has no scheme: it must resolve,
  from the page, to a file of SITE_DIR. A link written without "https://"
  (docs.example.com/page) is such a link, and fails here;
- every <loc> of sitemap.xml: it must start with PUBLISH_URL and name a page
  of SITE_DIR.

Links with a scheme (https:, mailto:, ...) are not fetched: the external
links are checked by hand (fork/notes/05-fork-links.md). Exit status 1 when
anything fails, each failure on its own line.
"""

import html.parser
import pathlib
import posixpath
import re
import sys
import urllib.parse

SCHEME = re.compile(r"^[a-zA-Z][a-zA-Z0-9+.-]*:")


class LinkParser(html.parser.HTMLParser):
    """Collects the href and src values of one page."""

    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name in ("href", "src") and value:
                self.links.append(value)


def page_url_path(site_dir, page):
    """The URL path of a page inside the site: /, /tutorials/x/, /404.html."""
    rel = page.relative_to(site_dir).as_posix()
    if rel == "index.html":
        return "/"
    if rel.endswith("/index.html"):
        return "/" + rel[: -len("index.html")]
    return "/" + rel


def target_file(site_dir, url_path):
    """The file a URL path inside the site names, or None if there is none."""
    candidate = site_dir / url_path.lstrip("/")
    if url_path.endswith("/") or candidate.is_dir():
        candidate = candidate / "index.html"
    return candidate if candidate.is_file() else None


def check_page(site_dir, page):
    parser = LinkParser()
    parser.feed(page.read_text(encoding="utf-8", errors="replace"))
    base = page_url_path(site_dir, page)
    failures = []
    for link in parser.links:
        if SCHEME.match(link) or link.startswith(("#", "//")):
            continue
        path = urllib.parse.unquote(urllib.parse.urlsplit(link).path)
        if not path:
            continue
        if path.startswith("/"):
            failures.append(f"{page}: {link}: leaves the site (the site is not at the host root)")
            continue
        # Relative to the site root, so that a link above it stays "../...".
        resolved = posixpath.normpath(posixpath.join(posixpath.dirname(base).lstrip("/"), path))
        if resolved == ".." or resolved.startswith("../"):
            failures.append(f"{page}: {link}: leaves the site")
            continue
        resolved = "/" + ("" if resolved == "." else resolved)
        if path.endswith("/") and not resolved.endswith("/"):
            resolved += "/"
        if target_file(site_dir, resolved) is None:
            failures.append(f"{page}: {link}: no such page")
    return failures


def check_sitemap(site_dir, publish_url):
    sitemap = site_dir / "sitemap.xml"
    if not sitemap.is_file():
        return [f"{sitemap}: missing"]
    locs = re.findall(r"<loc>([^<]+)</loc>", sitemap.read_text(encoding="utf-8"))
    if not locs:
        return [f"{sitemap}: no <loc>"]
    failures = []
    for loc in locs:
        if not loc.startswith(publish_url):
            failures.append(f"{sitemap}: {loc}: does not start with {publish_url}")
        elif target_file(site_dir, "/" + loc[len(publish_url):]) is None:
            failures.append(f"{sitemap}: {loc}: no such page")
    return failures


def main(argv):
    if len(argv) != 3:
        sys.exit(__doc__)
    site_dir = pathlib.Path(argv[1]).resolve()
    publish_url = argv[2].rstrip("/") + "/"
    pages = sorted(site_dir.rglob("*.html"))
    failures = []
    for page in pages:
        failures += check_page(site_dir, page)
    failures += check_sitemap(site_dir, publish_url)
    for failure in failures:
        print(failure)
    print(f"{len(pages)} pages, {len(failures)} failures", file=sys.stderr)
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
