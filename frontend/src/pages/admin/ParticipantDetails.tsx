import { campuses } from '../../utils/participantDetails'
import type { ParticipantDetailsValue } from '../../utils/participantDetails'
export default function ParticipantDetails({ value, onChange, disabled = false }: { value: ParticipantDetailsValue; onChange: (value: ParticipantDetailsValue) => void; disabled?: boolean }) {
  const change = (field: keyof ParticipantDetailsValue, text: string) => onChange({ ...value, [field]: text })
  return <fieldset disabled={disabled} style={{ border: 0, padding: 0, margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
    <label>CPF<input className="input" inputMode="numeric" placeholder="000.000.000-00" maxLength={14} value={value.cpf} onChange={e => change('cpf', e.target.value)} /></label>
    <label>E-mail<input className="input" type="email" maxLength={254} value={value.email} onChange={e => change('email', e.target.value)} /></label>
    <label>Cidade<input className="input" maxLength={150} value={value.city} onChange={e => change('city', e.target.value)} /></label>
    <label>Número do WhatsApp<input className="input" type="tel" placeholder="(92) 99999-9999" maxLength={22} value={value.whatsapp} onChange={e => change('whatsapp', e.target.value)} /></label>
    <label>Qual igreja<select className="input" value={value.church} onChange={e => change('church', e.target.value)}><option>Paz Church Manaus</option></select></label>
    <label>Qual campus<select className="input" value={value.campus} onChange={e => change('campus', e.target.value)}><option value="">Selecione o campus</option>{campuses.map(c => <option key={c} value={c}>{c}</option>)}</select></label>
  </fieldset>
}
