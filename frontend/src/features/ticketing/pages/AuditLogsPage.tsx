import { useMemo, useState } from 'react'
import {
  ArrowRight,
  CalendarDays,
  Eye,
  Filter,
  Lock,
  ScrollText,
  X,
} from 'lucide-react'
import { useAppData } from '../context/AppDataContext'
import { useRequestDrawer } from '../context/RequestDrawerContext'
import { formatDateTime, formatRelative, NOW } from '../data/format'
import type { AuditLogEntry } from '../data/types'
import { Button } from '../components/ui/Button'
import { Callout } from '../components/ui/Callout'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { DataTable, type DataTableColumn } from '../components/ui/DataTable'
import { FilterSelect, SearchInput } from '../components/ui/Fields'
import { Modal } from '../components/ui/Modal'
import { PageHeader } from '../components/ui/PageHeader'

export function AuditLogsPage() {
  const { state } = useAppData()
  const { openRequest } = useRequestDrawer()

  const [moduleFilter, setModuleFilter] = useState('All')
  const [dateFilter, setDateFilter] = useState<'all' | '7d' | '30d'>('all')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<AuditLogEntry | null>(null)

  const modules = useMemo(
    () => ['All', ...Array.from(new Set(state.auditLogs.map((log) => log.module))).sort()],
    [state.auditLogs],
  )

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase()
    const nowMs = NOW.getTime()
    return state.auditLogs.filter((log) => {
      if (moduleFilter !== 'All' && log.module !== moduleFilter) return false
      const ts = new Date(log.timestamp).getTime()
      if (dateFilter === '7d' && ts < nowMs - 7 * 86400000) return false
      if (dateFilter === '30d' && ts < nowMs - 30 * 86400000) return false
      if (needle) {
        const hay = [
          log.id,
          log.actor,
          log.action,
          log.module,
          log.record,
          log.previousValue ?? '',
          log.newValue ?? '',
          log.remarks ?? '',
        ]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(needle)) return false
      }
      return true
    })
  }, [state.auditLogs, moduleFilter, dateFilter, search])

  const columns: DataTableColumn<AuditLogEntry>[] = [
    {
      key: 'id',
      header: 'Log ID & timestamp',
      sortValue: (log) => new Date(log.timestamp).getTime(),
      width: '170px',
      render: (log) => (
        <div className="stacked-cell">
          <span className="request-cell__ticket">{log.id}</span>
          <span className="stacked-cell__secondary">{formatDateTime(log.timestamp)}</span>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action & affected record',
      sortValue: (log) => log.action,
      render: (log) => (
        <div className="stacked-cell">
          <span className="stacked-cell__primary">{log.action}</span>
          <span className="stacked-cell__secondary">
            {log.module} · <strong>{log.record}</strong>
          </span>
        </div>
      ),
    },
    {
      key: 'diff',
      header: 'Value change',
      width: '28%',
      render: (log) => (
        <div className="audit-diff">
          <span className="audit-diff__prev">{log.previousValue ?? '—'}</span>
          <ArrowRight size={12} aria-hidden="true" />
          <span className="audit-diff__next">{log.newValue ?? '—'}</span>
        </div>
      ),
    },
    {
      key: 'actor',
      header: 'Administrator',
      sortValue: (log) => log.actor,
      width: '160px',
      render: (log) => (
        <div className="stacked-cell">
          <span className="stacked-cell__primary">{log.actor}</span>
          <span className="stacked-cell__secondary">{formatRelative(log.timestamp)}</span>
        </div>
      ),
    },
    {
      key: 'view',
      header: '',
      align: 'right',
      width: '56px',
      render: (log) => (
        <button
          type="button"
          className="row-action"
          aria-label={`Inspect audit entry ${log.id}`}
          onClick={(e) => {
            e.stopPropagation()
            setSelected(log)
          }}
        >
          <Eye size={16} />
        </button>
      ),
    },
  ]

  const hasFilters = moduleFilter !== 'All' || dateFilter !== 'all' || search.trim().length > 0

  return (
    <div className="ops-page">
      <PageHeader
        eyebrow="Administration"
        title="Audit Logs"
        description="Permanent, tamper-resistant administrative audit trail recording approvals, rejections, assignments, equipment releases, returns, CCTV scheduling, verifications, and system settings."
      />

      <Callout tone="info" title="Immutable administrative record">
        Audit log entries are append-only and cannot be edited or deleted through the interface.
        Every operational decision performed in the ITSD Admin Console is automatically recorded
        here.
      </Callout>

      <Card>
        <CardHeader
          title="Audit trail entries"
          subtitle="Click any log entry to inspect complete before/after values and remarks."
          icon={<ScrollText size={17} />}
          count={filtered.length}
        />

        <div className="ops-toolbar">
          <div className="ops-toolbar__filters">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search log ID, ticket #, action, administrator, remarks…"
              compact
              aria-label="Search audit logs"
              className="ops-toolbar__search"
            />
            <FilterSelect
              value={moduleFilter}
              options={modules.map((m) => ({ value: m, label: m === 'All' ? 'All modules' : m }))}
              onChange={setModuleFilter}
              ariaLabel="Filter by module"
              icon={<Filter size={14} />}
              compact
              className="ops-toolbar__select--wide"
            />
            <FilterSelect
              value={dateFilter}
              options={[
                { value: 'all', label: 'All time' },
                { value: '7d', label: 'Last 7 days' },
                { value: '30d', label: 'Last 30 days' },
              ]}
              onChange={setDateFilter}
              ariaLabel="Filter by date range"
              icon={<CalendarDays size={14} />}
              compact
            />
            {hasFilters ? (
              <button
                type="button"
                className="ops-clear-btn"
                onClick={() => {
                  setModuleFilter('All')
                  setDateFilter('all')
                  setSearch('')
                }}
              >
                <X size={13} /> Clear
              </button>
            ) : null}
          </div>
        </div>

        <CardBody padded={false}>
          <DataTable
            data={filtered}
            columns={columns}
            rowKey={(log) => log.id}
            pageSize={12}
            onRowClick={(log) => setSelected(log)}
            initialSort={{ key: 'id', direction: 'desc' }}
            emptyTitle="No audit log entries match your filters"
            emptyDescription="Clear filters to inspect the full administrative audit trail."
            paginationLabel="audit records"
            rowsLabel="Audit logs table"
          />
        </CardBody>
      </Card>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Audit entry · ${selected.id}` : 'Audit entry'}
        description="Read-only permanent administrative accountability record."
        size="md"
        icon={
          <span className="confirm-icon confirm-icon--default" aria-hidden="true">
            <Lock size={18} />
          </span>
        }
        footer={
          <>
            {selected?.requestId ? (
              <Button
                variant="secondary"
                onClick={() => {
                  const id = selected.requestId!
                  setSelected(null)
                  openRequest(id)
                }}
              >
                Open linked request
              </Button>
            ) : null}
            <Button onClick={() => setSelected(null)}>Close</Button>
          </>
        }
      >
        {selected ? (
          <div className="decision-summary">
            <div className="decision-summary__row">
              <span>Log ID</span>
              <strong>{selected.id}</strong>
            </div>
            <div className="decision-summary__row">
              <span>Administrator</span>
              <strong>{selected.actor}</strong>
            </div>
            <div className="decision-summary__row">
              <span>Action</span>
              <strong>{selected.action}</strong>
            </div>
            <div className="decision-summary__row">
              <span>Affected Module</span>
              <strong>{selected.module}</strong>
            </div>
            <div className="decision-summary__row">
              <span>Affected Record</span>
              <strong>{selected.record}</strong>
            </div>
            <div className="decision-summary__row">
              <span>Previous Value</span>
              <strong>{selected.previousValue ?? '—'}</strong>
            </div>
            <div className="decision-summary__row">
              <span>New Value</span>
              <strong>{selected.newValue ?? '—'}</strong>
            </div>
            <div className="decision-summary__row">
              <span>Timestamp</span>
              <strong>{formatDateTime(selected.timestamp)}</strong>
            </div>
            <div className="decision-summary__row">
              <span>Remarks</span>
              <strong>{selected.remarks ?? '—'}</strong>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
