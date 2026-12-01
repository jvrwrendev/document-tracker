import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { AlertTriangle, ChevronDown, ChevronUp, ChevronsUpDown } from 'lucide-react'
import { cx } from '../../lib/cx'
import { EmptyState } from './EmptyState'
import { Pagination } from './Pagination'
import { TableSkeleton } from './Skeleton'

export interface DataTableColumn<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
  sortValue?: (row: T) => string | number
  width?: string
  align?: 'left' | 'center' | 'right'
  cellClassName?: string
}

interface DataTableProps<T> {
  data: T[]
  columns: DataTableColumn<T>[]
  rowKey: (row: T) => string
  pageSize?: number
  onRowClick?: (row: T) => void
  loading?: boolean
  error?: string | null
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: ReactNode
  initialSort?: { key: string; direction: 'asc' | 'desc' }
  density?: 'default' | 'compact'
  paginationLabel?: string
  rowsLabel?: string
}

export function DataTable<T>({
  data,
  columns,
  rowKey,
  pageSize = 5,
  onRowClick,
  loading = false,
  error = null,
  emptyTitle = 'No records found',
  emptyDescription = 'There is nothing to display for the current view.',
  emptyAction,
  initialSort,
  density = 'default',
  paginationLabel = 'items',
  rowsLabel,
}: DataTableProps<T>) {
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(
    initialSort ?? null,
  )

  const sorted = useMemo(() => {
    if (!sort) return data
    const column = columns.find((item) => item.key === sort.key)
    if (!column?.sortValue) return data
    const copy = [...data]
    copy.sort((a, b) => {
      const valueA = column.sortValue!(a)
      const valueB = column.sortValue!(b)
      if (typeof valueA === 'number' && typeof valueB === 'number') {
        return sort.direction === 'asc' ? valueA - valueB : valueB - valueA
      }
      return sort.direction === 'asc'
        ? String(valueA).localeCompare(String(valueB))
        : String(valueB).localeCompare(String(valueA))
    })
    return copy
  }, [data, sort, columns])

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const start = (safePage - 1) * pageSize
  const visible = sorted.slice(start, start + pageSize)

  useEffect(() => {
    setPage(1)
  }, [data.length, sort?.key, sort?.direction])

  function toggleSort(key: string) {
    setSort((previous) => {
      if (!previous || previous.key !== key) return { key, direction: 'asc' }
      if (previous.direction === 'asc') return { key, direction: 'desc' }
      return null
    })
  }

  return (
    <div className="data-table">
      <div className="table-wrap">
        <table className={cx('table', density === 'compact' && 'table--compact')}>
          {rowsLabel ? <caption className="visually-hidden">{rowsLabel}</caption> : null}
          <thead>
            <tr>
              {columns.map((column) => {
                const isSorted = sort?.key === column.key
                const SortIcon = !isSorted
                  ? ChevronsUpDown
                  : sort?.direction === 'asc'
                    ? ChevronUp
                    : ChevronDown
                return (
                  <th
                    key={column.key}
                    scope="col"
                    style={column.width ? { width: column.width } : undefined}
                    className={cx(
                      column.align === 'right' && 'is-right',
                      column.align === 'center' && 'is-center',
                      column.sortValue && 'is-sortable',
                    )}
                    aria-sort={
                      isSorted
                        ? sort?.direction === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : undefined
                    }
                  >
                    {column.sortValue ? (
                      <button
                        type="button"
                        className="table__sort"
                        onClick={() => toggleSort(column.key)}
                      >
                        <span>{column.header}</span>
                        <SortIcon size={13} strokeWidth={2} aria-hidden="true" />
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <TableSkeleton rows={pageSize} columns={columns.length} />
            ) : error ? (
              <tr>
                <td colSpan={columns.length}>
                  <div className="table__state">
                    <EmptyState
                      icon={AlertTriangle}
                      title="Unable to load records"
                      description={error}
                      compact
                    />
                  </div>
                </td>
              </tr>
            ) : visible.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>
                  <div className="table__state">
                    <EmptyState
                      title={emptyTitle}
                      description={emptyDescription}
                      action={emptyAction}
                      compact
                    />
                  </div>
                </td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr
                  key={rowKey(row)}
                  className={cx(onRowClick && 'is-clickable')}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  onKeyDown={
                    onRowClick
                      ? (event) => {
                          if (event.target !== event.currentTarget) return
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault()
                            onRowClick(row)
                          }
                        }
                      : undefined
                  }
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cx(
                        column.align === 'right' && 'is-right',
                        column.align === 'center' && 'is-center',
                        column.cellClassName,
                      )}
                      style={column.width ? ({ width: column.width } as CSSProperties) : undefined}
                    >
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {!loading && !error && sorted.length > 0 ? (
        <Pagination
          page={safePage}
          totalPages={totalPages}
          totalItems={sorted.length}
          from={start + 1}
          to={Math.min(start + pageSize, sorted.length)}
          onPageChange={setPage}
          label={paginationLabel}
        />
      ) : null}
    </div>
  )
}
