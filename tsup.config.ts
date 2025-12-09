import { defineConfig } from "tsup";

export default defineConfig({
	entry: ["src/loader.ts"],
	format: ["cjs", "esm", "iife"],
	globalName: "PathPandaBundle",
	dts: false,
	minify: true,
	sourcemap: false,
	clean: true,
	outDir: "dist",
});
