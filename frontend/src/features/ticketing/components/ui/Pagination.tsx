import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cx } from '../../lib/cx'

export function Pagination({
  page,
  totalPages,
  totalItems,
  from,
  to,
  onPageChange,
  label = 'items',
}: {
  page: number
  totalPages: number
  totalItems: number
  from: number
  to: number
  onPageChange: (page: number) => void
  label?: string
}) {
  if (totalItems === 0) return null

  const pages: Array<number | 'ellipsis'> = []
  if (totalPages <= 5) {
    for (let index = 1; index <= totalPages; index += 1) pages.push(index)
  } else {
    pages.push(1)
    if (page > 3) pages.push('ellipsis')
    const start = Math.max(2, page - 1)
    const end = Math.min(totalPages - 1, page + 1)
    for (let index = start; index <= end; index += 1) pages.push(index)
    if (page < totalPages - 2) pages.push('ellipsis')
    pages.push(totalPages)
  }

  return (
    <div className="pagination">
      <p className="pagination__summary">
        Showing <strong>{from}</strong>–<strong>{to}</strong> of <strong>{totalItems}</strong> {label}
      </p>
      <div className="pagination__controls">
        <button
          type="button"
          className="pagination__button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft size={15} />
        </button>
        {pages.map((item, index) =>
          item === 'ellipsis' ? (
            <span key={`ellipsis-${index}`} className="pagination__ellipsis" aria-hidden="true">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              className={cx('pagination__button', item === page && 'is-active')}
              onClick={() => onPageChange(item)}
              aria-label={`Page ${item}`}
              aria-current={item === page ? 'page' : undefined}
            >
              {item}
            </button>
          ),
        )}
        <button
          type="button"
          className="pagination__button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  )
}
