import {
  useEffect,
  useId,
  useRef,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cx } from '../../lib/cx'

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  icon,
  dismissible = true,
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  children?: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  icon?: ReactNode
  dismissible?: boolean
}) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    if (!open) return
    const previousFocus = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const frame = window.requestAnimationFrame(() => {
      const focusTarget =
        dialogRef.current?.querySelector<HTMLElement>('[data-autofocus="true"]') ??
        dialogRef.current?.querySelector<HTMLElement>('textarea, input, select, button')
      focusTarget?.focus()
    })

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && dismissible) {
        event.preventDefault()
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      window.cancelAnimationFrame(frame)
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      previousFocus?.focus()
    }
  }, [open, onClose, dismissible])

  if (!open) return null

  return createPortal(
    <div className="ticketing-app">
      <div
        className="modal-backdrop"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && dismissible) onClose()
        }}
      >
        <div
          ref={dialogRef}
          className={cx('modal', `modal--${size}`)}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={description ? descriptionId : undefined}
        >
          <header className="modal__header">
            <div className="modal__heading">
              {icon ? <span className="modal__icon">{icon}</span> : null}
              <div>
                <h2 className="modal__title" id={titleId}>
                  {title}
                </h2>
                {description ? (
                  <p className="modal__description" id={descriptionId}>
                    {description}
                  </p>
                ) : null}
              </div>
            </div>
            {dismissible ? (
              <button
                type="button"
                className="modal__close"
                aria-label="Close dialog"
                onClick={onClose}
              >
                <X size={18} />
              </button>
            ) : null}
          </header>
          {children ? <div className="modal__body">{children}</div> : null}
          {footer ? <footer className="modal__footer">{footer}</footer> : null}
        </div>
      </div>
    </div>,
    document.body,
  )
}
