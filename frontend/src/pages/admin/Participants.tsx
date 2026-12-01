import PageHeading from '../../components/PageHeading'
import ParticipantDetails from './ParticipantDetails'
import { emptyDetails } from '../../utils/participantDetails'
import { Fragment, useEffect, useState } from 'react'
import { Plus, Trash2, UserCheck } from 'lucide-react'
import { getInitials, formatBirthDate } from '../../utils/participantDisplay'
import { apiService } from '../../services/ApiService'
import ParticipantCredentials from './ParticipantCredentials'
import type { User, Category } from '../../types'

export default function Participants() {
  const [users, setUsers] = useState<User[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [eligibilityMap, setEligibilityMap] = useState<Record<string, Set<string>>>({})
  const [expandedUser, setExpandedUser] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [name, setName] = useState('')
  const [birthDate, setBirthDate] = useState('')
  const [details, setDetails] = useState({ ...emptyDetails })
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => { loadUsers() }, [])

  const loadUsers = async () => {
    const [all, cats, eligibilities] = await Promise.all([
      apiService.getUsers(),
      apiService.getCategories(),
      apiService.getEligibility(),
    ])

    const map: Record<string, Set<string>> = {}
    eligibilities.forEach(e => {
      if (!map[e.userId]) map[e.userId] = new Set()
      map[e.userId].add(e.categoryId)
    })

    setUsers(all.sort((a, b) => a.name.localeCompare(b.name)))
    setCategories(cats)
    setEligibilityMap(map)
  }

  const addUser = async () => {
    if (!name.trim() || !birthDate.trim()) return
    setError(null); setAdding(true)
    try {
      await apiService.addParticipant(name.trim(), birthDate, details)
      setName(''); setBirthDate(''); setDetails({ ...emptyDetails })
      await loadUsers()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setAdding(false)
    }
  }

  const removeUser = async (id: string) => {
    if (!confirm('Remover participante? Votos associados serão mantidos.')) return
    await apiService.deleteParticipant(id)
    await loadUsers()
  }

  const toggleCategory = async (userId: string, categoryId: string) => {
    const has = eligibilityMap[userId]?.has(categoryId)
    await apiService.setEligibility(userId, categoryId, !has)
    await loadUsers()
  }

  return (
    <div className="admin-page">
<PageHeading title="Participantes" description="Cadastre pessoas, organize os campus e emita os cartões de votação." />

      <div className="page-full">

        {/* Add form */}
        <div className="card fade-up" style={{ marginBottom: 24 }}>
          <h3 style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Plus size={18} color="var(--fire)" /> Adicionar participante
          </h3>
          <div className="participant-form-grid">
            <input
              aria-label="Nome completo"
              className="input"
              placeholder="Nome completo"
              value={name}
              onChange={e => { setName(e.target.value); setError(null) }}
            />
            <input
              className="input"
              type="date"
              aria-label="Data de nascimento"
              value={birthDate}
              onChange={e => { setBirthDate(e.target.value); setError(null) }}
              style={{ colorScheme: 'dark' }}
            />
            <ParticipantDetails value={details} onChange={setDetails} disabled={adding} />
            {error && (
              <div role="alert" style={{ color: '#fca5a5', fontSize: '.85rem', textAlign: 'center' }}>{error}</div>
            )}
            <button
              className="btn btn-fire"
              onClick={addUser}
              disabled={adding || !name.trim() || !birthDate.trim()}
            >
              {adding ? 'Adicionando...' : 'Adicionar'}
            </button>
          </div>
        </div>

        <div className="list-toolbar"><h2>Lista de participantes <span className="count">{users.length}</span></h2><label className="search-field"><span className="sr-only">Buscar participante</span><input className="input" type="search" placeholder="Buscar nome ou campus" value={search} onChange={e => setSearch(e.target.value)} /></label></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {users.filter(u => [u.name, u.campus || ''].some(v => v.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR')))).map((u, i) => (
            <Fragment key={u.id}>
              <div className="participant-row" style={{
                animationDelay: `${i * .04}s`,
                display: 'flex', alignItems: 'center', gap: 12
              }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 12, flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'var(--bg3)',
                  fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '.85rem', color: 'var(--fire)'
                }}>
                  {getInitials(u.name)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500 }}>{u.name}</div>
                  <div style={{ color: 'var(--muted)', fontSize: '.8rem' }}>{formatBirthDate(u.birthDate)}{u.campus ? ` · ${u.campus}` : ''}</div>
                </div>
                <button onClick={() => setExpandedUser(expandedUser === u.id ? null : u.id)} style={{
                  background: 'none', border: '1px solid var(--border)', cursor: 'pointer', color: 'var(--muted)',
                  padding: '6px 8px', borderRadius: 8, marginRight: 8, transition: 'color .15s', fontSize: '.8rem'
                }}>
                  {expandedUser === u.id ? 'Fechar' : 'Gerenciar / QR'}
                </button>
                <button aria-label={`Remover ${u.name}`} onClick={() => removeUser(u.id)} style={{
                  background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)',
                  padding: 8, borderRadius: 8, transition: 'color .15s'
                }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--muted)')}
                >
                  <Trash2 size={17} />
                </button>
              </div>
              {expandedUser === u.id && <ParticipantCredentials user={u} onChanged={loadUsers} />}
              {expandedUser === u.id && (
                <div style={{
                  padding: '10px 14px', background: 'var(--bg3)', borderRadius: 10,
                  border: '1px solid var(--border)', marginBottom: 10,
                }}>
                  <div style={{ marginBottom: 8, fontSize: '.83rem', color: 'var(--muted)' }}>
                    Marque categorias em que este participante pode ser votado:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {categories.length
                      ? categories.map(cat => {
                          const checked = eligibilityMap[u.id]?.has(cat.id)
                          return (
                            <label key={cat.id} style={{
                              display: 'flex', alignItems: 'center', gap: 4,
                              background: checked ? 'rgba(34,197,94,.1)' : 'var(--bg2)',
                              border: `1px solid ${checked ? 'rgba(34,197,94,.3)' : 'var(--border)'}`,
                              borderRadius: 6, padding: '4px 8px', cursor: 'pointer', fontSize: '.8rem'
                            }}>
                              <input
                                type="checkbox"
                                checked={!!checked}
                                onChange={() => toggleCategory(u.id, cat.id)}
                              />
                              <span>{cat.name}</span>
                            </label>
                          )
                        })
                      : <div style={{ color: 'var(--muted)', fontSize: '.8rem' }}>Nenhuma categoria cadastrada.</div>
                    }
                  </div>
                </div>
              )}
            </Fragment>
          ))}

          {users.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--muted)', paddingTop: 40 }}>
              <UserCheck size={32} style={{ margin: '0 auto 12px', display: 'block', opacity: .4 }} />
              Nenhum participante cadastrado ainda.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
