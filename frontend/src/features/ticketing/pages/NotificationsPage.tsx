import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  Bell,
  BellOff,
  CheckCheck,
  CheckCircle2,
  Filter,
  Inbox,
  MailOpen,
  Package,
  Video,
  Wrench,
} from 'lucide-react'
import { useAppData } from '../context/AppDataContext'
import { useRequestDrawer } from '../context/RequestDrawerContext'
import { useToast } from '../context/ToastContext'
import { formatDateTime, formatRelative } from '../data/format'
import type { NotificationCategory } from '../data/types'
import { cx } from '../lib/cx'
import { Button } from '../components/ui/Button'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { FilterSelect, SearchInput } from '../components/ui/Fields'
import { PageHeader } from '../components/ui/PageHeader'
import { Tabs } from '../components/ui/Tabs'

const CATEGORY_ICONS: Record<NotificationCategory, typeof Inbox> = {
  'Service Requests': Inbox,
  Approvals: CheckCircle2,
  CCTV: Video,
  Equipment: Package,
  Repairs: Wrench,
}

const CATEGORY_CLASS: Record<NotificationCategory, string> = {
  'Service Requests': 'requests',
  Approvals: 'approvals',
  CCTV: 'cctv',
  Equipment: 'equipment',
  Repairs: 'repairs',
}

export function NotificationsPage() {
  const {
    state,
    unreadCount,
    markNotificationRead,
    markNotificationUnread,
    markAllNotificationsRead,
  } = useAppData()
  const { openRequest } = useRequestDrawer()
  const { pushToast } = useToast()
  const navigate = useNavigate()

  const [tab, setTab] = useState<'all' | 'unread' | 'read'>('all')
  const [category, setCategory] = useState<NotificationCategory | 'All'>('All')
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase()
    return state.notifications.filter((n) => {
      if (tab === 'unread' && n.read) return false
      if (tab === 'read' && !n.read) return false
      if (category !== 'All' && n.category !== category) return false
      if (needle && !`${n.title} ${n.body} ${n.category}`.toLowerCase().includes(needle)) {
        return false
      }
      return true
    })
  }, [state.notifications, tab, category, search])

  function handleMarkAll() {
    markAllNotificationsRead()
    pushToast({
      title: 'All notifications marked as read',
      description: 'Your administrative notification center is up to date.',
      variant: 'success',
    })
  }

  return (
    <div className="ops-page">
      <PageHeader
        eyebrow="Administration"
        title="Notification Center"
        description="Operational alerts for new service requests, pending approvals, completed repair reports, scheduled CCTV reviews, and overdue equipment returns."
        actions={
          unreadCount > 0 ? (
            <Button variant="secondary" icon={CheckCheck} onClick={handleMarkAll}>
              Mark all as read ({unreadCount})
            </Button>
          ) : undefined
        }
      />

      <Card>
        <CardHeader
          title="Administrative notifications"
          subtitle="Select any alert to inspect the related ticket or jump directly to the module."
          icon={<Bell size={17} />}
          count={filtered.length}
        />

        <div className="ops-toolbar">
          <div className="ops-toolbar__tabs">
            <Tabs
              items={[
                { id: 'all', label: 'All', count: state.notifications.length },
                { id: 'unread', label: 'Unread', count: unreadCount },
                { id: 'read', label: 'Read', count: state.notifications.length - unreadCount },
              ]}
              activeId={tab}
              onChange={(id) => setTab(id as 'all' | 'unread' | 'read')}
              ariaLabel="Filter notifications by read status"
            />
          </div>

          <div className="ops-toolbar__filters">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search notifications…"
              compact
              aria-label="Search notifications"
              className="ops-toolbar__search"
            />
            <FilterSelect
              value={category}
              options={[
                { value: 'All', label: 'All categories' },
                { value: 'Service Requests', label: 'Service Requests' },
                { value: 'Approvals', label: 'Approvals' },
                { value: 'Repairs', label: 'Repairs' },
                { value: 'CCTV', label: 'CCTV' },
                { value: 'Equipment', label: 'Equipment' },
              ]}
              onChange={setCategory}
              ariaLabel="Filter notifications by category"
              icon={<Filter size={14} />}
              compact
              className="ops-toolbar__select"
            />
          </div>
        </div>

        <CardBody padded={false}>
          {filtered.length === 0 ? (
            <EmptyState
              icon={BellOff}
              title="No notifications to display"
              description="Operational alerts will appear here as ITSD transactions progress."
            />
          ) : (
            <ul className="notif-center-list">
              {filtered.map((n) => {
                const Icon = CATEGORY_ICONS[n.category]
                return (
                  <li key={n.id} className={cx('notif-center-row', !n.read && 'is-unread')}>
                    <span
                      className={cx(
                        'notification-item__icon',
                        `notification-item__icon--${CATEGORY_CLASS[n.category]}`,
                      )}
                      aria-hidden="true"
                    >
                      <Icon size={16} strokeWidth={1.9} />
                    </span>

                    <div className="notif-center-row__body">
                      <div className="notif-center-row__top">
                        <strong className="notif-center-row__title">{n.title}</strong>
                        <span className="ops-equipment-tag__pill">{n.category}</span>
                        {!n.read ? <span className="notification-item__dot" aria-label="Unread" /> : null}
                      </div>
                      <p className="notif-center-row__text">{n.body}</p>
                      <p className="notif-center-row__time">
                        {formatDateTime(n.timestamp)} · {formatRelative(n.timestamp)}
                      </p>
                    </div>

                    <div className="notif-center-row__actions">
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={MailOpen}
                        onClick={() =>
                          n.read ? markNotificationUnread(n.id) : markNotificationRead(n.id)
                        }
                      >
                        {n.read ? 'Mark unread' : 'Mark read'}
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        iconRight={ArrowUpRight}
                        onClick={() => {
                          markNotificationRead(n.id)
                          if (n.requestId) openRequest(n.requestId)
                          else navigate(n.route)
                        }}
                      >
                        Open
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
