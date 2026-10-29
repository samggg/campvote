import { RefreshCw } from 'lucide-react'
import { useState } from 'react'
import type { SetupState } from './useSetup'

interface Props {
  setup: Pick<SetupState, 'resetting' | 'resetAll'>
}

export default function ResetTab({ setup }: Props) {
  const [password, setPassword] = useState('')
  const {
    resetting,
    resetAll,
  } = setup

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }} className="fade-up">

      <div style={{
        padding: '12px 16px', borderRadius: 10,
        background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.25)',
        color: '#fca5a5', fontSize: '.85rem', lineHeight: 1.6,
      }}>
        Ações desta aba são irreversíveis. Use apenas antes do acampamento ou para corrigir erros graves.
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div>
          <h3 style={{ marginBottom: 4 }}>Reset completo</h3>
          <p style={{ color: 'var(--muted)', fontSize: '.82rem', marginBottom: 12 }}>
            Apaga votos, participantes, categorias e elegibilidades. O admin é mantido.
          </p>
          <label>Senha do administrador<input className="input" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} /></label>
          <button
            className="btn btn-danger"
            onClick={() => { void resetAll(password).then(() => { setPassword('') }) }}
            disabled={resetting || !password}
            style={{ display: 'flex', alignItems: 'center', gap: 8 }}
          >
            <RefreshCw size={17} />
            {resetting ? 'Resetando...' : 'Reset completo'}
          </button>
        </div>
      </div>
    </div>
  )
}
