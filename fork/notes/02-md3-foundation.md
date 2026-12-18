# 02 — Material Design 3, step 1: tokens, fonts, top app bar

Date: 2026-12-18. The first of three steps that bring the KES documentation
to the Material Design 3 style of aursu.github.io and of the aursu/minio
documentation (`aursu/docs`, its notes 20–22), so that `/minio/kes/` reads
as part of the same site as `/minio/`.

## What

- **Colour tokens** (`assets/css/_md3.scss`): the `--md-*` tokens of
  `aursu/docs`, copied value for value (checked by a diff of the token
  lines), with the radii and the `:focus-visible` outline in the primary
  colour. Light by default; dark when the reader chose it
  (`html.dark-mode`) or, without a choice, when the system prefers it
  (unless `html.light-mode`). The Sphinx-only image variables of that file
  are left out.
- **Tailwind on the tokens** (`tailwind.config.js`). The theme's templates
  colour everything with Tailwind classes over three palettes: `light-*`,
  `dark-*` (used with `dark:`) and MinIO's red accent `theme-red`. They now
  point at tokens: surfaces and lines of both palettes at the surface,
  container and outline roles, the red accent at the primary role (the
  active page in the sidebar, hovers, the selected tab), the default border
  at `outline-variant`, and a new `surface` colour (page background, the
  sticky table-of-contents row, the sidebar). Each colour is a `color-mix`
  of its token with `<alpha-value>`, so the opacity modifiers the templates
  use (`bg-light-300/50`) still work.
- **`dark:` follows the tokens**: `darkMode` is a variant for
  `html.dark-mode`, and for the system preference unless `html.light-mode`.
  Upstream keyed it on `html.dark`, which nothing set: its toggle was
  commented out.
- **Theme roles** (`_theme.scss`): `--text-color`, `--link-color`,
  `--pre-bg` and the others point at tokens, one value each; upstream kept a
  light and a dark value per role.
- **Fonts**: Roboto (400, 400 italic, 500, 700) and Roboto Mono (400, 400
  italic, 700), the `.woff2` files and `_font.scss` of `aursu/docs`
  (`@fontsource` 5.2.5, Apache-2.0, `static/fonts/roboto/LICENSE.txt`).
  Geist, Geist Mono, Inter and Satoshi are removed, with their preloads.
  Code blocks and inline code in Roboto Mono 400 (upstream: bold).
- **Syntax highlighting** for both schemes: the `aursu/docs` colours over
  the theme's Chroma styles (`_md3-highlight.scss`, imported after
  `vendors/_highlightjs.scss`; Chroma writes the Pygments class names).
  `:root` in the selector lifts it over the vendor's
  `:root:not(.dark) .chroma .x`.
- **Top app bar** (`site-header.html`, `_appbar.scss` from `aursu/docs`):
  the brand `aursu/minio-kes`, a `Documentation` label, the search field
  (MD3 search bar), MinIO Docs, Notebook, Blog, Downloads, GitHub, and a
  theme toggle. The large "Documentation" title, the decorative
  background image (`bg.png`) and the empty docs and platform menu bars
  are gone. On narrow screens the search field takes a row of its own;
  below 640px the label and the text links hide (from step 2 the label
  hides below 1280px, note 03).
- **Theme choice** (`head/theme.html`, `js/md3.js`): the toggle keeps the
  choice in `localStorage` under `docs-theme`, the key of the aursu/minio
  documentation; both are served from aursu.github.io, so one choice holds
  for the whole site. A script in `<head>` applies it before the page
  renders.
- **Search in the app bar** (`search.html`): the theme's FlexSearch field,
  its ids, data attributes and classes kept for `search.js`. The results
  open as a menu surface under the field over a scrim; `Escape` or the
  clear button empties the field. `search.js` no longer hides the field in
  read mode (below 1280px): it lives in the app bar now and stays visible.

## Why this way

- **Tailwind stays.** Every template is written in Tailwind classes;
  moving to SCSS would rewrite them all. Pointing the palettes at the
  tokens recolours the templates without touching them, and the new parts
  (tokens, app bar, highlighting) are SCSS as in `aursu/docs`, which Hugo
  compiles and joins with Tailwind's output.
- **Same tokens, fonts and keys as `aursu/docs`.** One palette, one type
  face and one stored choice make the two documentations read as one
  site, and a token change can be copied between them.
- **The sidebar on the page surface.** In the dark scheme it had a
  lighter panel of its own (`dark:bg-dark-100`) that ended mid-page;
  `aursu/docs` puts its drawer on the page surface too. The drawer itself
  is step 2.

## Checks

On the build host (Node 24.22.3, Hugo extended 0.138.0): `build-pages.sh`,
89 pages, no warnings; no link to the site root. In the generated CSS the
opacity modifiers resolve (`bg-light-300/50` to a 50% mix) and the `dark:`
rules exist for both `.dark-mode` and the system preference.

Chromium (Playwright 1.65.1), site served under `/minio/kes/`, light and
dark system scheme, 1440px and 412px, five pages: Roboto and Roboto Mono
loaded; page background `#f9fafb` / `#111418`; the search field visible;
no broken image, failed request or console error. Search for "policy"
finds 7 pages under `/minio/kes/`; `Escape` empties the field and closes
the results, the field stays. The toggle switches the scheme, stores
`docs-theme`, and the choice survives a reload. Screenshots of a tutorial
page, its code blocks and the open search, in both schemes.

## Next

- Step 2: navigation: sticky app bar, navigation drawer, the menu button
  (collapse on wide screens, modal drawer on narrow ones), "On This Page"
  that follows the reading position.
- Step 3: page components (admonitions, tables, code blocks and copy,
  tabs) and motion.
