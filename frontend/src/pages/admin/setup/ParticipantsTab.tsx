import { Upload, Trash2, CheckCircle2, AlertCircle, Download } from 'lucide-react'
import type { SetupState } from './useSetup'
import { parseCSV } from '../../../utils/participantsCsv'
import { getInitials, formatBirthDate } from '../../../utils/participantDisplay'

interface Props {
  setup: Pick<SetupState, 'fileRef' | 'parsed' | 'setParsed' | 'importing' | 'importDone' | 'importError' | 'existingUsers' | 'handleFile' | 'handleImport' | 'downloadTemplate' | 'validCount' | 'invalidCount' | 'removeUser'>
}

export default function ParticipantsTab({ setup }: Props) {
  const {
    fileRef,
    parsed,
    setParsed,
    importing,
    importDone,
    importError,
    existingUsers,
    handleFile,
    handleImport,
    downloadTemplate,
    validCount,
    invalidCount,
    removeUser,
  } = setup

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Import card */}
      <div className="card fade-up">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
          <div>
            <h3 style={{ marginBottom: 4 }}>Importar via CSV</h3>
            <p style={{ color: 'var(--muted)', fontSize: '.82rem' }}>
              Formato: <code style={{ color: 'var(--fire)' }}>Nome,DataNascimento,CPF,Email,Cidade,Whatsapp,Igreja,Campus</code> — data em DD/MM/AAAA
            </p>
          </div>
          <button onClick={downloadTemplate} style={{
            background: 'none', border: '1px solid var(--border)', borderRadius: 8,
            color: 'var(--muted)', cursor: 'pointer', padding: '6px 10px',
            display: 'flex', alignItems: 'center', gap: 5, fontSize: '.78rem',
          }}>
            <Download size={13} /> Modelo
          </button>
        </div>

        {/* Drop zone */}
        <label style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          gap: 10, padding: '28px 20px', borderRadius: 12, cursor: 'pointer',
          border: '2px dashed var(--border)', background: 'var(--bg3)',
          transition: 'border-color .2s',
        }}
          onDragOver={e => { e.preventDefault(); e.currentTarget.style.borderColor = 'var(--fire)' }}
          onDragLeave={e => { e.currentTarget.style.borderColor = 'var(--border)' }}
          onDrop={e => {
            e.preventDefault()
            e.currentTarget.style.borderColor = 'var(--border)'
            const file = e.dataTransfer.files[0]
            if (file) {
              const reader = new FileReader()
              reader.onload = ev => setParsed(parseCSV(ev.target?.result as string))
              reader.readAsText(file, 'UTF-8')
            }
          }}
        >
          <Upload size={28} color="var(--muted)" />
          <span style={{ color: 'var(--muted)', fontSize: '.9rem' }}>
            Arraste o .csv ou <span style={{ color: 'var(--fire)', textDecoration: 'underline' }}>clique para selecionar</span>
          </span>
          <input ref={fileRef} type="file" accept=".csv,.txt" onChange={handleFile} style={{ display: 'none' }} />
        </label>

        {/* Preview */}
        {parsed.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
              <span className="badge badge-open">{validCount} válidos</span>
              {invalidCount > 0 && <span className="badge badge-closed">{invalidCount} com erro</span>}
            </div>

            <div style={{ maxHeight: 220, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {parsed.map((p, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '8px 12px', borderRadius: 8,
                  background: p.valid ? 'rgba(34,197,94,.06)' : 'rgba(239,68,68,.08)',
                  border: `1px solid ${p.valid ? 'rgba(34,197,94,.2)' : 'rgba(239,68,68,.25)'}`,
                }}>
                  {p.valid
                    ? <CheckCircle2 size={15} color="var(--green)" />
                    : <AlertCircle size={15} color="var(--red)" />}
                  <span style={{ flex: 1, fontSize: '.85rem' }}>{p.name}</span>
                  <code style={{ fontSize: '.8rem', color: p.valid ? 'var(--fire)' : 'var(--red)', letterSpacing: '.05em' }}>{p.birthDate}</code>
                  {!p.valid && <span style={{ fontSize: '.75rem', color: 'var(--red)' }}>{p.error}</span>}
                </div>
              ))}
            </div>

            {importError && (
              <div style={{
                marginTop: 12, padding: '10px 14px', borderRadius: 10,
                background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.3)',
                color: '#fca5a5', fontSize: '.85rem',
              }}>
                {importError}
              </div>
            )}

            {importDone && (
              <div className="pop-in" style={{
                marginTop: 12, padding: '10px 14px', borderRadius: 10,
                background: 'rgba(34,197,94,.1)', border: '1px solid rgba(34,197,94,.3)',
                color: 'var(--green)', fontSize: '.85rem', display: 'flex', alignItems: 'center', gap: 8,
              }}>
                <CheckCircle2 size={16} /> Importados com sucesso!
              </div>
            )}

            {validCount > 0 && !importDone && (
              <button className="btn btn-fire" onClick={handleImport} disabled={importing} style={{ marginTop: 12 }}>
                {importing ? 'Importando...' : `Importar ${validCount} participante${validCount > 1 ? 's' : ''}`}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Existing list */}
      {existingUsers.length > 0 && (
        <div className="fade-up" style={{ animationDelay: '.08s' }}>
          <h3 style={{ marginBottom: 12 }}>Cadastrados ({existingUsers.length})</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 380, overflowY: 'auto' }}>
            {existingUsers.map((u, i) => (
              <div key={u.id} className="card" style={{
                padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10,
                animationDelay: `${i * .02}s`,
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: 'var(--bg3)', fontFamily: 'var(--font-display)',
                  fontWeight: 700, fontSize: '.8rem', color: 'var(--fire)',
                }}>
                  {getInitials(u.name)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '.9rem', fontWeight: 500 }}>{u.name}</div>
                  <code style={{ fontSize: '.78rem', color: 'var(--muted)' }}>
            {formatBirthDate(u.birthDate)}
          </code>
                </div>
                <button aria-label={`Remover ${u.name}`} onClick={() => removeUser(u.id)} style={{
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
          </div>
        </div>
      )}
    </div>
  )
}
