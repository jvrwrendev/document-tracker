import type { LucideIcon } from 'lucide-react'
import {
  BadgeCheck,
  CheckCheck,
  ClipboardList,
  Clock3,
  LoaderCircle,
  Minus,
  TrendingDown,
  TrendingUp,
  XCircle,
} from 'lucide-react'
import type { DashboardStats, RangeKey } from '../../data/selectors'
import { percentage } from '../../data/selectors'
import type { RequestStatus } from '../../data/types'
import { StatSkeleton } from '../ui/Skeleton'
import { cx } from '../../lib/cx'

interface StatCardConfig {
  key: string
  label: string
  value: number
  icon: LucideIcon
  tone: 'total' | 'pending' | 'approved' | 'progress' | 'completed' | 'rejected'
  status?: RequestStatus
}

export function StatCards({
  stats,
  range,
  onSelectStatus,
  loading,
}: {
  stats: DashboardStats
  range: RangeKey
  onSelectStatus: (status?: RequestStatus) => void
  loading: boolean
}) {
  if (loading) {
    return (
      <div className="stats-grid" aria-busy="true" aria-label="Loading dashboard statistics">
        {Array.from({ length: 6 }).map((_, index) => (
          <StatSkeleton key={index} />
        ))}
      </div>
    )
  }

  const cards: StatCardConfig[] = [
    { key: 'total', label: 'Total Service Requests', value: stats.total, icon: ClipboardList, tone: 'total' },
    { key: 'pending', label: 'Pending Requests', value: stats.pending, icon: Clock3, tone: 'pending', status: 'Pending' },
    { key: 'approved', label: 'Approved Requests', value: stats.approved, icon: BadgeCheck, tone: 'approved', status: 'Approved' },
    { key: 'progress', label: 'In Progress', value: stats.inProgress, icon: LoaderCircle, tone: 'progress', status: 'In Progress' },
    { key: 'completed', label: 'Completed Requests', value: stats.completed, icon: CheckCheck, tone: 'completed', status: 'Completed' },
    { key: 'rejected', label: 'Rejected Requests', value: stats.rejected, icon: XCircle, tone: 'rejected', status: 'Rejected' },
  ]

  const change = stats.totalChange
  const DeltaIcon = change === null || Math.abs(change) < 0.05 ? Minus : change > 0 ? TrendingUp : TrendingDown
  const totalMeta =
    range === 'year'
      ? 'Year to date · all service types'
      : stats.previousTotal === null
        ? 'No comparable prior period'
        : `${change !== null && change > 0 ? '+' : ''}${(change ?? 0).toFixed(1)}% vs prior period`

  return (
    <div className="stats-grid">
      {cards.map((card) => {
        const Icon = card.icon
        const meta =
          card.key === 'total'
            ? totalMeta
            : `${percentage(card.value, stats.total)}% of selected requests`
        return (
          <button
            type="button"
            key={card.key}
            className={cx('stat-card', `stat-card--${card.tone}`)}
            onClick={() => onSelectStatus(card.status)}
            aria-label={`${card.label}: ${card.value}. ${card.status ? `Open ${card.status.toLowerCase()} service requests.` : 'Open all service requests.'}`}
          >
            <span className="stat-card__head">
              <span className="stat-card__label">{card.label}</span>
              <span className="stat-card__icon" aria-hidden="true">
                <Icon size={17} strokeWidth={1.9} />
              </span>
            </span>
            <span className="stat-card__value">{card.value}</span>
            <span className={cx('stat-card__meta', card.key === 'total' && 'stat-card__meta--delta')}>
              {card.key === 'total' ? <DeltaIcon size={13} strokeWidth={2} aria-hidden="true" /> : null}
              {meta}
            </span>
          </button>
        )
      })}
    </div>
  )
}
