const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'
let accessToken: string | null = null
let refreshPromise: Promise<unknown> | null = null
export const setAccessToken = (value: string | null) => { accessToken = value }
export async function request<T = unknown>(endpoint: string, options: RequestInit = {}, retry = true): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Content-Type', 'application/json')
  headers.set('X-Campvote-Request', '1')
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)
  const response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers, credentials: 'include' })
  const publicAuth = /\/(login|validate|refresh)$/.test(endpoint)
  if (response.status === 401 && retry && accessToken && !publicAuth) {
    refreshPromise ??= request<{ accessToken: string }>(sessionStorage.getItem('campvote_role') === 'admin' ? '/admin/auth/refresh' : '/auth/refresh', { method: 'POST' }, false)
      .then(result => { setAccessToken(result.accessToken) }).catch(error => { setAccessToken(null); window.dispatchEvent(new Event('campvote:session-ended')); throw error }).finally(() => { refreshPromise = null })
    await refreshPromise
    return request<T>(endpoint, options, false)
  }
  const body = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) throw new Error(Array.isArray(body?.message) ? body.message.join(' ') : body?.message || `Erro HTTP ${response.status}`)
  return body as T
}
