import { defineConfig } from "tsup";

export default defineConfig({
	entry: ["src/loader.ts"],
	format: ["cjs", "esm", "iife"],
	globalName: "PathPandaBundle",

	// IMPORTANT: enable bundling
	bundle: true,

	// Load CSS inside JS bundle
	injectStyle: true,
	loader: {
		".css": "css",
	},

	dts: false,
	minify: true,
	sourcemap: false,
	clean: true,
	outDir: "dist",
});
