import Brand from '../components/Brand'
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, LogOut, CheckCircle2, Lock } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { apiService } from '../services/ApiService'
import { voteService } from '../services/VoteService'
import type { Category } from '../types'

interface CategoryItem extends Category {
  hasVoted: boolean
}

export default function Categories() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const loadCategories = useCallback(async () => {
    if (!user) return null

    const allCats = await apiService.getCategories()
    const activeCats = allCats.filter(c => c.isActive)

    const items: CategoryItem[] = await Promise.all(
      activeCats.map(async cat => ({
        ...cat,
        hasVoted: await voteService.hasVoted(user.id, cat.id),
      }))
    )

    return items
  }, [user])

  const applyCategories = useCallback((items: CategoryItem[] | null) => {
    if (!items) return
    setCategories(items)
    setLoading(false)
  }, [])

  useEffect(() => {
    loadCategories().then(applyCategories).catch(e => { setError((e as Error).message); setLoading(false) })
  }, [loadCategories, applyCategories])

  const voted = categories.filter(c => c.hasVoted).length
  const total = categories.length
  const progress = total > 0 ? (voted / total) * 100 : 0
  const allDone = total > 0 && voted === total

  return <div className="participant-app">
    <nav className="nav"><Brand /><button className="text-button" onClick={async () => { try { await logout(); navigate('/login') } catch (e) { setError((e as Error).message) } }}><LogOut size={17} /> Sair</button></nav>
    <main className="page ballot-page">
      <header className="ballot-heading"><p className="eyebrow">Olá, {user?.name.split(' ')[0]}</p><h1>Sua vez de<br /><span>escolher.</span></h1><p className="muted">Selecione uma categoria aberta para votar.</p></header>
      {error && <div role="alert" className="feedback error">{error}<button className="text-button" onClick={() => { setError(''); loadCategories().then(applyCategories).catch(e => setError((e as Error).message)) }}>Tentar novamente</button></div>}
      {loading ? <p role="status">Carregando as categorias...</p> : <>
        <section className="participation-progress" aria-label="Seu progresso"><div><span>Seus votos</span><strong>{voted} <span className="muted">/ {total}</span></strong></div><div className="progress-bar" role="progressbar" aria-label="Categorias votadas" aria-valuemin={0} aria-valuemax={total || 1} aria-valuenow={voted}><div className="progress-fill" style={{ width: `${progress}%` }} /></div></section>
        {allDone && <div className="feedback"><CheckCircle2 size={20} /><div><strong>Participação completa</strong><p>Você votou em todas as categorias. Obrigado!</p></div></div>}
        {total === 0 && <section className="empty-state"><h2>A votação vem aí.</h2><p>As categorias aparecerão aqui quando forem disponibilizadas.</p><button className="btn btn-outline" onClick={() => loadCategories().then(applyCategories).catch(e => setError((e as Error).message))}>Atualizar categorias</button></section>}
        <div className="ballot-list">{categories.map((cat, i) => <button key={cat.id} className={`ballot-category ${cat.hasVoted ? 'completed' : ''}`} onClick={() => navigate(`/votar/${cat.id}`)} disabled={!cat.votingOpen || cat.hasVoted}>
          <span className="row-number">{String(i + 1).padStart(2, '0')}</span><span className="row-main"><strong>{cat.name}</strong>{cat.description && <span className="muted">{cat.description}</span>}<span className={cat.hasVoted ? 'status-open' : 'category-status'}>{cat.hasVoted ? 'Voto registrado' : cat.votingOpen ? 'Aberta para votar' : 'Votação fechada'}</span></span>{cat.hasVoted ? <CheckCircle2 size={22} /> : cat.votingOpen ? <ChevronRight size={22} /> : <Lock size={18} />}
        </button>)}</div>
        <p className="ballot-footer">Uma escolha por categoria. Cada voto conta.</p>
      </>}
    </main>
  </div>
}
