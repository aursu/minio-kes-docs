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
