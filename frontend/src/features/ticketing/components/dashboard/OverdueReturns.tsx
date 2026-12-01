import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2, ChevronRight } from 'lucide-react'
import { EQUIPMENT_ICONS } from '../../config/equipmentIcons'
import type { OverdueReturnRow } from '../../data/selectors'
import { formatDateShort } from '../../data/format'
import { Card, CardHeader } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { Skeleton } from '../ui/Skeleton'

export function OverdueReturns({
  rows,
  loading,
}: {
  rows: OverdueReturnRow[]
  loading: boolean
}) {
  const navigate = useNavigate()

  return (
    <Card className="overdue-card">
      <CardHeader
        title="Overdue equipment returns"
        subtitle="Borrowed units past their committed return date."
        count={rows.length}
        actions={
          <Link to="/ticketing/equipment-borrowing" className="text-link">
            View all
            <ArrowRight size={14} />
          </Link>
        }
      />
      {loading ? (
        <div className="overdue-list" aria-busy="true">
          {Array.from({ length: 3 }).map((_, index) => (
            <div className="overdue-item" key={index}>
              <Skeleton width={32} height={32} radius={8} />
              <div className="overdue-item__skeleton">
                <Skeleton width="72%" height={11} />
                <Skeleton width="54%" height={9} />
              </div>
            </div>
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="overdue-empty">
          <EmptyState
            icon={CheckCircle2}
            title="All returns are on schedule"
            description="No borrowed equipment is past its committed return date."
            compact
          />
        </div>
      ) : (
        <div className="overdue-list">
          {rows.map((row) => {
            const Icon = EQUIPMENT_ICONS[row.equipment.category]
            return (
              <button
                type="button"
                className="overdue-item"
                key={row.loan.id}
                onClick={() => navigate('/ticketing/equipment-borrowing')}
                aria-label={`View overdue return for ${row.equipment.name}, ${row.daysLate} days late`}
              >
                <span className="overdue-item__icon">
                  <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <span className="overdue-item__content">
                  <span className="overdue-item__top">
                    <span className="overdue-item__name">{row.equipment.name}</span>
                    <span className="overdue-pill">{row.daysLate}d late</span>
                  </span>
                  <span className="overdue-item__meta">
                    {row.equipment.tagNumber} · {row.office.shortName}
                  </span>
                  <span className="overdue-item__due">Due {formatDateShort(row.loan.dueAt)}</span>
                </span>
                <ChevronRight size={15} className="overdue-item__chevron" aria-hidden="true" />
              </button>
            )
          })}
        </div>
      )}
      <p className="overdue-card__note">
        {rows.length > 0
          ? `${rows.length} active loan${rows.length === 1 ? '' : 's'} require follow-up with the borrowing office.`
          : 'Borrowing records are monitored against committed return dates.'}
      </p>
    </Card>
  )
}
