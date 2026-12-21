# 11 — The page spans the window

Date: 2026-12-21. Theme: the width of the main column, as in the aursu/minio
documentation (aursu/docs note 54).

## Problem

The page was at most 1300 px wide (`max-w-container`), centred, and so were
the platform menu and the top bar's row. The menu, the table of contents and
the padding left the article a narrow column on any window, with empty margins
on either side on a wide screen. The aursu/minio documentation dropped the
same cap on 2026-12-20; the KES documentation kept it.

## What

- `layouts/_default/baseof.html`: `<main>` loses `nrm:max-w-container`. The
  menu and the table of contents keep their widths and the article takes the
  rest.
- `layouts/partials/platform-menu.html`: the menu's `<nav>` loses it too.
- `assets/css/_appbar.scss`: `.appbar__row` has no maximum width, so the brand
  and the toggle sit at the window's edges, as on the aursu/minio pages.
- `tailwind.config.js`: `maxWidth.container` goes; nothing else used it.

The read mode had no maximum width already (`nrm:` applied the cap only outside
it). The article's `prose` was already `maxWidth: 100%`.

## Why not the obvious alternatives

- **A larger cap (1600 or 1920 px).** It keeps empty margins on wide screens,
  which is what was asked to go; the aursu/minio documentation has none.
- **A maximum line length for prose only.** Not asked for, and the two sites
  should look the same.

## Not changed

The widths of the menu and the table of contents, and the breakpoints at which
they collapse.

## Tests

The site was built from `fork` and from this branch on the build host, with
`build-pages.sh` in `node:24.22.3-bookworm`; both builds have 61 pages. The
widths on `concepts/` were measured with Playwright 1.65.1. "Article" is the
column beside the menu and the table of contents.

| Window | Article before | Article after |
|---|---|---|
| 1792 px | 732 px | 1224 px |
| 1440 px | 732 px | 872 px |
| 1280 px | 712 px | 712 px |
| 1024 px | 494 px | 494 px |
| 800 px | 760 px | 760 px |

No width gets a horizontal scroll bar. The diagram on `concepts/` scales with
the article, as images do on the aursu/minio pages.
