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
