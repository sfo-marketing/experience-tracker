# Deploying a Team Instance (Netlify + Neon)

The app is a team-agnostic template. Source is managed on GitHub; **each team gets one Netlify site and one Neon project**. Nothing team-specific lives in the repo — teams differ only by environment variables and the data they upload.

```
GitHub repo (shared code) ──┬─▶ Netlify site A  ──▶ Neon project A (Team A data)
                            ├─▶ Netlify site B  ──▶ Neon project B (Team B data)
                            └─▶ ...
```

## Per-team setup (about 10 minutes)

### 1. Neon (database)
1. Create a Neon project for the team (free plan: 100 projects/org).
2. Enable **Data API** and **Auth** (Managed Better Auth) in the console. Copy:
   - Data API URL → `VITE_NEON_DATA_API_URL`
   - Auth URL → `VITE_NEON_AUTH_URL`
3. In the Neon SQL Editor, run [`neon/0001_create_properties.sql`](../neon/0001_create_properties.sql). It is idempotent and safe to re-run.

### 2. Netlify (hosting)
1. Netlify → **Add new project → Import from Git** → choose this repo. Build settings come from `netlify.toml` (`npm run build`, publish `dist`, Node 22).
2. Before the first deploy, set these under **Site configuration → Environment variables**:

| Variable | Required | Notes |
|---|---|---|
| `VITE_NEON_DATA_API_URL` | yes | from the team's Neon project |
| `VITE_NEON_AUTH_URL` | yes | from the team's Neon project |
| `VITE_MAPBOX_TOKEN` | yes | public `pk.` token; URL-restrict it to the team's Netlify domain |
| `VITE_APP_TITLE` / `VITE_APP_SUBTITLE` | no | header + browser-tab branding |
| `VITE_MAPBOX_STYLE_URL` | no | defaults to `mapbox://styles/mapbox/light-v11` |
| `VITE_DEFAULT_MAP_CENTER_LNG` / `_LAT` / `VITE_DEFAULT_MAP_ZOOM` | no | initial map view for the team's market |

3. Deploy. `VITE_*` values are baked in at build time, so **changing a variable requires a redeploy** (Deploys → Trigger deploy).
4. Smoke test: app loads past the setup screen → Data intake → Load sample file → confirm.

### 3. Load the team's data
Upload the team's CSV/XLSX/GeoJSON through **Data intake**. Rows go only to that team's Neon project. Do not commit team datasets to the repo (`/data/` is gitignored).

## Ongoing
- **Code changes:** push to GitHub. CI (`.github/workflows/ci.yml`) runs tests + build; every team's Netlify site redeploys from `main` (or pin a team to a branch/tag in Netlify if it should upgrade on its own schedule).
- **Schema changes:** add a new numbered file in `neon/` and run it against each team's project.
- **New team:** repeat the two setup sections above; no code change.

## Local development
Copy `.env.example` to `.env.local`, point it at a dev Neon project, `npm run dev`.

## Security notes
- No auth by design: anyone with a site's public URLs can read/write that team's data. Keep Netlify URLs unshared, or add Netlify password protection (paid) / real auth for sensitive data.
- Never put a Neon connection string (owner password) in Netlify env vars or the repo — the browser only needs the two public URLs.
- Teams are isolated by separate Neon projects, not by row-level tenancy.
