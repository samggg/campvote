import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Brand from '../components/Brand'
import CampScene from '../components/CampScene'
import { useAuthStore } from '../store/authStore'
export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { loginAdmin, user, error, isLoading } = useAuthStore()
  const navigate = useNavigate()
  useEffect(() => { if (user?.isAdmin) navigate('/admin/dashboard', { replace: true }) }, [user, navigate])
  return <main className="auth-layout"><section className="auth-story"><Brand /><div><h1>O acampamento<br />se reúne aqui.</h1><p>Participantes, categorias e resultados em um só lugar.</p></div><CampScene /><span className="auth-caption">Organização do acampamento</span></section><section className="auth-panel">
    <h2>Acesso do organizador</h2><p className="muted">Entre com sua conta para gerenciar a votação.</p>
    <form className="auth-form" style={{ display: 'grid', gap: 14 }} onSubmit={e => { e.preventDefault(); void loginAdmin(email, password) }}>
      <label>E-mail<input className="input" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label>Senha<input className="input" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
      {error && <p role="alert">{error}</p>}
      <button className="btn btn-fire" disabled={isLoading}>{isLoading ? 'Entrando...' : 'Entrar'}</button>
    </form><Link className="auth-switch" to="/login">Sou participante</Link></section>
  </main>
}
