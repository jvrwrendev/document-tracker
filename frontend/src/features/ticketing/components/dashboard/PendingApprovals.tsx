import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, ChevronRight, Inbox } from 'lucide-react'
import type { ServiceRequest } from '../../data/types'
import { SERVICE_TYPE_META } from '../../config/navigation'
import { formatRelative } from '../../data/format'
import { useRequestDrawer } from '../../context/RequestDrawerContext'
import { Card, CardHeader } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { Skeleton } from '../ui/Skeleton'

export function PendingApprovals({
  requests,
  loading,
  totalPending,
}: {
  requests: ServiceRequest[]
  loading: boolean
  totalPending: number
}) {
  const { openRequest } = useRequestDrawer()
  const ordered = [...requests].sort(
    (a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime(),
  )
  const visible = ordered.slice(0, 5)

  return (
    <Card className="pending-card">
      <CardHeader
        title="Pending approvals"
        subtitle="Oldest submissions awaiting an administrative decision."
        count={totalPending}
        actions={
          <Link to="/ticketing/service-requests?status=Pending" className="text-link">
            View all
            <ArrowRight size={14} />
          </Link>
        }
      />

      {loading ? (
        <div className="approval-list" aria-busy="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <div className="approval-item approval-item--skeleton" key={index}>
              <Skeleton width={34} height={34} radius={8} />
              <div className="approval-item__skeleton-text">
                <Skeleton width="42%" height={11} />
                <Skeleton width="82%" height={12} />
                <Skeleton width="58%" height={10} />
              </div>
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="pending-card__empty">
          <EmptyState
            icon={CheckCircle2}
            title="No pending approvals"
            description="Every request in the selected period has been reviewed."
            compact
          />
        </div>
      ) : (
        <div className="approval-list">
          {visible.map((request) => {
            const meta = SERVICE_TYPE_META[request.type]
            const Icon = meta.icon
            return (
              <button
                type="button"
                className="approval-item"
                key={request.id}
                onClick={() => openRequest(request.id)}
                aria-label={`Review ${request.ticketNumber} from ${request.officeName}`}
              >
                <span className={`approval-item__icon approval-item__icon--${request.type === 'Hardware Repair' ? 'repair' : request.type === 'CCTV Review' ? 'cctv' : 'borrow'}`}>
                  <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
                </span>
                <span className="approval-item__content">
                  <span className="approval-item__top">
                    <span className="approval-item__ticket">{request.ticketNumber}</span>
                    <span className="approval-item__wait">{formatRelative(request.submittedAt)}</span>
                  </span>
                  <span className="approval-item__summary">{request.summary}</span>
                  <span className="approval-item__meta">
                    {request.requesterName} · {request.officeCode}
                  </span>
                </span>
                <ChevronRight size={16} className="approval-item__chevron" aria-hidden="true" />
              </button>
            )
          })}
        </div>
      )}

      <div className="pending-card__footer">
        <span className="pending-card__footer-note">
          <Inbox size={13} />
          {totalPending > 0 ? `${totalPending} awaiting review` : 'Queue clear'}
        </span>
        <Link to="/ticketing/service-requests?status=Pending" className="pending-card__footer-link">
          Review queue
          <ArrowRight size={13} />
        </Link>
      </div>
    </Card>
  )
}
