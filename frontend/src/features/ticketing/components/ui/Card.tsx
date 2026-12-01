import type { ReactNode } from 'react'
import { cx } from '../../lib/cx'

export function Card({
  children,
  className,
  flush = false,
}: {
  children: ReactNode
  className?: string
  flush?: boolean
}) {
  return <section className={cx('card', flush && 'card--flush', className)}>{children}</section>
}

export function CardHeader({
  title,
  subtitle,
  actions,
  icon,
  count,
  className,
}: {
  title: string
  subtitle?: string
  actions?: ReactNode
  icon?: ReactNode
  count?: number
  className?: string
}) {
  return (
    <header className={cx('card-header', className)}>
      <div className="card-header__main">
        {icon ? <span className="card-header__icon">{icon}</span> : null}
        <div className="card-header__text">
          <div className="card-header__title-row">
            <h2 className="card-header__title">{title}</h2>
            {typeof count === 'number' ? (
              <span className="card-header__count">{count}</span>
            ) : null}
          </div>
          {subtitle ? <p className="card-header__subtitle">{subtitle}</p> : null}
        </div>
      </div>
      {actions ? <div className="card-header__actions">{actions}</div> : null}
    </header>
  )
}

export function CardBody({
  children,
  className,
  padded = true,
}: {
  children: ReactNode
  className?: string
  padded?: boolean
}) {
  return <div className={cx('card-body', !padded && 'card-body--flush', className)}>{children}</div>
}
