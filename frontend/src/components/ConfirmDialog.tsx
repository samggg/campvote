import { useEffect, useRef } from 'react'
export default function ConfirmDialog({ onClose, busy, children }: { onClose: () => void; busy: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    const previous = document.activeElement as HTMLElement | null
    dialog.showModal()
    return () => { dialog.close(); previous?.focus() }
  }, [])
  return <dialog ref={ref} className="confirm-dialog" aria-labelledby="confirm-title" aria-busy={busy} onCancel={e => { e.preventDefault(); if (!busy) onClose() }} onClick={e => { if (e.target === e.currentTarget && !busy) onClose() }}>{children}</dialog>
}
