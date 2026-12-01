import { request, setAccessToken } from './http/client'
import type { User } from '../types'
type LoginResult = { user: User; accessToken: string }
class AuthService {
  private accept(result: LoginResult) {
    setAccessToken(result.accessToken)
    sessionStorage.setItem('campvote_role', result.user.isAdmin ? 'admin' : 'participant')
    sessionStorage.removeItem('campvote_session')
    localStorage.removeItem('auth_token')
    localStorage.removeItem('campvote_admin_pin_hash')
    return result.user
  }
  async loginAdmin(email: string, password: string) {
    return this.accept(await request<LoginResult>('/admin/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }))
  }
  validateQr(token: string) { return request<{ valid: boolean }>('/auth/qr/validate', { method: 'POST', body: JSON.stringify({ token }) }) }
  async loginQr(token: string) {
    return this.accept(await request<LoginResult>('/auth/qr/login', { method: 'POST', body: JSON.stringify({ token }) }))
  }
  async restore() {
    const role = sessionStorage.getItem('campvote_role')
    if (!role) return null
    try { return this.accept(await request<LoginResult>(role === 'admin' ? '/admin/auth/refresh' : '/auth/refresh', { method: 'POST' })) }
    catch { setAccessToken(null); sessionStorage.removeItem('campvote_role'); return null }
  }
  async logout() {
    await request('/auth/logout', { method: 'POST' })
    setAccessToken(null)
    sessionStorage.removeItem('campvote_role')
  }
}
export const authService = new AuthService()
