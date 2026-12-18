/** @type {import('tailwindcss').Config} */
const plugin = require("tailwindcss/plugin");

// A colour from an MD3 token (assets/css/_md3.scss). color-mix keeps the
// opacity modifiers (bg-light-300/50) working: Tailwind fills <alpha-value>.
const md = (token) => `color-mix(in srgb, var(${token}) calc(<alpha-value> * 100%), transparent)`;

module.exports = {
	content: ["./layouts/**/*.html", "./assets/**/*.js"],
	// dark: follows the colour tokens: the reader's choice (html.dark-mode),
	// or, without one, the system preference unless light was chosen.
	darkMode: ["variant", ["@media (prefers-color-scheme: dark) { &:not(.light-mode *) }", "&:is(.dark-mode *)"]],
	theme: {
		fontFamily: {
			sans: ["Roboto", "system-ui", "sans-serif"],
			heading: ["Roboto", "system-ui", "sans-serif"],
			mono: ["Roboto Mono", "ui-monospace", "monospace"],
		},
		fontSize: {
			xxxs: 8/16 + "rem",
			xxs: 10/16 + "rem",
			xs: 12/16 + "rem",
			sm: 14/16 + "rem",
			md: "1rem",
			"base": 18/16 + "rem",
			lg: 20/16 + "rem",
			xl: 22/16 + "rem",
			"2xl": "1.5rem",
			"3xl": "1.875rem",
			"4xl": "2.25rem",
			"5xl": "3rem",
			"6xl": "4rem",
			"hero": ["clamp(40px, 6vw, 60px)", "1.2"],
		},
		extend: {
			// The theme's palettes point at MD3 tokens, which follow the scheme:
			// light-* (light-only surfaces and lines) and dark-* (their dark:
			// counterparts), the red accent of MinIO on the primary role.
			colors: {
				surface: md("--md-surface"),
				light: {
					0: md("--md-surface-container-low"),
					100: md("--md-surface-container"),
					200: md("--md-surface-container-high"),
					300: md("--md-outline-variant"),
					400: md("--md-outline-variant"),
					500: md("--md-outline"),
				},
				dark: {
					0: md("--md-surface"),
					100: md("--md-surface-container"),
					200: md("--md-surface-container-high"),
					300: md("--md-outline"),
					400: md("--md-outline"),
					500: md("--md-on-surface-variant"),
				},
				theme: {
					red: {
						DEFAULT: md("--md-primary"),
						hover: md("--md-on-primary-container"),
						strong: md("--md-primary"),
						minimal: md("--md-primary-container"),
						neutral: md("--md-primary-container"),
						bright: md("--md-primary"),
					},
					"theme-neutral-subtle": md("--md-outline-variant"),
					"theme-border-subtle": md("--md-outline"),
				},
			},
			textColor: {
				body: "var(--text-color)",
				muted: "var(--text-muted-color)",
				heading: "var(--headings-color)",
			},
			maxWidth: {
				container: "1300px",
			},
			borderColor: {
				DEFAULT: "var(--md-outline-variant)",
			},
			typography: {
				DEFAULT: {
					css: {
						maxWidth: "100%",
						color: "var(--text-color)",
						a: {
							color: "var(--link-color)",
							textDecoration: "none",
							fontWeight: "400",
							"&:hover": {
								textDecoration: "underline",
								color: "var(--link-color)",
							},
						},
						h1: {
							fontSize: "1.75rem",
							fontWeight: "700",
						},
						h2: {
							fontSize: "1.5rem",
							fontWeight: "700",
							marginTop: "1.5em",
						},
						h3: {
							fontSize: "1.25rem",
							fontWeight: "700",
							marginTop: "1.25em",
						},
						h4: {
							fontSize: "1rem",
							fontWeight: "700",
						},
						h5: {
							fontSize: "1rem",
						},
						h6: {
							fontSize: "0.1rem",
						},
						hr: {
							marginTop: "1.75em",
							marginBottom: "1.75em",
							opacity: "0.5",
						},
						pre: {
							backgroundColor: "var(--pre-bg)",
							color: "var(--text-color)",
							fontWeight: "400",
							borderRadius: "0.1875rem",
							padding: "1rem 1.25rem",
						},
						code: {
							backgroundColor: "var(--pre-bg)",
							color: "var(--text-color)",
							fontWeight: "400",
							padding: "0.1rem 0.25rem 0",
							borderRadius: "0.1875rem",
							lineHeight: "1.2",
							borderWidth: "1px",
							borderColor: "transparent",
							wordBreak: "break-all",
							display: "inline-block",
						},
						"code::before": {
							content: '""',
						},
						"code::after": {
							content: '""',
						},
						li: {
							marginTop: "0",
							marginBottom: "0",
						},
						"li code, ol code": {
							marginTop: "0",
							marginBottom: "0",
						},
						img: {
							borderRadius: "0.1875rem",
							cursor: "pointer",
						},
						strong: {
							color: "inherit",
						},
					},
				},
			},
		},
	},
	plugins: [
		plugin(function ({ addVariant }) {
			addVariant("rm", ":merge(html.read-mode) &");
			addVariant("nrm", ":merge(html:not(.read-mode)) &");
			addVariant("drm", ":merge(html.read-mode.dark) &");
		}),
		require("@tailwindcss/typography"),
	],
};
