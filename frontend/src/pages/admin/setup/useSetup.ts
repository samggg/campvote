import { useCallback, useEffect, useRef, useState } from 'react'
import { apiService } from '../../../services/ApiService'
import type { Category, User } from '../../../types'
import { downloadBlob } from '../../../utils/download'
import { parseCSV } from '../../../utils/participantsCsv'
import type { ParsedParticipant } from '../../../utils/participantsCsv'

type Tab = 'participants' | 'categories' | 'security' | 'danger'

export function useSetup() {
  const fileRef = useRef<HTMLInputElement>(null)

  const [tab, setTab] = useState<Tab>('participants')

  // Participants state
  const [parsed, setParsed] = useState<ParsedParticipant[]>([])
  const [importing, setImporting] = useState(false)
  const [importDone, setImportDone] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)
  const [existingUsers, setExistingUsers] = useState<User[]>([])

  // Categories state
  const [categories, setCategories] = useState<Category[]>([])
  const [newCatName, setNewCatName] = useState('')
  const [newCatDesc, setNewCatDesc] = useState('')
  const [addingCat, setAddingCat] = useState(false)

  // Danger state
  const [resetting, setResetting] = useState(false)

  const loadData = useCallback(async () => {
    const [users, cats] = await Promise.all([
      apiService.getUsers(),
      apiService.getCategories(),
    ])
    setExistingUsers(users.sort((a, b) => a.name.localeCompare(b.name)))
    setCategories(cats)
  }, [])

  useEffect(() => { loadData() }, [loadData])

  // ── CSV Parsing ─────────────────────────────────────────────────────────────
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      const text = ev.target?.result as string
      setParsed(parseCSV(text))
      setImportDone(false)
      setImportError(null)
    }
    reader.readAsText(file, 'UTF-8')
  }

  const handleImport = async () => {
    const valid = parsed.filter(p => p.valid)
    if (valid.length === 0) return
    setImporting(true)
    setImportError(null)

    try {
      // Verifica conflitos com banco
      const existingKeys = new Set(existingUsers.map(u => u.name.trim().toLowerCase() + u.birthDate))
      const conflicts = valid.filter(p => existingKeys.has(p.name.trim().toLowerCase() + p.birthDate))
      if (conflicts.length > 0) {
        setImportError(`Participantes já cadastrados: ${conflicts.map(c => c.name).join(', ')}.`)
        setImporting(false)
        return
      }

      await apiService.importParticipants(valid.map(p => ({ name: p.name, birthDate: p.birthDate, cpf: p.cpf, email: p.email, city: p.city, whatsapp: p.whatsapp, church: p.church, campus: p.campus })))

      setImportDone(true)
      setParsed([])
      if (fileRef.current) fileRef.current.value = ''
      await loadData()
    } catch (e) {
      setImportError((e as Error).message)
    } finally {
      setImporting(false)
    }
  }

  const removeUser = async (id: string) => {
    await apiService.deleteParticipant(id)
    await loadData()
  }

  // ── Categories ──────────────────────────────────────────────────────────────
  const addCategory = async () => {
    if (!newCatName.trim()) return
    setAddingCat(true)
    try {
      await apiService.addCategory(newCatName.trim(), newCatDesc.trim())
      setNewCatName('')
      setNewCatDesc('')
      await loadData()
    } finally {
      setAddingCat(false)
    }
  }

  const removeCategory = async (id: string) => {
    if (!confirm('Remover categoria? Votos associados serão excluídos.')) return
    await apiService.deleteCategory(id)
    await loadData()
  }

  // ── Danger zone ─────────────────────────────────────────────────────────────
  const resetAll = async (password: string) => {
    if (!confirm('ATENÇÃO: isso apaga TODOS os votos, participantes e categorias. Tem certeza?')) return
    if (!confirm('Última chance — confirmar reset completo?')) return
    setResetting(true)
    try { await apiService.resetAllData(password) }
    catch (e) { alert((e as Error).message); return }
    finally { setResetting(false) }
    await loadData()
    setParsed([])
  }

  const downloadTemplate = () => {
    const content = 'Nome,DataNascimento,CPF,Email,Cidade,Whatsapp,Igreja,Campus\nAna Silva,15/03/2000,,,Manaus,,Paz Church Manaus,Sede Aleixo'
    const blob = new Blob([content], { type: 'text/csv' })
    downloadBlob(blob, 'participantes-modelo.csv')
  }

  const validCount  = parsed.filter(p => p.valid).length
  const invalidCount = parsed.filter(p => !p.valid).length

  return {
    tab,
    setTab,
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
    categories,
    newCatName,
    setNewCatName,
    newCatDesc,
    setNewCatDesc,
    addingCat,
    addCategory,
    removeCategory,
    resetting,
    resetAll,
  }
}

export type SetupState = ReturnType<typeof useSetup>
