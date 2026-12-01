import { useState } from 'react'
import { request } from '../../../services/http/client'
import { useAuthStore } from '../../../store/authStore'
export default function SecurityTab() {
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const run = async (fn: () => Promise<unknown>) => { setBusy(true); setMessage(''); try { await fn(); setMessage('Operação concluída.') } catch (e) { setMessage((e as Error).message) } finally { setBusy(false) } }
  const credentials = () => ({ password })
  return <div style={{ display: 'grid', gap: 20 }}>
    <section className="card" style={{ display: 'grid', gap: 12 }}>
      <h3>Senha do administrador</h3>
      <label>Senha atual<input className="input" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} /></label>
      <label>Nova senha (mínimo 12 caracteres)<input className="input" type="password" autoComplete="new-password" value={newPassword} onChange={e => setNewPassword(e.target.value)} /></label>
      <button className="btn btn-fire" disabled={busy || newPassword.length < 12} onClick={() => run(async () => { await request('/admin/auth/password', { method: 'POST', body: JSON.stringify({ ...credentials(), newPassword }) }); useAuthStore.setState({ user: null }); sessionStorage.removeItem('campvote_role') })}>Alterar senha e sair</button>
    </section>
    {message && <p role="status">{message}</p>}
  </div>
}
