import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import type { LucideIcon } from 'lucide-react'
import { cx } from '../../lib/cx'

interface TriggerProps {
  onClick: (event: MouseEvent<HTMLElement>) => void
  'aria-expanded': boolean
  'aria-haspopup': 'menu'
}

const DropdownContext = createContext<{ close: () => void }>({ close: () => undefined })

export function Dropdown({
  trigger,
  children,
  align = 'end',
  width = 200,
  className,
  menuLabel = 'Actions menu',
}: {
  trigger: (props: TriggerProps) => ReactNode
  children: ReactNode
  align?: 'start' | 'end'
  width?: number
  className?: string
  menuLabel?: string
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function handlePointerDown(event: globalThis.MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handlePointerDown)
    const frame = window.requestAnimationFrame(() => {
      menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
    })
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      window.cancelAnimationFrame(frame)
    }
  }, [open])

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      setOpen(false)
      return
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])') ?? [],
    )
    if (items.length === 0) return
    event.preventDefault()
    const currentIndex = items.indexOf(document.activeElement as HTMLElement)
    const nextIndex =
      event.key === 'ArrowDown'
        ? (currentIndex + 1) % items.length
        : (currentIndex - 1 + items.length) % items.length
    items[nextIndex]?.focus()
  }

  return (
    <div ref={rootRef} className={cx('dropdown', className)}>
      {trigger({
        onClick: (event) => {
          event.stopPropagation()
          setOpen((value) => !value)
        },
        'aria-expanded': open,
        'aria-haspopup': 'menu',
      })}
      {open ? (
        <DropdownContext.Provider value={{ close: () => setOpen(false) }}>
          <div
            ref={menuRef}
            className={cx('dropdown__menu', `dropdown__menu--${align}`)}
            style={{ width }}
            role="menu"
            aria-label={menuLabel}
            onKeyDown={handleKeyDown}
          >
            {children}
          </div>
        </DropdownContext.Provider>
      ) : null}
    </div>
  )
}

export function DropdownItem({
  children,
  icon: Icon,
  onClick,
  danger = false,
  disabled = false,
  meta,
}: {
  children: ReactNode
  icon?: LucideIcon
  onClick?: () => void
  danger?: boolean
  disabled?: boolean
  meta?: string
}) {
  const { close } = useContext(DropdownContext)
  return (
    <button
      type="button"
      role="menuitem"
      className={cx('dropdown__item', danger && 'is-danger')}
      disabled={disabled}
      onClick={(event) => {
        event.stopPropagation()
        if (disabled) return
        close()
        onClick?.()
      }}
    >
      {Icon ? <Icon size={15} strokeWidth={2} aria-hidden="true" /> : null}
      <span className="dropdown__item-label">{children}</span>
      {meta ? <span className="dropdown__item-meta">{meta}</span> : null}
    </button>
  )
}

export function DropdownDivider() {
  return <div className="dropdown__divider" role="separator" />
}

export function DropdownLabel({ children }: { children: ReactNode }) {
  return <p className="dropdown__label">{children}</p>
}
