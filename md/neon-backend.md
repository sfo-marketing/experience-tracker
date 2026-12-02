# Neon Backend

## Summary

The Property Numbering & Export App stores properties in **Neon** (serverless Postgres) and reads/writes them directly from the browser through the **Neon Data API** (a PostgREST-compatible REST layer). The app stays 100% client-side (React SPA on Netlify) — no server tier.

**Why Neon:** the free plan allows 100 projects per org, 0.5 GB storage and 100 CU-hours per project per month, and compute scales to zero after 5 minutes idle and wakes automatically on the next query. That suits running many small proof-of-concept apps.

## Architecture

- **Client:** `@neondatabase/neon-js` (beta, pinned), one instance built in `src/lib/db/client.ts` via `getDbClient()`. Returns `null` when config is missing so callers no-op.
- **Anonymous access:** there is no static anon key. With `allowAnonymous: true` the SDK fetches a short-lived anonymous JWT from Neon Auth at runtime, caches it, and attaches it as `Authorization: Bearer <jwt>`. Only two public URLs are configured.
- **Query layer:** `src/lib/db/properties.ts` — `fetchAllProperties`, `bulkInsertProperties`, `updatePropertyFields` (match-review path), `updatePropertyRecord` (intake inline edit, allows lat/lng), `bulkUpdateOrder` (per-row updates, not an upsert). Types in `src/lib/db/types.ts`.
- **Schema/policy:** `neon/0001_create_properties.sql` — `properties` table, index on `list_order`, RLS enabled. The `anonymous` Postgres role is granted `select, insert, update` with three open policies (`TO anonymous`). No delete policy — the app never deletes.
- **Auth model:** none by design ("no auth phase"). Anyone with the public URLs can read and write. Neon's docs only demonstrate SELECT for the `anonymous` role; granting INSERT/UPDATE is an intentional extension for this app. Add real auth before using sensitive data.

## Configuration

| Var | Source |
|---|---|
| `VITE_NEON_DATA_API_URL` | Neon console → Data API (`https://<endpoint>.apirest.<region>.aws.neon.tech/<db>/rest/v1`) |
| `VITE_NEON_AUTH_URL` | Neon console → Auth → Configuration (`https://<endpoint>.neonauth.<region>.aws.neon.tech/<db>/auth`) |
| `VITE_MAPBOX_TOKEN` and optional style/map-center vars | Mapbox / app defaults |

Local: copy `.env.example` to `.env.local` (gitignored). Netlify: set the same vars under Site configuration → Environment variables (build-time). `src/config/env.ts` (`isConfigValid()` / `missingConfigKeys()`) gates the app through `ConfigGate`.

## Setup for a new project / team

1. Create a Neon project. Enable the **Data API** and **Neon Auth** (Managed Better Auth); copy both URLs.
2. Run `neon/0001_create_properties.sql` in the Neon SQL editor (or `psql`). Confirm the `anonymous` role exists.
3. Fill `.env.local`; run `npm install && npm run dev`.
4. Add the two URL vars (plus Mapbox vars) as Netlify site environment variables and deploy (see `deployment-netlify.md`).
5. Load data through the Data intake flow (CSV/XLSX/GeoJSON).

## Status

| Phase | State |
|---|---|
| 0 — Spike (limits, anon-JWT pattern, RLS syntax, client choice) | Done; anon select/insert/update verified end-to-end |
| 1 — Project + schema | Done |
| 2 — Client + query-layer swap (`src/lib/db/`) | Done; build, typecheck and 72 tests pass |
| 3 — Env, config gate, deploy workflow | Done in code |
| 4 — Cutover & verification | **Open** |

### Phase 4 — remaining

- Commit and push; create the Netlify site and set `VITE_NEON_DATA_API_URL` / `VITE_NEON_AUTH_URL` there. Remove any retired backend secrets from GitHub.
- Confirm the deployed app loads past `ConfigGate` against production Neon.
- Re-import the source CSV through Data intake (the table starts empty).
- Run the roadmap smoke test (`property-numbering-app-roadmap.md` Phases 1, 4, 5, 8): CSV import with validation errors, renumber, manual reorder persists, PDF export, re-upload match/review.
- Decommission the previous backend project and delete the untracked legacy schema folder left in the project root.

**Checkpoint:** full smoke test passes on Neon; no legacy backend env vars or secrets remain in the repo, Netlify or GitHub Actions.

## Risks / open items

- `@neondatabase/neon-js` and Neon Auth are beta — pin versions and re-test on upgrades.
- Free-plan monthly caps (100 CU-hours, 0.5 GB, 5 GB egress) suspend compute until the next month if exceeded.
- Rotate the Neon owner password if it has been shared outside a secrets manager.
