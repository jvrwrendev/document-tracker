import { useState } from 'react'
import { BarChart3, X } from 'lucide-react'
import { SERVICE_TYPE_META } from '../../config/navigation'
import type { TrendPoint, TypeFilter } from '../../data/selectors'
import type { ServiceType } from '../../data/types'
import { Card, CardHeader } from '../ui/Card'
import { ChartSkeleton } from '../ui/Skeleton'

type SeriesKey = 'repair' | 'cctv' | 'borrowing'

const SERIES: { key: SeriesKey; type: ServiceType; label: string; color: string }[] = [
  { key: 'repair', type: 'Hardware Repair', label: 'Hardware Repair', color: SERVICE_TYPE_META['Hardware Repair'].chartColor },
  { key: 'cctv', type: 'CCTV Review', label: 'CCTV Review', color: SERVICE_TYPE_META['CCTV Review'].chartColor },
  { key: 'borrowing', type: 'Equipment Borrowing', label: 'Equipment Borrowing', color: SERVICE_TYPE_META['Equipment Borrowing'].chartColor },
]

const WIDTH = 680
const HEIGHT = 264
const PADDING = { top: 18, right: 18, bottom: 30, left: 36 }
const PLOT_WIDTH = WIDTH - PADDING.left - PADDING.right
const PLOT_HEIGHT = HEIGHT - PADDING.top - PADDING.bottom

function buildTicks(max: number): number[] {
  const rough = Math.max(1, max / 4)
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const normalized = rough / magnitude
  const step = (normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10) * magnitude
  const top = Math.max(step, Math.ceil(max / step) * step)
  const ticks: number[] = []
  for (let value = 0; value <= top; value += step) ticks.push(value)
  return ticks
}

export function MonthlyTrends({
  points,
  loading,
  typeFilter,
  onClearTypeFilter,
}: {
  points: TrendPoint[]
  loading: boolean
  typeFilter: TypeFilter
  onClearTypeFilter: () => void
}) {
  const [hiddenSeries, setHiddenSeries] = useState<SeriesKey[]>([])
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)

  const visibleSeries =
    typeFilter === 'All'
      ? SERIES.filter((series) => !hiddenSeries.includes(series.key))
      : SERIES.filter((series) => series.type === typeFilter)

  const maxValue = Math.max(
    1,
    ...points.flatMap((point) => visibleSeries.map((series) => point[series.key])),
  )
  const ticks = buildTicks(maxValue)
  const topTick = ticks[ticks.length - 1]

  const xFor = (index: number) =>
    PADDING.left + (points.length === 1 ? 0 : (index / (points.length - 1)) * PLOT_WIDTH)
  const yFor = (value: number) =>
    PADDING.top + PLOT_HEIGHT - (value / topTick) * PLOT_HEIGHT

  const hoveredPoint = hoverIndex !== null ? points[hoverIndex] : null
  const firstMonth = points[0]?.label ?? ''
  const lastMonth = points[points.length - 1]?.label ?? ''

  function toggleSeries(key: SeriesKey) {
    setHiddenSeries((previous) =>
      previous.includes(key) ? previous.filter((item) => item !== key) : [...previous, key],
    )
  }

  return (
    <Card className="trends-card">
      <CardHeader
        title="Monthly request trends"
        subtitle={`Monthly request volume · ${firstMonth}–${lastMonth} 2026`}
        actions={
          typeFilter === 'All' ? (
            <div className="trend-legend" role="group" aria-label="Toggle chart series">
              {SERIES.map((series) => {
                const hidden = hiddenSeries.includes(series.key)
                return (
                  <button
                    type="button"
                    key={series.key}
                    className={`trend-legend__item${hidden ? ' is-hidden' : ''}`}
                    onClick={() => toggleSeries(series.key)}
                    aria-pressed={!hidden}
                  >
                    <span className="trend-legend__line" style={{ background: series.color }} />
                    {series.label}
                  </button>
                )
              })}
            </div>
          ) : (
            <span className="trend-filter-chip">
              {typeFilter}
              <button type="button" onClick={onClearTypeFilter} aria-label="Clear service type filter">
                <X size={12} />
              </button>
            </span>
          )
        }
      />

      {loading ? (
        <div className="trends-body">
          <ChartSkeleton height={252} />
        </div>
      ) : visibleSeries.length === 0 ? (
        <div className="trends-empty">
          <span className="trends-empty__icon">
            <BarChart3 size={22} />
          </span>
          <p className="trends-empty__title">All series are hidden</p>
          <p className="trends-empty__text">
            Select a service type in the legend above to display its monthly volume.
          </p>
        </div>
      ) : points.every((point) => point.total === 0) ? (
        <div className="trends-empty">
          <span className="trends-empty__icon">
            <BarChart3 size={22} />
          </span>
          <p className="trends-empty__title">No request activity to chart</p>
          <p className="trends-empty__text">
            Submissions will appear here once offices start lodging requests.
          </p>
        </div>
      ) : (
        <div className="trends-body">
          <div className="trend-chart">
            <svg
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
              className="trend-chart__svg"
              role="img"
              aria-label={`Monthly service request trend from ${firstMonth} to ${lastMonth} 2026`}
              onMouseLeave={() => setHoverIndex(null)}
            >
              {ticks.map((tick) => {
                const y = yFor(tick)
                return (
                  <g key={tick}>
                    <line
                      x1={PADDING.left}
                      x2={WIDTH - PADDING.right}
                      y1={y}
                      y2={y}
                      className="trend-chart__grid"
                    />
                    <text
                      x={PADDING.left - 10}
                      y={y + 3.5}
                      textAnchor="end"
                      className="trend-chart__label"
                    >
                      {tick}
                    </text>
                  </g>
                )
              })}

              {visibleSeries.map((series) => {
                const line = points
                  .map((point, index) => `${xFor(index)},${yFor(point[series.key])}`)
                  .join(' ')
                return (
                  <g key={series.key}>
                    <polyline
                      points={line}
                      fill="none"
                      stroke={series.color}
                      strokeWidth={2.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="trend-chart__line"
                    />
                    {points.map((point, index) => (
                      <circle
                        key={`${series.key}-${point.key}`}
                        cx={xFor(index)}
                        cy={yFor(point[series.key])}
                        r={hoverIndex === index ? 4.2 : 2.8}
                        fill="#FFFFFF"
                        stroke={series.color}
                        strokeWidth={2}
                      />
                    ))}
                  </g>
                )
              })}

              {points.map((point, index) => (
                <text
                  key={point.key}
                  x={xFor(index)}
                  y={HEIGHT - 8}
                  textAnchor="middle"
                  className="trend-chart__label trend-chart__label--x"
                >
                  {point.label}
                </text>
              ))}

              {hoverIndex !== null ? (
                <line
                  x1={xFor(hoverIndex)}
                  x2={xFor(hoverIndex)}
                  y1={PADDING.top}
                  y2={PADDING.top + PLOT_HEIGHT}
                  className="trend-chart__guide"
                />
              ) : null}

              {points.map((point, index) => {
                const columnWidth = PLOT_WIDTH / Math.max(1, points.length - 1)
                return (
                  <rect
                    key={`hover-${point.key}`}
                    x={xFor(index) - columnWidth / 2}
                    y={PADDING.top}
                    width={columnWidth}
                    height={PLOT_HEIGHT}
                    fill="transparent"
                    onMouseEnter={() => setHoverIndex(index)}
                    onFocus={() => setHoverIndex(index)}
                    tabIndex={0}
                    aria-label={`${point.label}: ${visibleSeries.map((series) => `${series.label} ${point[series.key]}`).join(', ')}`}
                    className="trend-chart__hit"
                  />
                )
              })}
            </svg>

            {hoveredPoint ? (
              <div
                className="trend-tooltip"
                style={{
                  left: `${Math.min(84, Math.max(16, (xFor(hoverIndex ?? 0) / WIDTH) * 100))}%`,
                }}
              >
                <p className="trend-tooltip__month">{hoveredPoint.label} 2026</p>
                {visibleSeries.map((series) => (
                  <div className="trend-tooltip__row" key={series.key}>
                    <span
                      className="trend-tooltip__dot"
                      style={{ background: series.color }}
                      aria-hidden="true"
                    />
                    <span>{series.label}</span>
                    <strong>{hoveredPoint[series.key]}</strong>
                  </div>
                ))}
                <div className="trend-tooltip__total">
                  <span>Total</span>
                  <strong>
                    {visibleSeries.reduce((sum, series) => sum + hoveredPoint[series.key], 0)}
                  </strong>
                </div>
              </div>
            ) : null}
          </div>
          <p className="trend-chart__caption">
            <span className="trend-chart__caption-dot" aria-hidden="true" />
            Based on request submission dates. Hover the chart to inspect monthly volume.
          </p>
        </div>
      )}
    </Card>
  )
}
