import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, ChartNoAxesColumn, Download, Settings, LogOut } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import Brand from './Brand'
const links = [
  { to: '/admin/dashboard', label: 'Visão geral', icon: LayoutDashboard },
  { to: '/admin/participantes', label: 'Participantes', icon: Users },
  { to: '/admin/resultados', label: 'Resultados', icon: ChartNoAxesColumn },
  { to: '/admin/exportar', label: 'Exportar', icon: Download },
  { to: '/admin/setup', label: 'Configurações', icon: Settings },
]
export default function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  return <div className="admin-shell">
    <a className="skip-link" href="#admin-content">Pular para o conteúdo</a>
    <aside className="admin-sidebar">
      <NavLink className="brand-link" to="/admin/dashboard"><Brand /></NavLink>
      <p className="eyebrow sidebar-caption">Organização do evento</p>
      <nav className="admin-links" aria-label="Navegação administrativa">{links.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to}><Icon size={18} /><span>{label}</span></NavLink>)}</nav>
      <div className="sidebar-account"><span className="account-initial">{user?.name.charAt(0)}</span><div><strong>{user?.name}</strong><small>Organizador</small></div><button className="icon-button" aria-label="Sair da conta" onClick={async () => { try { await logout(); navigate('/admin/login') } catch (e) { setError((e as Error).message) } }}><LogOut size={18} /></button></div>
    </aside>
    <main id="admin-content" className="admin-content">{error && <p role="alert" className="feedback error">{error}</p>}{children}</main>
  </div>
}
