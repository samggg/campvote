import PageHeading from '../../components/PageHeading'
import { useSetup } from './setup/useSetup'
import ParticipantsTab from './setup/ParticipantsTab'
import CategoriesTab from './setup/CategoriesTab'
import SecurityTab from './setup/SecurityTab'
import ResetTab from './setup/ResetTab'

export default function Setup() {
  const setup = useSetup()
  const { tab, setTab, existingUsers, categories } = setup

  return (
    <div className="admin-page">

      {/* Nav */}
<PageHeading title="Configurações" description="Prepare os participantes, as categorias e o acesso do organizador." />

      {/* Tabs */}
      <div className="setup-tabs" aria-label="Seções de configuração">
        {([
          { key: 'participants', label: `Participantes (${existingUsers.length})` },
          { key: 'categories',   label: `Categorias (${categories.length})` },
          { key: 'security',          label: 'Segurança' },
          { key: 'danger',       label: 'Resetar' },
        ] as const).map(t => (
          <button aria-pressed={tab === t.key} key={t.key} onClick={() => setTab(t.key)} style={{
            flex: 1, padding: '14px 8px', background: 'none',
            border: 'none', borderBottom: `2px solid ${tab === t.key ? 'var(--fire)' : 'transparent'}`,
            color: tab === t.key ? 'var(--fire)' : 'var(--muted)',
            fontFamily: 'var(--font-body)', fontSize: '.85rem', fontWeight: 500,
            cursor: 'pointer', transition: 'color .15s',
          }}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="page-full" style={{ paddingTop: 24 }}>

        {/* ── TAB: PARTICIPANTS ─────────────────────────────────────── */}
        {tab === 'participants' && <ParticipantsTab setup={setup} />}

        {/* ── TAB: CATEGORIES ──────────────────────────────────────── */}
        {tab === 'categories' && <CategoriesTab setup={setup} />}

        {/* ── TAB: SECURITY ────────────────────────────────────────────── */}
        {tab === 'security' && <SecurityTab />}

        {/* ── TAB: DANGER ZONE ─────────────────────────────────────── */}
        {tab === 'danger' && <ResetTab setup={setup} />}
      </div>
    </div>
  )
}
