import type { ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, Lock } from 'lucide-react'
import { cx } from '../../lib/cx'

const TONE_ICONS = {
  info: Info,
  warning: AlertTriangle,
  success: CheckCircle2,
  privacy: Lock,
} as const

export function Callout({
  tone = 'info',
  title,
  children,
  className,
}: {
  tone?: keyof typeof TONE_ICONS
  title?: string
  children: ReactNode
  className?: string
}) {
  const Icon = TONE_ICONS[tone]
  return (
    <div className={cx('callout', `callout--${tone}`, className)}>
      <Icon size={17} strokeWidth={2} className="callout__icon" aria-hidden="true" />
      <div className="callout__content">
        {title ? <p className="callout__title">{title}</p> : null}
        <div className="callout__text">{children}</div>
      </div>
    </div>
  )
}
