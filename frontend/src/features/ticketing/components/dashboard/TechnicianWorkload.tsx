import { Link } from 'react-router-dom'
import { ArrowRight, HardHat } from 'lucide-react'
import type { TechnicianWorkloadRow } from '../../data/selectors'
import { initialsOf } from '../../data/format'
import { Avatar } from '../ui/Avatar'
import { AvailabilityBadge } from '../ui/Badge'
import { Card, CardHeader } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { Skeleton } from '../ui/Skeleton'

export function TechnicianWorkload({
  rows,
  loading,
}: {
  rows: TechnicianWorkloadRow[]
  loading: boolean
}) {
  const visible = rows.slice(0, 4)

  return (
    <Card className="workload-card">
      <CardHeader
        title="Technician workload"
        subtitle="Current open assignments against capacity."
        actions={
          <Link to="/ticketing/technicians" className="text-link">
            Manage
            <ArrowRight size={14} />
          </Link>
        }
      />
      {loading ? (
        <div className="workload-list" aria-busy="true">
          {Array.from({ length: 4 }).map((_, index) => (
            <div className="workload-row workload-row--skeleton" key={index}>
              <Skeleton width={34} height={34} radius={17} />
              <div className="workload-row__skeleton">
                <Skeleton width="55%" height={11} />
                <Skeleton width="100%" height={5} />
                <Skeleton width="72%" height={9} />
              </div>
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="workload-empty">
          <EmptyState
            icon={HardHat}
            title="No technicians registered"
            description="Technician records will appear here once added."
            compact
          />
        </div>
      ) : (
        <div className="workload-list">
          {visible.map((row) => {
            const tech = row.technician
            const barTone =
              row.utilization >= 80 ? 'is-high' : row.utilization >= 50 ? 'is-medium' : 'is-low'
            return (
              <div className="workload-row" key={tech.id}>
                <Avatar initials={initialsOf(tech.name)} size={34} tone="light" />
                <div className="workload-row__main">
                  <div className="workload-row__top">
                    <span className="workload-row__name">{tech.name}</span>
                    <AvailabilityBadge availability={tech.availability} />
                  </div>
                  <div
                    className="workload-row__track"
                    role="progressbar"
                    aria-valuenow={row.active}
                    aria-valuemin={0}
                    aria-valuemax={tech.capacity}
                    aria-label={`${tech.name}: ${row.active} of ${tech.capacity} active assignments`}
                  >
                    <span
                      className={`workload-row__fill ${barTone}`}
                      style={{ width: `${Math.max(row.active > 0 ? 8 : 0, row.utilization)}%` }}
                    />
                  </div>
                  <div className="workload-row__meta">
                    <span>
                      <strong>{row.active}</strong> active of {tech.capacity} capacity
                    </span>
                    <span>{row.completed} completed</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
      <p className="workload-card__note">
        Availability reflects current assignments. Reassignment is managed in Technician
        Management.
      </p>
    </Card>
  )
}
