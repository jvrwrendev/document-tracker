import { useState } from 'react'
import { Inbox, MousePointerClick } from 'lucide-react'
import { SERVICE_TYPE_META } from '../../config/navigation'
import type { DistributionSlice, TypeFilter } from '../../data/selectors'
import type { ServiceType } from '../../data/types'
import { Card, CardHeader } from '../ui/Card'
import { EmptyState } from '../ui/EmptyState'
import { Skeleton } from '../ui/Skeleton'

const SIZE = 176
const STROKE = 18
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function RequestDistribution({
  distribution,
  total,
  loading,
  activeType,
  onSelectType,
  rangeDescription,
}: {
  distribution: DistributionSlice[]
  total: number
  loading: boolean
  activeType: TypeFilter
  onSelectType: (type: ServiceType | 'All') => void
  rangeDescription: string
}) {
  const [hovered, setHovered] = useState<ServiceType | null>(null)
  const focused = hovered ?? (activeType !== 'All' ? activeType : null)
  const focusedSlice = distribution.find((slice) => slice.type === focused)
  let offset = 0

  return (
    <Card className="distribution-card">
      <CardHeader
        title="Request distribution"
        subtitle={`Service type mix · ${rangeDescription}`}
      />
      {loading ? (
        <div className="distribution-loading" aria-busy="true">
          <Skeleton width={168} height={168} radius={84} />
          <div className="distribution-loading__legend">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} height={34} radius={8} />
            ))}
          </div>
        </div>
      ) : total === 0 ? (
        <div className="distribution-empty">
          <EmptyState
            icon={Inbox}
            title="No requests in this period"
            description="Adjust the dashboard filters to view the service type distribution."
            compact
          />
        </div>
      ) : (
        <div className="distribution">
          <div className="distribution__chart">
            <svg
              width={SIZE}
              height={SIZE}
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              role="img"
              aria-label={`Distribution of ${total} requests by service type`}
              onMouseLeave={() => setHovered(null)}
            >
              <circle
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={RADIUS}
                fill="none"
                stroke="#e2e8f0"
                strokeWidth={STROKE}
              />
              {distribution.map((slice) => {
                if (slice.count === 0) return null
                const fraction = slice.count / total
                const arc = fraction * CIRCUMFERENCE
                const gap = distribution.filter((item) => item.count > 0).length > 1 ? 3 : 0
                const dash = Math.max(0, arc - gap)
                const circle = (
                  <circle
                    key={slice.type}
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={RADIUS}
                    fill="none"
                    stroke={SERVICE_TYPE_META[slice.type].chartColor}
                    strokeWidth={focused === slice.type ? STROKE + 4 : STROKE}
                    strokeDasharray={`${dash} ${CIRCUMFERENCE - dash}`}
                    strokeDashoffset={-offset}
                    strokeLinecap="butt"
                    transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
                    className="distribution__segment"
                    onMouseEnter={() => setHovered(slice.type)}
                    onClick={() => onSelectType(slice.type)}
                    tabIndex={0}
                    role="button"
                    aria-label={`${slice.type}: ${slice.count} requests, ${slice.percent} percent. Filter by this service type.`}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        onSelectType(slice.type)
                      }
                    }}
                  >
                    <title>{`${slice.type}: ${slice.count} requests (${slice.percent}%)`}</title>
                  </circle>
                )
                offset += arc
                return circle
              })}
            </svg>
            <div className="distribution__center">
              <span className="distribution__center-value">
                {focusedSlice ? focusedSlice.count : total}
              </span>
              <span className="distribution__center-label">
                {focusedSlice ? SERVICE_TYPE_META[focusedSlice.type].shortLabel : 'requests'}
              </span>
            </div>
          </div>

          <div className="distribution__legend">
            {distribution.map((slice) => {
              const isActive = activeType === slice.type
              return (
                <button
                  type="button"
                  key={slice.type}
                  className={`distribution-legend${isActive ? ' is-active' : ''}`}
                  onClick={() => onSelectType(isActive ? 'All' : slice.type)}
                  onMouseEnter={() => setHovered(slice.type)}
                  onMouseLeave={() => setHovered(null)}
                  aria-pressed={isActive}
                  title={`Filter dashboard by ${slice.type}`}
                >
                  <span
                    className="distribution-legend__dot"
                    style={{ background: SERVICE_TYPE_META[slice.type].chartColor }}
                    aria-hidden="true"
                  />
                  <span className="distribution-legend__label">
                    {SERVICE_TYPE_META[slice.type].label}
                  </span>
                  <span className="distribution-legend__value">
                    {slice.count}
                    <span className="distribution-legend__percent">{slice.percent}%</span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}
      <p className="chart-hint">
        <MousePointerClick size={13} aria-hidden="true" />
        Select a service type to filter the dashboard
      </p>
    </Card>
  )
}
