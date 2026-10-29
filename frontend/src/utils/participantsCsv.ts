export interface ParsedParticipant { name: string; birthDate: string; cpf?: string; email?: string; city?: string; whatsapp?: string; church?: string; campus?: string;  valid: boolean; error?: string }

export function parseCSV(text: string): ParsedParticipant[] {
  const lines = text.trim().split('\n').filter(l => l.trim()).filter((line, index) => index !== 0 || !/^\uFEFF?\s*"?Nome"?[,;]/i.test(line))
  const participantKeys = new Set<string>()

  return lines.map(line => {
    // Suporta separador vírgula ou ponto-e-vírgula
    const sep = line.includes(';') ? ';' : ','
    const parts = line.split(sep).map(p => p.trim().replace(/^"|"$/g, ''))
    const name = parts[0] ?? ''
    const rawBirth = (parts[1] ?? '').trim()

    if (!name) return { name, birthDate: rawBirth, valid: false, error: 'Nome vazio' }
    if (!rawBirth) return { name, birthDate: rawBirth, valid: false, error: 'Data vazia' }

    // Aceita DD/MM/YYYY ou YYYY-MM-DD
    let normalizedDate = rawBirth
    const brFormat = rawBirth.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
    if (brFormat) normalizedDate = `${brFormat[3]}-${brFormat[2]}-${brFormat[1]}`
    const valid = /^\d{4}-\d{2}-\d{2}$/.test(normalizedDate)
    if (!valid) return { name, birthDate: rawBirth, valid: false, error: 'Data inválida (use DD/MM/AAAA)' }

    const key = name.trim().toLowerCase() + normalizedDate
    if (participantKeys.has(key)) return { name, birthDate: normalizedDate, valid: false, error: 'Participante duplicado' }

    participantKeys.add(key)
    return { name, birthDate: normalizedDate, valid: true, cpf: parts[2] || '', email: parts[3] || '', city: parts[4] || '', whatsapp: parts[5] || '', church: parts[6] || 'Paz Church Manaus', campus: parts[7] || '' }
  })
}
