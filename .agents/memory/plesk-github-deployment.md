---
name: Plesk GitHub deployment
description: Plesk builds the Node app after pulling source from GitHub.
---

For this project, keep generated `dist/` output out of Git. After every source pull, build on Plesk with `npm ci --include=dev` and `npm run build`; the app starts `dist/index.cjs` and serves static files from `dist/public`.

**Why:** Plesk cannot use the Replit workspace build. Building on the server keeps generated files out of Git while ensuring its startup file and static assets exist before restart.

**How to apply:** Set the application root to the cloned repository containing `package.json`, use `dist/public` as the document root and `dist/index.cjs` as the startup file, then pull, build, and restart in that order. Configure `SUPABASE_DATABASE_URL` and `SESSION_SECRET` in Plesk.