import ParticipantDetails from './ParticipantDetails'
import { emptyDetails } from '../../utils/participantDetails'
import { useRef, useState } from 'react'
import { QRCode } from 'react-qrcode-logo'
import { request } from '../../services/http/client'
import type { User } from '../../types'
export default function ParticipantCredentials({ user, onChanged }: { user: User; onChanged: () => Promise<void> }) {
  const [qr, setQr] = useState('')
  const preview = useRef<HTMLDivElement>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [name, setName] = useState(user.name)
  const [birthDate, setBirthDate] = useState(user.birthDate)
  const [details, setDetails] = useState({ cpf: user.cpf ?? emptyDetails.cpf, email: user.email ?? emptyDetails.email, city: user.city ?? emptyDetails.city, whatsapp: user.whatsapp ?? emptyDetails.whatsapp, church: user.church ?? emptyDetails.church, campus: user.campus ?? emptyDetails.campus })
  const run = async (fn: () => Promise<unknown>) => { setBusy(true); setError(''); try { await fn() } catch (e) { setError((e as Error).message) } finally { setBusy(false) } }
  const issue = (regenerate: boolean) => run(async () => {
    if (regenerate && !confirm('Revogar o cartão anterior e as sessões deste participante?')) return
    const result = await request<{ token: string }>(`/admin/users/${user.id}/qrcode${regenerate ? '/regenerate' : ''}`, { method: 'POST' })
    setQr(result.token)
  })
  const print = () => {
    const canvas = preview.current?.querySelector('canvas')
    if (!canvas) return
    const popup = window.open('', '_blank', 'width=640,height=800')
    if (!popup) { setError('Permita abrir a janela de impressão neste navegador.'); return }
    popup.opener = null
    popup.document.title = 'Cartão CampVote'
    const title = popup.document.createElement('h2')
    title.textContent = `CampVote — ${user.name}`
    const image = popup.document.createElement('img')
    image.alt = 'QR Code pessoal de votação'
    image.width = 240
    image.height = 240
    image.onload = () => { popup.focus(); popup.print() }
    image.src = canvas.toDataURL('image/png')
    popup.document.body.append(title, image)
    popup.onafterprint = () => popup.close()
  }
  return <section className="card" style={{ display: 'grid', gap: 12 }}>
    <p>Status: {user.status}</p>
    <label>Nome<input className="input" value={name} onChange={e => setName(e.target.value)} /></label>
    <label>Nascimento<input type="date" className="input" value={birthDate} onChange={e => setBirthDate(e.target.value)} /></label>
    <ParticipantDetails value={details} onChange={setDetails} disabled={busy} />
    <button className="btn btn-outline" disabled={busy} onClick={() => run(async () => { await request(`/admin/users/${user.id}`, { method: 'PATCH', body: JSON.stringify({ name, birthDate, ...details }) }); await onChanged() })}>Salvar participante</button>
    <label>Status<select className="input" disabled={busy} value={user.status || 'ACTIVE'} onChange={e => { const status = e.target.value; void run(async () => { await request(`/admin/users/${user.id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }); setQr(''); await onChanged() }) }}>
      <option value="ACTIVE">Ativo</option><option value="INACTIVE">Inativo</option><option value="BLOCKED">Bloqueado</option>
    </select></label>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <button className="btn btn-fire" disabled={busy} onClick={() => issue(false)}>Emitir QR</button>
      <button className="btn btn-outline" disabled={busy} onClick={() => issue(true)}>Regenerar QR</button>
      <button className="btn btn-ghost" disabled={busy} onClick={() => run(async () => { if (!confirm('Revogar o cartão e as sessões?')) return; await request(`/admin/users/${user.id}/qrcode/revoke`, { method: 'POST' }); setQr('') })}>Revogar QR</button>
    </div>
    {error && <p role="alert">{error}</p>}
    {qr && <div className="credential-preview">
      <div ref={preview}><h3>CampVote — {user.name}</h3><QRCode value={qr} size={240} /><p>Cartão pessoal de votação</p></div>
      <p>Imprima agora. A credencial não poderá ser recuperada depois de fechar esta tela.</p>
      <button className="btn btn-fire" onClick={print}>Imprimir / salvar PDF</button>
      <button className="btn btn-ghost" onClick={() => setQr('')}>Fechar cartão</button>
    </div>}
  </section>
}
