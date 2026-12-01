import { create } from 'zustand'
import { authService } from '../services/AuthService'
import type { User } from '../types'
interface AuthState {
  user: User | null
  isLoading: boolean
  ready: boolean
  error: string | null
  loginQr: (token: string) => Promise<void>
  loginAdmin: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  clearError: () => void
  restoreSession: () => Promise<void>
}
let restoring: ReturnType<typeof authService.restore> | null = null
export const useAuthStore = create<AuthState>(set => ({
  user: null, isLoading: false, ready: false, error: null,
  restoreSession: async () => { restoring ??= authService.restore(); const user = await restoring; set({ user, ready: true }) },
  loginQr: async (token) => {
    set({ isLoading: true, error: null })
    try { set({ user: await authService.loginQr(token), isLoading: false }) }
    catch (e) { set({ error: (e as Error).message, isLoading: false }) }
  },
  loginAdmin: async (email, password) => {
    set({ isLoading: true, error: null })
    try { set({ user: await authService.loginAdmin(email, password), isLoading: false }) }
    catch (e) { set({ error: (e as Error).message, isLoading: false }) }
  },
  logout: async () => {
    try { await authService.logout(); set({ user: null, error: null }) }
    catch (e) { set({ error: `Não foi possível encerrar a sessão: ${(e as Error).message}` }); throw e }
  },
  clearError: () => set({ error: null }),
}))
