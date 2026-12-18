# 04 — Material Design 3, step 3: page components and motion

Date: 2026-12-18. The last of three steps (notes 02, 03), after the aursu/minio
documentation's step 3 (`aursu/docs`, note 22). Styles in
`assets/css/_components.scss` (imported last) and `_icons.scss`, behaviour in
`assets/js/md3.js`.

## What

- **Admonitions** (`shortcodes/admonition.html`, 82 on the site): tonal
  cards with rounded corners and an icon before the title, coloured by
  role as `aursu/docs` does: note and tip on the primary container,
  important on the tertiary container, caution and warning on the error
  container; links, code and list markers in the card's colour. Icons are
  Material Symbols `info`, `error` and `warning` (the `aursu/docs`
  `_icons.scss`, copied). 52 admonitions had no title; they are now titled
  by their type ("Note", "Tip", "Caution", "Important", "Warning"), as the
  aursu/minio documentation's are.
- **Tables** (a new render hook, `_markup/render-table.html`: Hugo's own
  table markup in a `.table-responsive` card; 44 tables): an MD3 data table
  on a card, header on the container colour, rows divided by lines, a hover
  state on rows. Inline code breaks anywhere in the theme
  (`word-break: break-all`); in tables words no longer break, the columns
  grow to fit them, and on screens up to 640px the table keeps a minimum
  width of 36rem and the card scrolls sideways.
- **Code blocks**: rounded and outlined. The copy button
  (`js/clipboard.js`) becomes an MD3 icon button (Material Symbols
  `content_copy`, `check` after a copy) that shows on hover and focus
  (always on touch screens), and a **snackbar** confirms the copy ("Copied
  to clipboard"). Upstream's button showed the words "Copy" and "Copied".
- **Tabs** (`shortcodes/tabs.html`, 13 tab sets): MD3 primary tabs with a
  hover state and an indicator that slides to the selected tab; the panel
  fades in. Without the script, an underline marks the selected tab. The
  radio inputs were `display: none`, so the tabs could not be reached from
  the keyboard; they are visually hidden now (`sr-only`), the arrow keys
  switch tabs, and the focused tab shows an outline.
- **Back-to-top FAB** (Material Symbols `arrow_upward`): appears after the
  first screen, scales in, scrolls to the top (smoothly unless reduced
  motion) and moves focus to the brand. It sits under the app bar and the
  modal drawer.
- **Ripple** from the press point on the app bar's buttons and links, the
  drawer's items, tabs, the copy button and the FAB; primary button only,
  none under reduced motion.

## Why this way

- **Over the theme, as in `aursu/docs`.** The components restyle the
  theme's markup from one file imported last; the selectors are specific
  enough to win over the typography plugin's `.prose :where(...)` rules and
  the vendor's `.highlight.copy:hover .copy-btn`, which Tailwind's output
  and the vendor file would otherwise apply.
- **The shortcodes are rewritten, not overridden.** Their Tailwind colour
  classes (`text-[#1467c2]`, `bg-blue-500/10`, ...) encoded upstream's
  palette per type; a stylesheet would have had to undo each. The new
  markup carries the type (`admonition--note`) and the colours come from
  the tokens.
- **The copy button calls the snackbar.** `aursu/docs` watches
  `sphinx-copybutton`'s `success` class, which it cannot change; here
  `clipboard.js` is the theme's own, so its success handler sets the class
  and shows the snackbar directly.
- **Long literals scroll, they are not split.** Two of the 44 tables are
  wider than the content column even on a 1440px screen: the Fortanix
  page shows an 88-character base64 API key, the Google Cloud Secret
  Manager page the key `keystore.gcp.secretmanager.credentials.private_key_id`.
  Their cards scroll sideways, as `aursu/docs` chose for its tables;
  breaking them anywhere would bring back letter-by-letter splitting of
  every literal.

## Checks

On the build host (Node 24.22.3, Hugo extended 0.138.0): `build-pages.sh`,
89 pages, no warnings; no link to the site root; 82 admonitions (11
caution, 17 important, 34 note, 17 tip, 3 warning) and 44 of 44 tables in
cards.

Chromium (Playwright 1.65.1), site served under `/minio/kes/`, light and
dark, 1440px and 412px:

- caution, important and note cards on the error, tertiary and primary
  containers (the token's colour in each scheme), with the icon and a 12px
  radius;
- the table header on the container colour; at 412px the card scrolls
  (576px of table in 370px);
- a copy puts exactly the block's text in the clipboard, shows the check
  icon and the snackbar, and both go away after 2.5s;
- tabs: the indicator under the selected tab, a click moves it and shows
  the panel, `ArrowLeft` on the focused input switches back, and the
  focused tab shows an outline;
- the FAB appears after scrolling, returns to the top and focuses the
  brand; a press on a drawer item makes one ripple, and none under reduced
  motion;
- no failed request, no console error; the checks of steps 1 and 2 pass
  again.
