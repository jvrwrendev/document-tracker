import { cx } from '../../lib/cx'

export function Skeleton({
  width,
  height = 12,
  radius = 6,
  className,
}: {
  width?: string | number
  height?: number | string
  radius?: number
  className?: string
}) {
  return (
    <span
      className={cx('skeleton', className)}
      style={{ width: width ?? '100%', height, borderRadius: radius }}
      aria-hidden="true"
    />
  )
}

export function StatSkeleton() {
  return (
    <div className="stat-card stat-card--skeleton" aria-hidden="true">
      <div className="stat-card__head">
        <Skeleton width={76} height={11} />
        <Skeleton width={32} height={32} radius={8} />
      </div>
      <Skeleton width={58} height={26} radius={7} />
      <Skeleton width={96} height={11} />
    </div>
  )
}

export function TableSkeleton({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <tr key={rowIndex} className="table__skeleton-row">
          {Array.from({ length: columns }).map((__, columnIndex) => (
            <td key={columnIndex}>
              <Skeleton width={columnIndex === 0 ? '72%' : '56%'} height={12} />
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}

export function ChartSkeleton({ height = 240 }: { height?: number }) {
  return (
    <div className="chart-skeleton" style={{ height }} aria-hidden="true">
      <div className="chart-skeleton__axis">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} height={1} />
        ))}
      </div>
      <div className="chart-skeleton__bars">
        {[42, 58, 36, 72, 64, 84].map((value, index) => (
          <Skeleton key={index} width={28} height={`${value}%`} radius={5} />
        ))}
      </div>
    </div>
  )
}
