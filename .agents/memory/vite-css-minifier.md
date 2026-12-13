---
name: Vite production CSS minifier
description: Why production CSS minification uses esbuild instead of Vite's default Lightning CSS.
---

Keep `build.cssMinify` set to `"esbuild"` for production builds.

**Why:** Vite's default Lightning CSS minifier failed on generated Tailwind CSS after the supported Vite upgrade, while esbuild completed the build.

**How to apply:** Retain this setting unless the generated Tailwind CSS or minifier changes; verify with `npm run build` before switching.
