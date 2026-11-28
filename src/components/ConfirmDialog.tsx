import { AlertTriangle } from 'lucide-react'
import type { ReactNode } from 'react'
import { Modal } from './Modal'
import { Button } from './ui'

export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel = 'Supprimer',
  pending,
  onConfirm,
  onClose,
}: {
  open: boolean
  title: string
  children: ReactNode
  confirmLabel?: string
  pending?: boolean
  onConfirm: () => void
  onClose: () => void
}) {
  return (
    <Modal open={open} title={title} onClose={onClose}>
      <div className="flex gap-4">
        <span className="h-fit rounded-full bg-red-50 p-2.5 text-red-600 dark:bg-red-500/10 dark:text-red-400">
          <AlertTriangle className="size-5" aria-hidden />
        </span>
        <div className="text-sm text-slate-600 dark:text-slate-300">{children}</div>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose} disabled={pending}>
          Annuler
        </Button>
        <Button className="bg-red-600 hover:bg-red-700 focus-visible:outline-red-600" onClick={onConfirm} disabled={pending}>
          {pending ? 'Suppression…' : confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
