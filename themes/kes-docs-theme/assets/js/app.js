import { clipboard } from "./clipboard";
import { header } from "./header";
import { imagePreview } from "./imagePreview";
import { appbarHeight, backToTop, navigationDrawer, ripples, scrollSpy, tabIndicators, themeToggle } from "./md3";
import { siteSearch } from "./search";
import { sidebar } from "./sidebar";
import { toc } from "./toc";

// Search
siteSearch();

// Header
header();

// Sidebar
sidebar();

// TOC
toc();

// Image preview
imagePreview();

// Clipboard
clipboard();

// MD3: theme toggle, app bar height, navigation drawer, "On This Page"
themeToggle();
appbarHeight();
navigationDrawer();
scrollSpy();

// MD3 components: tab indicator, back-to-top FAB, ripple
tabIndicators();
backToTop();
ripples();
