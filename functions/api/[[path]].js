// Cloudflare Pages Function: reverse-proxy every /api/* request to the backend
// (Render). This keeps the frontend same-origin, mirroring the Vite dev proxy,
// so the backend needs no CORS. Set BACKEND_ORIGIN in the Pages project env,
// e.g. https://recipe-api.onrender.com
export async function onRequest(context) {
  const { request, env } = context

  const origin = (env.BACKEND_ORIGIN || '').replace(/\/+$/, '')
  if (!origin) {
    return new Response(
      JSON.stringify({ error: { code: 'config_error', message: 'BACKEND_ORIGIN is not set' } }),
      { status: 500, headers: { 'content-type': 'application/json' } },
    )
  }

  const url = new URL(request.url)
  const target = origin + url.pathname + url.search

  // Rebuild the request so method, headers and body are forwarded as-is.
  return fetch(new Request(target, request))
}
