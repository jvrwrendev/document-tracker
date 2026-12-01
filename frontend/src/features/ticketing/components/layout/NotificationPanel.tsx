import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Bell,
  BellOff,
  CheckCheck,
  CheckCircle2,
  Inbox,
  Package,
  Video,
  Wrench,
} from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { useRequestDrawer } from '../../context/RequestDrawerContext'
import { useToast } from '../../context/ToastContext'
import type { NotificationCategory } from '../../data/types'
import { formatRelative } from '../../data/format'
import { cx } from '../../lib/cx'
import { EmptyState } from '../ui/EmptyState'
import { Tabs } from '../ui/Tabs'

const CATEGORY_ICONS = {
  'Service Requests': Inbox,
  Approvals: CheckCircle2,
  CCTV: Video,
  Equipment: Package,
  Repairs: Wrench,
} as const

const CATEGORY_CLASS: Record<NotificationCategory, string> = {
  'Service Requests': 'requests',
  Approvals: 'approvals',
  CCTV: 'cctv',
  Equipment: 'equipment',
  Repairs: 'repairs',
}

export function NotificationPanel() {
  const { state, unreadCount, markNotificationRead, markAllNotificationsRead } = useAppData()
  const { openRequest } = useRequestDrawer()
  const { pushToast } = useToast()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<'all' | 'unread'>('all')
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function handlePointerDown(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const visibleNotifications =
    tab === 'unread'
      ? state.notifications.filter((notification) => !notification.read)
      : state.notifications

  function handleNotificationClick(notificationId: string, requestId?: string, route?: string) {
    markNotificationRead(notificationId)
    setOpen(false)
    if (requestId) {
      openRequest(requestId)
    } else if (route) {
      navigate(route)
    }
  }

  function handleMarkAll() {
    markAllNotificationsRead()
    pushToast({
      title: 'All notifications marked as read',
      description: 'Your notification center is up to date.',
      variant: 'success',
    })
  }

  return (
    <div className="notification-root" ref={rootRef}>
      <button
        type="button"
        className={cx('icon-btn', 'icon-btn--plain', 'notification-bell', open && 'is-active')}
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        title="Notifications"
        onClick={() => setOpen((value) => !value)}
      >
        <Bell size={19} strokeWidth={1.9} aria-hidden="true" />
        {unreadCount > 0 ? (
          <span className="notification-bell__badge" aria-hidden="true">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="notification-panel" role="dialog" aria-label="Administrative notifications">
          <header className="notification-panel__header">
            <div>
              <h2 className="notification-panel__title">Notifications</h2>
              <p className="notification-panel__subtitle">
                {unreadCount > 0 ? `${unreadCount} unread` : 'You are all caught up'}
              </p>
            </div>
            {unreadCount > 0 ? (
              <button
                type="button"
                className="notification-panel__mark-all"
                onClick={handleMarkAll}
              >
                <CheckCheck size={15} />
                Mark all as read
              </button>
            ) : null}
          </header>

          <div className="notification-panel__tabs">
            <Tabs
              items={[
                { id: 'all', label: 'All', count: state.notifications.length },
                { id: 'unread', label: 'Unread', count: unreadCount },
              ]}
              activeId={tab}
              onChange={(id) => setTab(id as 'all' | 'unread')}
              variant="pill"
              ariaLabel="Notification filters"
            />
          </div>

          <div className="notification-panel__list">
            {visibleNotifications.length === 0 ? (
              <EmptyState
                icon={BellOff}
                title="No unread notifications"
                description="New requests, approvals and equipment reminders will appear here."
                compact
              />
            ) : (
              visibleNotifications.map((notification) => {
                const Icon = CATEGORY_ICONS[notification.category]
                return (
                  <button
                    type="button"
                    key={notification.id}
                    className={cx(
                      'notification-item',
                      !notification.read && 'is-unread',
                    )}
                    onClick={() =>
                      handleNotificationClick(
                        notification.id,
                        notification.requestId,
                        notification.route,
                      )
                    }
                  >
                    <span
                      className={cx(
                        'notification-item__icon',
                        `notification-item__icon--${CATEGORY_CLASS[notification.category]}`,
                      )}
                      aria-hidden="true"
                    >
                      <Icon size={16} strokeWidth={1.9} />
                    </span>
                    <span className="notification-item__content">
                      <span className="notification-item__top">
                        <span className="notification-item__title">{notification.title}</span>
                        <span className="notification-item__time">
                          {formatRelative(notification.timestamp)}
                        </span>
                      </span>
                      <span className="notification-item__body">{notification.body}</span>
                      <span className="notification-item__category">{notification.category}</span>
                    </span>
                    {!notification.read ? (
                      <span className="notification-item__dot" aria-label="Unread" />
                    ) : null}
                  </button>
                )
              })
            )}
          </div>

          <footer className="notification-panel__footer">
            <Link
              to="/ticketing/notifications"
              className="notification-panel__footer-link"
              onClick={() => setOpen(false)}
            >
              Open notification center
              <ArrowRight size={14} />
            </Link>
          </footer>
        </div>
      ) : null}
    </div>
  )
}
