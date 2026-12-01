import type { ButtonHTMLAttributes } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cx } from '../../lib/cx'

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon
  label: string
  variant?: 'plain' | 'bordered'
  size?: 'sm' | 'md'
  count?: number
}

export function IconButton({
  icon: Icon,
  label,
  variant = 'plain',
  size = 'md',
  count,
  className,
  type = 'button',
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      className={cx('icon-btn', `icon-btn--${variant}`, `icon-btn--${size}`, className)}
      aria-label={label}
      title={label}
      {...rest}
    >
      <Icon size={size === 'sm' ? 16 : 19} strokeWidth={1.9} aria-hidden="true" />
      {typeof count === 'number' && count > 0 ? (
        <span className="icon-btn__count" aria-hidden="true">
          {count > 9 ? '9+' : count}
        </span>
      ) : null}
    </button>
  )
}
