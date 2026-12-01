import { cx } from '../../lib/cx'

export interface TabItem {
  id: string
  label: string
  count?: number
}

export function Tabs({
  items,
  activeId,
  onChange,
  variant = 'underline',
  ariaLabel = 'Tabs',
  className,
}: {
  items: TabItem[]
  activeId: string
  onChange: (id: string) => void
  variant?: 'underline' | 'pill'
  ariaLabel?: string
  className?: string
}) {
  return (
    <div
      className={cx('tabs', `tabs--${variant}`, className)}
      role="tablist"
      aria-label={ariaLabel}
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={item.id === activeId}
          className={cx('tabs__tab', item.id === activeId && 'is-active')}
          onClick={() => onChange(item.id)}
        >
          {item.label}
          {typeof item.count === 'number' ? (
            <span className="tabs__count">{item.count}</span>
          ) : null}
        </button>
      ))}
    </div>
  )
}
