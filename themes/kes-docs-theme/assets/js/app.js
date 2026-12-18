import { clipboard } from "./clipboard";
import { header } from "./header";
import { imagePreview } from "./imagePreview";
import { themeToggle } from "./md3";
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

// Theme toggle (MD3)
themeToggle();
