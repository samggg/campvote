import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { apiService } from '../../services/ApiService'
import type { DashboardData } from '../../types/api'
import type { Category } from '../../types'
import PageHeading from '../../components/PageHeading'
export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [error, setError] = useState('')
  const [toggling, setToggling] = useState<string | null>(null)
  const load = useCallback(async () => { try { setError(''); setData(await apiService.getDashboardStats()) } catch (e) { setError((e as Error).message) } }, [])
  useEffect(() => { void load() }, [load])
  const toggle = async (cat: Category) => {
    setToggling(cat.id); setError('')
    try { await apiService.toggleVoting(cat.id); setData(await apiService.getDashboardStats()) }
    catch (e) { setError((e as Error).message) }
    finally { setToggling(null) }
  }
  return <div className="admin-page">
    <PageHeading title="O evento, em tempo real." description="Organize as categorias e acompanhe a participação em um só lugar." />
    <div className="page-full">
      {error && <div role="alert" className="feedback error">{error}<button className="text-button" onClick={load}>Atualizar</button></div>}
      {!data ? <p role="status" className="empty-state">{error ? 'Os dados não puderam ser carregados.' : 'Carregando o evento...'}</p> : <>
        <section className="stat-strip" aria-label="Resumo do evento">{[
          ['Participantes ativos', data.stats.users], ['Votos registrados', data.stats.totalVotes], ['Votos pendentes', data.stats.pending],
        ].map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</section>
        <div className="dashboard-columns"><section className="voting-control">
          <div className="section-heading"><div><p className="eyebrow">Gerenciar</p><h2>Votações</h2></div><span className="count">{data.categories.length} categorias</span></div>
          <p className="muted section-description">Abra uma categoria para receber votos. Feche quando a votação terminar.</p>
          {data.categories.length === 0 ? <div className="empty-state"><h3>Sua primeira votação começa aqui.</h3><p>Adicione uma categoria e escolha os participantes elegíveis.</p><Link className="btn btn-outline" to="/admin/setup">Configurar categorias</Link></div> : <div className="voting-list">{data.categories.map((cat, i) => <div className="voting-row" key={cat.id}><span className="row-number">{String(i + 1).padStart(2, '0')}</span><div className="row-main"><h3>{cat.name}</h3><span className={cat.votingOpen ? 'status-open' : 'muted'}>{cat.votingOpen ? 'Recebendo votos' : 'Votação fechada'}</span></div><button className="btn btn-outline compact" aria-label={`${cat.votingOpen ? 'Fechar' : 'Abrir'} votação: ${cat.name}`} disabled={toggling === cat.id} onClick={() => toggle(cat)}>{toggling === cat.id ? 'Aguarde...' : cat.votingOpen ? 'Fechar' : 'Abrir'}</button></div>)}</div>}
        </section><aside className="event-guide"><p className="eyebrow">Organize seu evento</p><h2>Pronto para votar?</h2><p className="muted">Cadastre os participantes e entregue um QR Code individual a cada pessoa.</p><Link to="/admin/participantes">Gerenciar participantes <ArrowUpRight size={18} /></Link><Link to="/admin/resultados">Acompanhar resultados <ArrowUpRight size={18} /></Link><div className="guide-note"><span>01 / 02 / 03</span><p>Identificar. Escolher. Confirmar.</p><small>Um voto por participante em cada categoria.</small></div></aside></div>
      </>}
    </div>
  </div>
}
