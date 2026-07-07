export class ApiError extends Error {
  status: number
  code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

const TOKEN_KEY = 'recipe_admin_token'

interface StoredToken {
  token: string
  expires_at: number
}

export const tokenStore = {
  get(): string | null {
    const raw = localStorage.getItem(TOKEN_KEY)
    if (!raw) return null
    try {
      const stored: StoredToken = JSON.parse(raw)
      if (!stored.token || Date.now() >= stored.expires_at) {
        localStorage.removeItem(TOKEN_KEY)
        return null
      }
      return stored.token
    } catch {
      localStorage.removeItem(TOKEN_KEY)
      return null
    }
  },
  set(token: string, expiresInSec: number) {
    const stored: StoredToken = { token, expires_at: Date.now() + expiresInSec * 1000 }
    localStorage.setItem(TOKEN_KEY, JSON.stringify(stored))
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY)
  },
}

interface RequestOptions {
  method?: string
  body?: unknown
  auth?: boolean
  signal?: AbortSignal
}

export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {}
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json'
  if (opts.auth) {
    const token = tokenStore.get()
    if (token) headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(path, {
    method: opts.method ?? 'GET',
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    signal: opts.signal,
  })

  if (res.status === 204) return undefined as T

  if (!res.ok) {
    let code = 'unknown'
    let message = `HTTP ${res.status}`
    try {
      const payload = await res.json()
      if (payload?.error) {
        code = payload.error.code ?? code
        message = payload.error.message ?? message
      }
    } catch {
      // non-JSON error body; keep fallbacks
    }
    if (res.status === 401 && opts.auth) tokenStore.clear()
    throw new ApiError(res.status, code, message)
  }

  return res.json() as Promise<T>
}
