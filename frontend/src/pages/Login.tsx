import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { IScannerControls } from '@zxing/browser'
import { ScanLine, ArrowRight } from 'lucide-react'
import Brand from '../components/Brand'
import { useAuthStore } from '../store/authStore'
export default function Login() {
  const [token, setToken] = useState('')
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  const [busy, setBusy] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  const controls = useRef<IScannerControls | null>(null)
  const generation = useRef(0)
  const { loginQr, user, error: loginError, isLoading, clearError } = useAuthStore()
  const navigate = useNavigate()
  useEffect(() => { if (user) navigate(user.isAdmin ? '/admin/dashboard' : '/categorias', { replace: true }) }, [user, navigate])
  useEffect(() => () => { generation.current++; controls.current?.stop() }, [])
  const stop = () => { generation.current++; controls.current?.stop(); controls.current = null; setReading(false) }
  const scan = async () => {
    setError(''); setReading(true)
    const current = ++generation.current
    try {
      const { BrowserQRCodeReader } = await import('@zxing/browser')
      if (current !== generation.current) return
      const reader = new BrowserQRCodeReader()
      const active = await reader.decodeFromVideoDevice(undefined, video.current!, (result, _error, control) => {
        if (result) { setToken(result.getText().trim()); control.stop(); setReading(false) }
      })
      if (current !== generation.current) active.stop()
      else controls.current = active
    } catch { setReading(false); setError('Não foi possível abrir a câmera. Permita o acesso ou use o leitor externo.') }
  }
  const submit = async () => {
    setError(''); clearError(); setBusy(true)
    try {
      await loginQr(token)
    } catch (e) { setError((e as Error).message) }
    finally { setBusy(false) }
  }
  return <main className="auth-layout"><section className="auth-story"><Brand /><div><p className="eyebrow">A sua escolha faz parte.</p><h1>Um evento.<br />Muitas vozes.</h1><p>Participe das votações do seu acampamento com seu cartão pessoal.</p></div><span className="auth-caption">CampVote / Votação do evento</span></section><section className="auth-panel">
    <p className="eyebrow">Área do participante</p><h2>Vamos votar?</h2><p className="muted">Conecte-se ao Wi-Fi do evento e tenha seu QR Code em mãos.</p><div className="scan-symbol" aria-hidden="true"><ScanLine size={56} strokeWidth={1.3} /></div>
    <video ref={video} muted playsInline style={{ width: '100%', display: reading ? 'block' : 'none' }} />
    <button className="btn btn-outline" onClick={reading ? stop : scan}>{reading ? 'Parar câmera' : 'Escanear meu QR Code'}</button>
    <form className="auth-form" style={{ display: 'grid', gap: 14 }} onSubmit={e => { e.preventDefault(); void submit() }}>
      <label>Ou use o leitor de QR Code<input className="input" type="password" autoComplete="off" required value={token} onChange={e => { setToken(e.target.value.trim()) }} placeholder="Leia o cartão com o scanner" /></label>
      {(error || loginError) && <p role="alert">{error || loginError}</p>}
      <button className="btn btn-fire" disabled={busy || isLoading || !token}>{busy || isLoading ? 'Verificando...' : 'Entrar e votar'}<ArrowRight size={18} /></button>
    </form><Link className="auth-switch" to="/admin/login">Sou organizador</Link></section>
  </main>
}
