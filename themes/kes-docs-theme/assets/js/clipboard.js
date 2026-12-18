import ClipboardJS from "clipboard/src/clipboard";
import { showSnackbar } from "./md3";

export const clipboard = () => {
	const COPY_ELS = document.querySelectorAll(".highlight.copy");

	if (COPY_ELS.length) {
		COPY_ELS.forEach((el) => {
			// Create copy button: an MD3 icon button (_components.scss draws
			// the content_copy icon, and check after a copy)
			const COPY_BTN = document.createElement("button");
			COPY_BTN.setAttribute("class", "copy-btn");
			COPY_BTN.setAttribute("type", "button");
			COPY_BTN.setAttribute("aria-label", "Copy to clipboard");
			COPY_BTN.setAttribute("title", "Copy");

			el.insertAdjacentElement("afterBegin", COPY_BTN);

			// Init clipboard js
			let clipboardBtn = new ClipboardJS(COPY_BTN, {
				text: function (trigger) {
					return trigger.nextElementSibling.innerText.replace(/^\s*[\r\n]/gm, "");
				},
			});

			// Confirm: the check icon for a moment, and a snackbar
			clipboardBtn.on("success", function (e) {
				e.clearSelection();
				e.trigger.classList.add("success");
				showSnackbar("Copied to clipboard");
				setTimeout(function () {
					e.trigger.classList.remove("success");
				}, 2000);
			});
		});
	}
};
