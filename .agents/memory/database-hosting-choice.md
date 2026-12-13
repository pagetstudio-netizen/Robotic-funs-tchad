---
name: Database hosting choice
description: The user selected Supabase as the application's primary database and authorized migrating development data.
---

Use the same Supabase database for the Replit preview and production through `SUPABASE_DATABASE_URL`; prefer it in every environment, with `DATABASE_URL` only as fallback. The configured Supabase database contains the full schema and verified copy of the Replit database.

Never use the legacy Supabase migration script that truncates destination tables. The safe transfer refuses non-empty destinations, copies without overwriting, verifies table row counts and content, and intentionally leaves session rows uncopied so users sign in again.

**Why:** The user explicitly clarified that Replit and the production site must share the same Supabase database.

**How to apply:** Prefer `SUPABASE_DATABASE_URL` regardless of runtime mode. Keep the safe one-time transfer script pointed from Replit `DATABASE_URL` to Supabase; never run the legacy truncating script.
