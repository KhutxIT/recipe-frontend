// Cloudflare Worker entry for the frontend (Workers + static assets model).
//
// - /api/*  → reverse-proxied to the backend (Render), keeping the browser
//             same-origin so the backend needs no CORS (mirrors the Vite dev
//             proxy in vite.config.ts).
// - everything else → served from the built static assets; unknown paths fall
//   back to index.html via `not_found_handling: single-page-application`
//   (see wrangler.jsonc), so react-router client routes work on refresh.
//
// Set BACKEND_ORIGIN in wrangler.jsonc `vars` (or the dashboard),
// e.g. https://recipe-api.onrender.com
export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    if (url.pathname.startsWith('/api/')) {
      const origin = (env.BACKEND_ORIGIN || '').replace(/\/+$/, '')
      if (!origin) {
        return new Response(
          JSON.stringify({ error: { code: 'config_error', message: 'BACKEND_ORIGIN is not set' } }),
          { status: 500, headers: { 'content-type': 'application/json' } },
        )
      }
      // Forward method, headers and body unchanged.
      return fetch(new Request(origin + url.pathname + url.search, request))
    }

    return env.ASSETS.fetch(request)
  },
}
