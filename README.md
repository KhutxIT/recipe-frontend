# Recipe Box — Frontend

React + TypeScript + Vite + Tailwind CSS v4 frontend for the recipe API in `../backend`.

## Features

- Browse recipes with photo cards, search by keyword, filter by cuisine and ingredients (any-match), pagination — all state kept in the URL so refresh/back/share work.
- Recipe detail page with photo, ingredient list, and numbered step-by-step instructions.
- Admin: login (JWT), create/edit recipes with dynamic ingredient and step rows, delete with confirmation. Expired/invalid tokens redirect to login and return you to where you were.

## Requirements

- Node.js 22+ (pinned via asdf in the repo root `.tool-versions`)
- The backend running on `http://localhost:8080` (no CORS needed — the Vite dev server proxies `/api` there, see `vite.config.ts`)

## Run locally

```bash
# 1. Backend (from ../backend): MySQL, API, sample data
make up && make run     # and once: make seed

# 2. Frontend (from this directory)
npm install
npm run dev             # → http://localhost:5173
```

Admin login: `admin` / `admin_secret` (backend defaults).

## Scripts

- `npm run dev` — dev server with API proxy
- `npm run build` — type-check (`tsc -b`) + production build to `dist/`
- `npm run lint` — oxlint
- `npm run preview` — serve the production build (note: no API proxy; dev mode is the intended local setup)

## Deployment (Cloudflare Workers + static assets, free)

Deployed as a **Worker with static assets** (Cloudflare's current model — the
classic "Pages Functions" don't run here). To keep the backend CORS-free (like
the dev proxy), a small Worker reverse-proxies `/api/*` to the backend; all
other paths are served from the built assets:

- [`worker.js`](worker.js) — forwards `/api/*` to `BACKEND_ORIGIN`, otherwise
  `env.ASSETS.fetch(request)`.
- [`wrangler.jsonc`](wrangler.jsonc) — `main` worker + `assets` binding +
  `not_found_handling: single-page-application` (SPA fallback for react-router).
- [`.node-version`](.node-version) — pins Node for the build.

Steps (dash.cloudflare.com → Workers & Pages → Create → Import a repository):

1. Select this repo, **Root directory** `frontend`.
2. Build command `npm run build`; the deploy runs `wrangler deploy` and picks
   up `wrangler.jsonc`.
3. Set `BACKEND_ORIGIN` (your backend URL, `https://<app>.onrender.com`) in the
   Worker dashboard → **Settings → Variables and Secrets → Add → Secret**. It is
   deliberately not in `wrangler.jsonc`, so it survives redeploys and can change
   without a code push. See `../backend/README.md`.
4. Deploy → `https://<worker>.<account>.workers.dev`.

The app calls the API via relative `/api/...` (same in dev and prod), so no
build-time API URL is needed — only `BACKEND_ORIGIN` used by the proxy Worker.

Validate the config locally without deploying:

```bash
npm run build && npx wrangler deploy --dry-run
```

## Structure

```
src/
  types.ts        # DTO interfaces mirroring the backend JSON (snake_case)
  api/            # fetch client (envelope/error handling, token store) + endpoint functions
  auth/           # AuthContext + RequireAuth route guard
  hooks/useApi.ts # fetch-on-change hook with AbortController
  components/     # Layout, RecipeCard, FilterBar, IngredientMultiSelect, Pagination, Feedback
  pages/          # RecipeList, RecipeDetail, Login, RecipeForm (create+edit), NotFound
```
