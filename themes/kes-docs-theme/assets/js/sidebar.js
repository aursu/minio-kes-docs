// The sidebar's height and position come from CSS now: it sticks under the
// app bar and fills the rest of the viewport (top-[var(--appbar-h)],
// h-[calc(100vh-var(--appbar-h))]); on narrow screens js/md3.js opens it as
// a modal drawer. Upstream computed its height from the scroll position.
const SIDEBAR_ELEM = document.getElementById("sidebar");

export const sidebar = () => {
	if (SIDEBAR_ELEM) {
		// Open/close on mobile
		const SIDEBAR_OPEN_ELEM = document.getElementById("sidebar-open");
		const SIDEBAR_CLOSE_ELEM = document.getElementById("sidebar-close");

		const closeSidebar = () => {
			SIDEBAR_ELEM.classList.add("hidden");
			SIDEBAR_BACKDROP.remove();
		};

		const SIDEBAR_BACKDROP = document.createElement("div");
		SIDEBAR_BACKDROP.setAttribute("class", "fixed left-0 top-0 w-full h-full bg-black/25 dark:bg-[#10151c40] lg:hidden z-20 cursor-pointer");
		SIDEBAR_BACKDROP.onclick = () => {
			closeSidebar();
		};

		SIDEBAR_OPEN_ELEM.addEventListener("click", () => {
			SIDEBAR_ELEM.classList.remove("hidden");

			if (!SIDEBAR_BACKDROP.parentElement) {
				SIDEBAR_ELEM.insertAdjacentElement("afterend", SIDEBAR_BACKDROP);
			}
		});

		SIDEBAR_CLOSE_ELEM.addEventListener("click", () => {
			closeSidebar();
		});

		// Scroll to active item
		const ACTIVE_ELEM = document.querySelector("#sidebar li > a.is-current");
		if (ACTIVE_ELEM) {
			if (ACTIVE_ELEM && ACTIVE_ELEM.offsetTop > 350) {
				SIDEBAR_ELEM.scrollTop = ACTIVE_ELEM.offsetTop - 40;
			}
		}
	}
};
