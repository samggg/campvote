const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '')
let accessToken: string | null = null
let refreshPromise: Promise<unknown> | null = null
export const setAccessToken = (value: string | null) => { accessToken = value }
export async function request<T = unknown>(endpoint: string, options: RequestInit = {}, retry = true): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Content-Type', 'application/json')
  headers.set('X-Campvote-Request', '1')
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers, credentials: 'include' })
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw error
    throw new Error('Não foi possível conectar ao servidor. Confira a conexão com a rede do evento e se o servidor está ligado.')
  }
  const publicAuth = /\/(login|validate|refresh)$/.test(endpoint)
  if (response.status === 401 && retry && accessToken && !publicAuth) {
    refreshPromise ??= request<{ accessToken: string }>(sessionStorage.getItem('campvote_role') === 'admin' ? '/admin/auth/refresh' : '/auth/refresh', { method: 'POST' }, false)
      .then(result => { setAccessToken(result.accessToken) }).catch(error => { setAccessToken(null); window.dispatchEvent(new Event('campvote:session-ended')); throw error }).finally(() => { refreshPromise = null })
    await refreshPromise
    return request<T>(endpoint, options, false)
  }
  const body = response.status === 204 ? null : await response.json().catch(() => null)
  if (endpoint === '/auth/qr/login' && response.status === 404) {
    throw new Error('O serviço de login não foi encontrado (HTTP 404). Peça ao organizador para verificar o endereço da API e se o backend está atualizado.')
  }
  if ([502, 503, 504].includes(response.status)) {
    throw new Error('O servidor do evento está indisponível. Peça ao organizador para verificar se a API está em execução.')
  }
  if (!response.ok) throw new Error(Array.isArray(body?.message) ? body.message.join(' ') : body?.message || `Erro HTTP ${response.status}`)
  if (response.status !== 204 && body === null) throw new Error('O servidor retornou uma resposta inesperada. Peça ao organizador para verificar o endereço da API.')
  return body as T
}
