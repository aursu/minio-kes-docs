# 03 — Material Design 3, step 2: navigation

Date: 2026-12-18. The second of three steps (note 02), after the aursu/minio
documentation's step 2 (`aursu/docs`, note 21).

## What

- **One scrolling model.** Upstream's read mode (`html.read-mode`, set by
  `header.js` below 1280px) made the body as high as the screen and scrolled
  `<main>` from 1024px to 1279px; elsewhere the window scrolled. The three
  `rm:lg:` classes of `baseof.html` that did this are removed: the window
  scrolls at every width, so the sticky parts and the scroll-spy work the
  same everywhere. Read mode itself stays (it only caps the content width).
- **Sticky app bar** (`site-header.html`: `sticky top-0 z-40`). The sidebar
  and the table of contents stick under it and the sidebar fills the rest
  of the viewport (`top-[var(--appbar-h)]`,
  `h-[calc(100vh-var(--appbar-h))]`); anchors land below it
  (`scroll-padding-top` on `html`, plus the sticky table-of-contents row on
  narrow screens). `md3.js` keeps the bar's measured height in `--appbar-h`
  (it grows when the search field wraps). `sidebar.js` no longer computes
  the sidebar's height from the scroll position; `header.js` no longer
  calls it.
- **Navigation drawer** (the sidebar, `menu.html`, `_drawer.scss`): MD3
  items, pill-shaped, with a hover state; the page being read on the
  primary container (`is-current`, `aria-current="page"`); its ancestors in
  medium weight (`is-ancestor`); nested levels on a guide line; the section
  titles (Tutorials, Concepts, Integrations, KES Command Line Interface) in
  the MD3 label style, a section page being read in the primary colour. The
  current-item marker was the colour class `text-theme-red`, which also
  opened the current page's children; `is-current` does both now
  (`sidebar.js` scrolls to it).
- **Menu button** in the app bar (Material Symbols `menu`):
  - wide screens (from 1024px, the theme's `lg`): collapses and restores
    the drawer; the choice is kept in `localStorage` (`docs-drawer`, the key
    of the aursu/minio documentation) and applied in `head/theme.html`
    before the page renders;
  - narrow screens: opens the drawer as a modal drawer that slides in over
    a scrim and over the app bar; the scrim, the drawer's close button and
    `Escape` close it (focus returns to the button); it always starts
    closed and the choice is never kept;
  - `aria-expanded` and the label follow the state.
- **"On This Page"** instead of "Table of Contents", as in the aursu/minio
  documentation: the block lists the sections of the page. It follows the
  reading position: the link of the section being read is marked
  (`is-active`, `aria-current="location"`), and on wide screens an
  indicator slides along the guide line to it. The last section is marked
  at the end of the page, where it cannot reach the top. Code in its links
  is no longer bold (step 1 set code to weight 400).
- The theme's menu and search buttons in the table-of-contents row on
  narrow screens are hidden: the app bar has both.
- The app bar's `Documentation` label hides below 1280px: this bar has one
  link more than the aursu/minio documentation's (MinIO Docs), and at
  1100px the search field was cut to "Search Documenta…".

## Why this way

- **The same behaviour and keys as `aursu/docs`.** Readers move between
  `/minio/` and `/minio/kes/`; the drawer, its collapsed state and the
  table of contents behave alike, and a collapsed drawer stays collapsed
  across both.
- **Classes in the templates, not overrides.** Positions and heights that
  depend on the app bar are Tailwind classes with `var(--appbar-h)`, so
  they sit next to the theme's own `lg:sticky` and `lg:block` instead of
  fighting them from a stylesheet. The modal drawer is the exception: it
  must override the theme's `hidden` below 1024px, which `html #sidebar`
  does from `_drawer.scss`.
- **The theme's breakpoint.** The theme switches its layout at 1024px; the
  drawer follows it, as `aursu/docs` follows its theme's 992px.
- **The theme's close button and open handler stay.** `sidebar.js` still
  binds them; `md3.js` adds the modal behaviour beside them, so the
  upstream script changes in its height function only.

## Checks

On the build host (Node 24.22.3, Hugo extended 0.138.0): `build-pages.sh`,
89 pages, no warnings; no link to the site root.

Chromium (Playwright 1.65.1), site served under `/minio/kes/`, light and
dark:

- 1440px: `--appbar-h` equals the bar's height (65px); after scrolling
  1500px the bar is at the top and the sidebar and the table of contents
  start under it. Clicking "Policies" in "On This Page" marks that link
  alone (`aria-current="location"`), the indicator sits on it, and the
  heading lands below the bar; at the end of the page the last section is
  marked. On `kes key create` the item is on the primary container (the
  token's colour in both schemes), `kes key` is in weight 500, the nested
  list has its guide line. The menu button collapses the drawer
  (`aria-expanded="false"`, `docs-drawer` = `collapsed`), the drawer stays
  collapsed after a reload, and opens again.
- 412px, with `docs-drawer` = `collapsed` kept from the wide screen: the
  drawer starts closed; the row's menu and search buttons are hidden; the
  "On This Page" row sticks under the bar. The menu button opens the modal
  drawer (at the left edge, scrim, `aria-expanded="true"`, focus on the
  current item); `Escape` closes it and returns focus to the button; the
  scrim and the close button close it.
- 1100px (read mode): the window scrolls, `<main>` does not; the bar, the
  sidebar and the scroll-spy work; the search field shows its full
  placeholder.
- No failed request and no console error; the step 1 checks (fonts,
  search, theme toggle) pass again.
