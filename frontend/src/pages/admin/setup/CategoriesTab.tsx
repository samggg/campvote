import { Plus, Trash2 } from 'lucide-react'
import type { SetupState } from './useSetup'

interface Props {
  setup: Pick<SetupState, 'categories' | 'newCatName' | 'setNewCatName' | 'newCatDesc' | 'setNewCatDesc' | 'addingCat' | 'addCategory' | 'removeCategory'>
}

export default function CategoriesTab({ setup }: Props) {
  const {
    categories,
    newCatName,
    setNewCatName,
    newCatDesc,
    setNewCatDesc,
    addingCat,
    addCategory,
    removeCategory,
  } = setup

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Add form */}
      <div className="card fade-up">
        <h3 style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Plus size={17} color="var(--fire)" /> Nova categoria
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input
            className="input"
            aria-label="Nome da categoria"
            placeholder="Ex: Pessoa mais animada"
            value={newCatName}
            onChange={e => setNewCatName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addCategory()}
          />
          <input
            className="input"
            aria-label="Descrição da categoria"
            placeholder="Descrição (opcional)"
            value={newCatDesc}
            onChange={e => setNewCatDesc(e.target.value)}
            style={{ fontSize: '.95rem' }}
          />
          <button
            className="btn btn-fire"
            onClick={addCategory}
            disabled={addingCat || !newCatName.trim()}
          >
            {addingCat ? 'Adicionando...' : 'Adicionar categoria'}
          </button>
        </div>
      </div>

      {/* List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {categories.map((cat, i) => (
          <div key={cat.id} className="voting-row" style={{
            animationDelay: `${i * .05}s`,
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 500, marginBottom: 3 }}>{cat.name}</div>
              {cat.description && (
                <div style={{ color: 'var(--muted)', fontSize: '.8rem' }}>{cat.description}</div>
              )}
            </div>
            <span className={`badge ${cat.votingOpen ? 'badge-open' : 'badge-closed'}`}>
              {cat.votingOpen ? 'Aberta' : 'Fechada'}
            </span>
            <button aria-label={`Remover categoria ${cat.name}`} onClick={() => removeCategory(cat.id)} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'var(--muted)', padding: 6, borderRadius: 6, transition: 'color .15s',
            }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--red)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--muted)')}
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}

        {categories.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--muted)', paddingTop: 30, fontSize: '.9rem' }}>
            Nenhuma categoria cadastrada.
          </div>
        )}
      </div>
    </div>
  )
}
