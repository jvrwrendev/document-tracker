import { useMemo, useState } from 'react'
import {
  Building2,
  CheckCircle2,
  Clock3,
  Eye,
  Inbox,
  MoreHorizontal,
  Pencil,
  Plus,
  Power,
  X,
} from 'lucide-react'
import { useAppData } from '../context/AppDataContext'
import { useToast } from '../context/ToastContext'
import type { Office } from '../data/types'
import { cx } from '../lib/cx'
import { Button } from '../components/ui/Button'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { DataTable, type DataTableColumn } from '../components/ui/DataTable'
import { Dropdown, DropdownDivider, DropdownItem } from '../components/ui/Dropdown'
import { FilterSelect, SearchInput } from '../components/ui/Fields'
import { PageHeader } from '../components/ui/PageHeader'
import { OfficeFormModal } from '../components/offices/OfficeFormModal'
import { OfficeDetailDrawer } from '../components/offices/OfficeDetailDrawer'

interface OfficeRow {
  office: Office
  total: number
  pending: number
  active: number
  completed: number
}

export function OfficesPage() {
  const { state, toggleOfficeActive } = useAppData()
  const { pushToast } = useToast()

  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Office | null>(null)
  const [selectedCode, setSelectedCode] = useState<string | null>(null)
  const [toggleTarget, setToggleTarget] = useState<Office | null>(null)

  const rows = useMemo<OfficeRow[]>(() => {
    return state.offices.map((office) => {
      const reqs = state.requests.filter((r) => r.officeCode === office.code)
      return {
        office,
        total: reqs.length,
        pending: reqs.filter((r) => r.status === 'Pending').length,
        active: reqs.filter((r) => r.status === 'Approved' || r.status === 'In Progress').length,
        completed: reqs.filter((r) => r.status === 'Completed').length,
      }
    })
  }, [state.offices, state.requests])

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase()
    return rows.filter(({ office }) => {
      if (statusFilter === 'active' && !office.active) return false
      if (statusFilter === 'inactive' && office.active) return false
      if (needle) {
        const hay = [
          office.code,
          office.name,
          office.shortName,
          office.representative,
          office.contact,
          office.email,
        ]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(needle)) return false
      }
      return true
    })
  }, [rows, statusFilter, search])

  const selectedOffice = useMemo(
    () => (selectedCode ? state.offices.find((o) => o.code === selectedCode) ?? null : null),
    [selectedCode, state.offices],
  )

  function handleConfirmToggle() {
    if (!toggleTarget) return
    toggleOfficeActive(toggleTarget.code)
    pushToast({
      title: toggleTarget.active ? 'Office deactivated' : 'Office activated',
      description: `${toggleTarget.code} — ${toggleTarget.name} status updated.`,
      variant: 'info',
    })
    setToggleTarget(null)
  }

  const columns: DataTableColumn<OfficeRow>[] = [
    {
      key: 'office',
      header: 'Office & code',
      sortValue: (row) => row.office.name,
      render: ({ office }) => (
        <div className="request-cell">
          <div className="request-cell__top">
            <span className="request-cell__ticket">{office.code}</span>
            <span className="stacked-cell__primary">{office.name}</span>
          </div>
          <span className="stacked-cell__secondary">{office.address}</span>
        </div>
      ),
    },
    {
      key: 'representative',
      header: 'Representative & contact',
      sortValue: (row) => row.office.representative,
      width: '24%',
      render: ({ office }) => (
        <div className="stacked-cell">
          <span className="stacked-cell__primary">{office.representative}</span>
          <span className="stacked-cell__secondary">{office.contact} · {office.email}</span>
        </div>
      ),
    },
    {
      key: 'total',
      header: 'Requests',
      align: 'right',
      sortValue: (row) => row.total,
      width: '100px',
      render: ({ total, pending }) => (
        <div className="stacked-cell" style={{ alignItems: 'flex-end' }}>
          <span className="stacked-cell__primary stacked-cell__primary--date">{total}</span>
          <span className="stacked-cell__secondary">{pending} pending</span>
        </div>
      ),
    },
    {
      key: 'completed',
      header: 'Completed',
      align: 'right',
      sortValue: (row) => row.completed,
      width: '100px',
      render: ({ completed, active }) => (
        <div className="stacked-cell" style={{ alignItems: 'flex-end' }}>
          <span className="stacked-cell__primary stacked-cell__primary--date">{completed}</span>
          <span className="stacked-cell__secondary">{active} active</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      width: '100px',
      render: ({ office }) => (
        <span className={cx('badge status-badge', office.active ? 'badge--approved' : 'badge--cancelled')}>
          <span className="badge__dot" aria-hidden="true" />
          {office.active ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      width: '48px',
      render: ({ office }) => (
        <div className="table__actions" onClick={(e) => e.stopPropagation()}>
          <Dropdown
            width={190}
            menuLabel={`Actions for ${office.code}`}
            trigger={(props) => (
              <button type="button" className="row-action" aria-label={`Actions for ${office.code}`} {...props}>
                <MoreHorizontal size={17} />
              </button>
            )}
          >
            <DropdownItem icon={Eye} onClick={() => setSelectedCode(office.code)}>
              View office &amp; requests
            </DropdownItem>
            <DropdownItem
              icon={Pencil}
              onClick={() => {
                setEditing(office)
                setFormOpen(true)
              }}
            >
              Edit office details
            </DropdownItem>
            <DropdownDivider />
            <DropdownItem
              icon={Power}
              danger={office.active}
              onClick={() => setToggleTarget(office)}
            >
              {office.active ? 'Deactivate office' : 'Activate office'}
            </DropdownItem>
          </Dropdown>
        </div>
      ),
    },
  ]

  const hasFilters = statusFilter !== 'all' || search.trim().length > 0

  return (
    <div className="ops-page">
      <PageHeader
        eyebrow="Resources"
        title="Office Management"
        description="Maintain the official directory of City Government of Valencia offices, designated representatives, contact records, and service request volume."
        actions={
          <Button
            icon={Plus}
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            Register office
          </Button>
        }
      />

      <section className="stats-grid" aria-label="Office metrics">
        <div className="stat-card stat-card--total">
          <div className="stat-card__head">
            <span className="stat-card__label">Registered offices</span>
            <span className="stat-card__icon"><Building2 size={17} /></span>
          </div>
          <p className="stat-card__value">{state.offices.length}</p>
          <p className="stat-card__meta">City Government offices</p>
        </div>
        <div className="stat-card stat-card--approved">
          <div className="stat-card__head">
            <span className="stat-card__label">Active offices</span>
            <span className="stat-card__icon"><CheckCircle2 size={17} /></span>
          </div>
          <p className="stat-card__value">{state.offices.filter((o) => o.active).length}</p>
          <p className="stat-card__meta">Eligible to lodge requests</p>
        </div>
        <div className="stat-card stat-card--pending">
          <div className="stat-card__head">
            <span className="stat-card__label">Offices with pending</span>
            <span className="stat-card__icon"><Clock3 size={17} /></span>
          </div>
          <p className="stat-card__value">{rows.filter((r) => r.pending > 0).length}</p>
          <p className="stat-card__meta">Awaiting ITSD review</p>
        </div>
        <div className="stat-card stat-card--progress">
          <div className="stat-card__head">
            <span className="stat-card__label">Total office requests</span>
            <span className="stat-card__icon"><Inbox size={17} /></span>
          </div>
          <p className="stat-card__value">{state.requests.length}</p>
          <p className="stat-card__meta">Across all divisions</p>
        </div>
      </section>

      <Card>
        <CardHeader
          title="Government office directory"
          subtitle="Click any office to inspect its contact details and complete service request history."
          icon={<Building2 size={17} />}
          count={filtered.length}
        />

        <div className="ops-toolbar">
          <div className="ops-toolbar__filters">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search office name, code, representative, email…"
              compact
              aria-label="Search offices"
              className="ops-toolbar__search"
            />
            <FilterSelect
              value={statusFilter}
              options={[
                { value: 'all', label: 'All statuses' },
                { value: 'active', label: 'Active only' },
                { value: 'inactive', label: 'Inactive only' },
              ]}
              onChange={setStatusFilter}
              ariaLabel="Filter offices by status"
              compact
              className="ops-toolbar__select"
            />
            {hasFilters ? (
              <button
                type="button"
                className="ops-clear-btn"
                onClick={() => {
                  setStatusFilter('all')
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
            rowKey={(row) => row.office.code}
            pageSize={10}
            onRowClick={(row) => setSelectedCode(row.office.code)}
            initialSort={{ key: 'total', direction: 'desc' }}
            emptyTitle="No offices match your filters"
            emptyDescription="Adjust filters or register a new government office."
            paginationLabel="offices"
            rowsLabel="Government offices table"
          />
        </CardBody>
      </Card>

      <OfficeFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        editing={editing}
      />

      <OfficeDetailDrawer
        office={selectedOffice}
        onClose={() => setSelectedCode(null)}
        onEdit={(office) => {
          setEditing(office)
          setFormOpen(true)
        }}
      />

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={handleConfirmToggle}
        title={toggleTarget?.active ? 'Deactivate office record?' : 'Activate office record?'}
        description={
          toggleTarget?.active
            ? `${toggleTarget.name} will be marked inactive for new requests.`
            : `${toggleTarget?.name} will be reactivated in the ITSD office directory.`
        }
        confirmLabel={toggleTarget?.active ? 'Deactivate' : 'Activate'}
        tone={toggleTarget?.active ? 'danger' : 'success'}
      />
    </div>
  )
}
