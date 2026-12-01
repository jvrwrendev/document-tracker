import type { ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import { Button } from './Button'
import { Modal } from './Modal'

type ConfirmTone = 'default' | 'danger' | 'success' | 'warning'

const TONE_ICONS = {
  default: Info,
  danger: AlertTriangle,
  success: CheckCircle2,
  warning: AlertTriangle,
} as const

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  children,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'default',
  confirmDisabled = false,
  loading = false,
  size = 'sm',
  icon,
}: {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description?: string
  children?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  tone?: ConfirmTone
  confirmDisabled?: boolean
  loading?: boolean
  size?: 'sm' | 'md'
  icon?: ReactNode
}) {
  const Icon = TONE_ICONS[tone]
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size={size}
      icon={
        icon ?? (
          <span className={`confirm-icon confirm-icon--${tone}`} aria-hidden="true">
            <Icon size={20} strokeWidth={2} />
          </span>
        )
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={tone === 'danger' ? 'danger' : 'primary'}
            onClick={onConfirm}
            disabled={confirmDisabled}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {children}
    </Modal>
  )
}
