// Material Design 3 behaviour of the fork (see fork/notes in the repository).

// -----------------------------------------------
// Theme toggle in the top app bar: switches between the light and the dark
// scheme and keeps the choice in localStorage ("docs-theme", the key of the
// aursu/minio documentation, so one choice holds for the whole site).
// partials/head/theme.html applies it before the page renders.
// -----------------------------------------------
export const themeToggle = () => {
	const root = document.documentElement;
	const button = document.getElementById("theme-toggle");

	if (!button) return;

	const isDark = () => {
		if (root.classList.contains("dark-mode")) return true;
		if (root.classList.contains("light-mode")) return false;
		return window.matchMedia("(prefers-color-scheme: dark)").matches;
	};

	const label = () => {
		button.setAttribute("aria-label", isDark() ? "Switch to light theme" : "Switch to dark theme");
	};

	button.addEventListener("click", () => {
		const next = isDark() ? "light" : "dark";
		root.classList.remove("dark-mode", "light-mode");
		root.classList.add(next + "-mode");
		try {
			localStorage.setItem("docs-theme", next);
		} catch (e) {}
		label();
	});

	label();
};

const WIDE = window.matchMedia("(min-width: 1024px)"); // the theme's lg breakpoint

// -----------------------------------------------
// App bar height: --appbar-h, for the sticky sidebar, the table of contents
// and the anchor offsets (the bar grows when the search field wraps).
// -----------------------------------------------
export const appbarHeight = () => {
	const root = document.documentElement;
	const appbar = document.getElementById("header");

	if (!appbar) return;

	const set = () => root.style.setProperty("--appbar-h", appbar.offsetHeight + "px");

	set();
	if ("ResizeObserver" in window) {
		new ResizeObserver(set).observe(appbar);
	} else {
		window.addEventListener("resize", set);
	}
};

// -----------------------------------------------
// Navigation drawer (the sidebar), driven by the menu button of the app bar:
//   - wide screens: collapses and restores the drawer; the choice is kept in
//     localStorage ("docs-drawer", as in the aursu/minio documentation) and
//     applied by partials/head/theme.html before the page renders;
//   - narrow screens: opens it as a modal drawer over a scrim; the scrim, the
//     drawer's close button and Escape close it; never kept.
// -----------------------------------------------
export const navigationDrawer = () => {
	const root = document.documentElement;
	const toggle = document.getElementById("drawer-toggle");
	const drawer = document.getElementById("sidebar");

	if (!toggle || !drawer) return;

	const modalOpen = () => root.classList.contains("drawer-open");

	const sync = () => {
		const open = WIDE.matches ? !root.classList.contains("drawer-collapsed") : modalOpen();
		toggle.setAttribute("aria-expanded", open ? "true" : "false");
		toggle.setAttribute("aria-label", open ? "Hide navigation" : "Show navigation");
	};

	const closeModal = () => {
		root.classList.remove("drawer-open");
		document.querySelectorAll(".drawer-scrim").forEach((el) => el.remove());
		sync();
	};

	const openModal = () => {
		root.classList.add("drawer-open");
		const scrim = document.createElement("div");
		scrim.className = "drawer-scrim";
		scrim.addEventListener("click", closeModal);
		drawer.insertAdjacentElement("afterend", scrim);
		const current = drawer.querySelector("a.is-current") || drawer.querySelector("a");
		if (current) current.focus({ preventScroll: true });
		sync();
	};

	toggle.addEventListener("click", () => {
		if (WIDE.matches) {
			const collapsed = root.classList.toggle("drawer-collapsed");
			try {
				localStorage.setItem("docs-drawer", collapsed ? "collapsed" : "open");
			} catch (e) {}
			sync();
		} else if (modalOpen()) {
			closeModal();
		} else {
			openModal();
		}
	});

	const close = document.getElementById("sidebar-close");
	if (close) close.addEventListener("click", closeModal);

	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape" && modalOpen()) {
			closeModal();
			toggle.focus();
		}
	});

	// Crossing the breakpoint: a modal drawer closes; wide screens get the
	// kept choice back.
	WIDE.addEventListener("change", () => {
		closeModal();
		let kept = null;
		try {
			kept = localStorage.getItem("docs-drawer");
		} catch (e) {}
		root.classList.toggle("drawer-collapsed", WIDE.matches && kept === "collapsed");
		sync();
	});

	sync();
};

// -----------------------------------------------
// "On This Page" follows the reading position: the link of the section being
// read is marked (is-active, aria-current="location"), and on wide screens an
// indicator slides along the guide line to it. At the end of the page the
// last section is marked: it may never reach the top.
// -----------------------------------------------
export const scrollSpy = () => {
	const root = document.documentElement;
	const box = document.getElementById("toc-dropdown");
	const toc = document.getElementById("TableOfContents");

	if (!box || !toc) return;

	const entries = [];
	toc.querySelectorAll('a[href^="#"]').forEach((link) => {
		const target = document.getElementById(decodeURIComponent(link.getAttribute("href").slice(1)));
		if (target) entries.push({ link, target });
	});
	if (!entries.length) return;

	const indicator = document.createElement("span");
	indicator.className = "toc-indicator";
	indicator.setAttribute("aria-hidden", "true");
	box.appendChild(indicator);

	let active = null;

	const moveIndicator = (link) => {
		if (!link || !WIDE.matches) {
			indicator.style.opacity = "0";
			return;
		}
		const boxTop = box.getBoundingClientRect().top;
		const rect = link.getBoundingClientRect();
		indicator.style.opacity = "1";
		indicator.style.height = rect.height + "px";
		indicator.style.transform = "translateY(" + (rect.top - boxTop) + "px)";
	};

	const update = () => {
		// The anchor offset (scroll-padding-top), plus a little.
		const offset = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + 8;
		let current = entries[0];
		for (const entry of entries) {
			if (entry.target.getBoundingClientRect().top - offset <= 0) {
				current = entry;
			} else {
				break;
			}
		}
		if (window.innerHeight + window.scrollY >= root.scrollHeight - 2) {
			current = entries[entries.length - 1];
		}
		if (current.link !== active) {
			if (active) {
				active.classList.remove("is-active");
				active.removeAttribute("aria-current");
			}
			active = current.link;
			active.classList.add("is-active");
			active.setAttribute("aria-current", "location");
		}
		moveIndicator(active);
	};

	let queued = false;
	const schedule = () => {
		if (queued) return;
		queued = true;
		window.requestAnimationFrame(() => {
			queued = false;
			update();
		});
	};

	window.addEventListener("scroll", schedule, { passive: true });
	window.addEventListener("resize", schedule);
	update();
};

const REDUCE_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)");

// -----------------------------------------------
// Snackbar: a short confirmation at the bottom of the screen (a copy from a
// code block, js/clipboard.js).
// -----------------------------------------------
let snackbar = null;
let snackbarTimer = null;

export const showSnackbar = (text) => {
	if (!snackbar) {
		snackbar = document.createElement("div");
		snackbar.className = "md3-snackbar";
		snackbar.setAttribute("role", "status");
		snackbar.setAttribute("aria-live", "polite");
		document.body.appendChild(snackbar);
	}
	snackbar.textContent = text;
	// Restart the entry transition when a second copy follows quickly.
	snackbar.classList.remove("is-visible");
	void snackbar.offsetWidth;
	snackbar.classList.add("is-visible");
	clearTimeout(snackbarTimer);
	snackbarTimer = setTimeout(() => snackbar.classList.remove("is-visible"), 2500);
};

// -----------------------------------------------
// Back-to-top FAB: appears after the first screen, scrolls to the top
// (smoothly unless reduced motion) and moves focus to the brand.
// -----------------------------------------------
export const backToTop = () => {
	const fab = document.createElement("button");
	fab.type = "button";
	fab.className = "md3-fab";
	fab.setAttribute("aria-label", "Back to top");
	fab.title = "Back to top";
	fab.tabIndex = -1;
	document.body.appendChild(fab);

	let visible = false;
	const update = () => {
		const show = window.scrollY > window.innerHeight;
		if (show !== visible) {
			visible = show;
			fab.classList.toggle("is-visible", show);
			fab.tabIndex = show ? 0 : -1;
		}
	};

	let queued = false;
	window.addEventListener(
		"scroll",
		() => {
			if (queued) return;
			queued = true;
			window.requestAnimationFrame(() => {
				queued = false;
				update();
			});
		},
		{ passive: true }
	);

	fab.addEventListener("click", () => {
		window.scrollTo({ top: 0, behavior: REDUCE_MOTION.matches ? "auto" : "smooth" });
		const brand = document.querySelector(".appbar__brand");
		if (brand) brand.focus({ preventScroll: true });
	});

	update();
};

// -----------------------------------------------
// Ripple from the press point on the app bar's buttons and links, the
// drawer's items, tabs, the copy button and the FAB; primary button only,
// none under reduced motion.
// -----------------------------------------------
const RIPPLE_HOSTS = ".appbar__icon, .appbar__link, .drawer__item, .md3-tabset > label, button.copy-btn, .md3-fab";

export const ripples = () => {
	document.addEventListener("pointerdown", (e) => {
		if (e.button !== 0 || REDUCE_MOTION.matches) return;
		const host = e.target.closest && e.target.closest(RIPPLE_HOSTS);
		if (!host) return;
		host.classList.add("md3-ripple-host");
		const box = host.getBoundingClientRect();
		const size = Math.max(box.width, box.height) * 2;
		const ripple = document.createElement("span");
		ripple.className = "md3-ripple";
		ripple.style.width = ripple.style.height = size + "px";
		ripple.style.left = e.clientX - box.left - size / 2 + "px";
		ripple.style.top = e.clientY - box.top - size / 2 + "px";
		host.appendChild(ripple);
		ripple.addEventListener("animationend", () => ripple.remove());
	});
};

// -----------------------------------------------
// Tabs: an indicator that slides to the selected tab
// (shortcodes/tabs.html). Without it, an underline marks the tab.
// -----------------------------------------------
export const tabIndicators = () => {
	document.querySelectorAll(".md3-tabset").forEach((set) => {
		const indicator = document.createElement("span");
		indicator.className = "md3-tab-indicator";
		indicator.setAttribute("aria-hidden", "true");
		set.appendChild(indicator);
		set.classList.add("has-indicator");

		const move = () => {
			const input = set.querySelector(":scope > input:checked");
			const label = input && input.nextElementSibling;
			if (!label || set.offsetParent === null) return;
			indicator.style.width = label.offsetWidth + "px";
			indicator.style.transform = "translate(" + label.offsetLeft + "px, " + (label.offsetTop + label.offsetHeight - 3) + "px)";
		};

		set.addEventListener("change", move);
		window.addEventListener("resize", move);
		// A tab set inside another tab's content has no size until shown.
		document.addEventListener("change", (e) => {
			if (e.target.closest(".md3-tabset") !== set) setTimeout(move, 0);
		});
		move();
	});
};
