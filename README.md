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

## Deployment (Cloudflare Pages, free)

The frontend deploys to **Cloudflare Pages**. To keep the backend CORS-free
(just like the dev proxy), a Pages Function reverse-proxies `/api/*` to the
backend instead of the browser calling it cross-origin:

- [`functions/api/[[path]].js`](functions/api/[[path]].js) — forwards `/api/*`
  to `BACKEND_ORIGIN` (the Render URL).
- [`public/_redirects`](public/_redirects) — SPA fallback so client-side routes
  resolve to `index.html`.
- [`.node-version`](.node-version) — pins Node for the Pages build.

Steps (dash.cloudflare.com → Workers & Pages → Pages → Connect to Git):

1. Select this repo, **Root directory** `frontend`.
2. Build command `npm run build`, output directory `dist`.
3. Add environment variable `BACKEND_ORIGIN=https://<app>.onrender.com`
   (your deployed backend, see `../backend/README.md`).
4. Deploy → `https://<project>.pages.dev`.

The app calls the API via relative `/api/...`, so no build-time API URL is
needed — only the `BACKEND_ORIGIN` used by the proxy function.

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
