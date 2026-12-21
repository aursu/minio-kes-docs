# 12 — Diagrams as SVG in the theme's style

Date: 2026-12-21. Asked by Alexander after the full-width layout (note 11).

## Problem

The 17 diagrams on 13 pages were ASCII drawings in ```` ```goat ```` blocks.
Hugo turns these into SVG as drawn: a monospace font, thin strokes, and a box
of characters for every node. Since the article takes the free width (note
11), they also stretched over the whole column: on a 1792 px window the three
boxes of `tutorials/kes-for-minio` were as wide as the article text, about
1,170 px (note 11's measurement).

## What

- **`diagram` shortcode** (`themes/kes-docs-theme/layouts/shortcodes`).
  `{{< diagram "NAME" >}}` inlines `assets/diagrams/NAME.svg` in a `<figure
  class="diagram">`. A missing file stops the build. The SVG is inline, not an
  `<img>`, so it takes the theme's colours and font and follows the light and
  dark theme.
- **Style** (`_components.scss`, `.diagram`). The SVGs carry only classes;
  the colours are MD3 variables:
  - nodes are rounded rectangles on `surface-container-high`;
  - the KES server or `kes migrate` is on `primary-container`;
  - key stores and KMSs are on `tertiary-container`;
  - a group (the original boxes, no label) has a dashed outline;
  - edges and arrowheads use `on-surface-variant`;
  - labels use the site's font, and the API path uses Roboto Mono.

  A diagram keeps its natural width (219 to 708 px), centred, and shrinks only
  on a narrower column.
- **17 SVGs** (`assets/diagrams`), drawn by `fork/diagrams/gen.py` on one
  grid: nodes 48 px high, edges 56 px long, groups padded by 20 px. Each SVG
  has a `<title>` describing it, for screen readers. The SVGs have no `id`,
  so a page can hold several.
- **Content**: each `goat` block is replaced by the shortcode. The drawings
  say what they said:
  - the emoji of the mTLS drawing (key, certificate) became the label
    "private key + certificate" under client and server;
  - the API path diagram labels the parts of `/v1/key/create/my-key`;
  - the migration diagram labels its edges "read keys" and "write keys".

## Why not the obvious alternatives

- **Style the `goat` output with CSS.** The shapes stay those of the
  characters (corners, the `+` joins); a font and a stroke width cannot fix
  that.
- **SVG files in `<img>`.** An `<img>` cannot read the page's CSS
  variables, so the drawings would need a light and a dark copy each.
- **Mermaid.** It needs a JavaScript renderer on every page and lays out by
  itself; these drawings are small and fixed.
- **SVGs drawn one by one by hand.** 17 drawings would drift apart in sizes
  and spacing. The generator keeps one grid, and a change is one edit and a
  rerun.

## Tests

On the build host, the site was built with `build-pages.sh` in
`node:24.22.3-bookworm` (61 pages). `fork/test/check-links.py` reports 0
failures.

Playwright 1.65.1 checked every diagram:

- in the light and dark theme, at 1440 and 800 px;
- the screenshots were looked at one by one;
- no node label comes closer than 8 px to its node's edge;
- no diagram is wider than the 760 px article at 800 px.
