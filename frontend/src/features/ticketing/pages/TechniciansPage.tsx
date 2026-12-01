import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  Eye,
  Filter,
  HardHat,
  MoreHorizontal,
  Pencil,
  Plus,
  Power,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react'
import { useAppData } from '../context/AppDataContext'
import { useToast } from '../context/ToastContext'
import { initialsOf } from '../data/format'
import { getTechnicianWorkload, type TechnicianWorkloadRow } from '../data/selectors'
import type { Availability, Technician } from '../data/types'
import { cx } from '../lib/cx'
import { Avatar } from '../components/ui/Avatar'
import { AvailabilityBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { DataTable, type DataTableColumn } from '../components/ui/DataTable'
import { Dropdown, DropdownDivider, DropdownItem } from '../components/ui/Dropdown'
import { FilterSelect, SearchInput } from '../components/ui/Fields'
import { PageHeader } from '../components/ui/PageHeader'
import { TechnicianFormModal } from '../components/technicians/TechnicianFormModal'
import { TechnicianDetailDrawer } from '../components/technicians/TechnicianDetailDrawer'

export function TechniciansPage() {
  const { state, toggleTechnicianActive } = useAppData()
  const { pushToast } = useToast()

  const [availabilityFilter, setAvailabilityFilter] = useState<Availability | 'All'>('All')
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Technician | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [toggleTarget, setToggleTarget] = useState<Technician | null>(null)

  const workloadRows = useMemo(
    () => getTechnicianWorkload(state.requests, state.technicians),
    [state.requests, state.technicians],
  )

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase()
    return workloadRows.filter(({ technician }) => {
      if (availabilityFilter !== 'All' && technician.availability !== availabilityFilter) return false
      if (activeFilter === 'active' && !technician.active) return false
      if (activeFilter === 'inactive' && technician.active) return false
      if (needle) {
        const hay = [
          technician.name,
          technician.position,
          technician.contact,
          technician.email,
          technician.specialization.join(' '),
        ]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(needle)) return false
      }
      return true
    })
  }, [workloadRows, availabilityFilter, activeFilter, search])

  const selectedTech = useMemo(
    () => (selectedId ? state.technicians.find((t) => t.id === selectedId) ?? null : null),
    [selectedId, state.technicians],
  )

  const summary = useMemo(() => {
    const active = state.technicians.filter((t) => t.active).length
    const available = state.technicians.filter((t) => t.active && t.availability === 'Available').length
    const activeTickets = workloadRows.reduce((sum, r) => sum + r.active, 0)
    const completedTickets = workloadRows.reduce((sum, r) => sum + r.completed, 0)
    return { active, available, activeTickets, completedTickets }
  }, [state.technicians, workloadRows])

  function handleConfirmToggle() {
    if (!toggleTarget) return
    toggleTechnicianActive(toggleTarget.id)
    pushToast({
      title: toggleTarget.active ? 'Technician deactivated' : 'Technician activated',
      description: `${toggleTarget.name} status updated and recorded in the audit log.`,
      variant: 'info',
    })
    setToggleTarget(null)
  }

  const columns: DataTableColumn<TechnicianWorkloadRow>[] = [
    {
      key: 'name',
      header: 'Technician',
      sortValue: (row) => row.technician.name,
      render: ({ technician }) => (
        <div className="ops-tech-cell">
          <Avatar initials={initialsOf(technician.name)} size={32} tone={technician.active ? 'navy' : 'slate'} />
          <div className="stacked-cell">
            <span className="stacked-cell__primary">{technician.name}</span>
            <span className="stacked-cell__secondary">{technician.position}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'specialization',
      header: 'Specialization',
      width: '22%',
      render: ({ technician }) => (
        <div className="tech-option__tags" style={{ marginTop: 0 }}>
          {technician.specialization.slice(0, 2).map((spec) => (
            <span key={spec} className="tech-option__tag">{spec}</span>
          ))}
          {technician.specialization.length > 2 ? (
            <span className="tech-option__tag">+{technician.specialization.length - 2}</span>
          ) : null}
        </div>
      ),
    },
    {
      key: 'workload',
      header: 'Workload & capacity',
      sortValue: (row) => row.active,
      width: '185px',
      render: ({ technician, active, pending, inProgress, utilization }) => (
        <div className="tech-roster-card__bar-wrap">
          <div className="tech-roster-card__bar-labels">
            <span>{pending} queued · {inProgress} active</span>
            <strong>{active}/{technician.capacity}</strong>
          </div>
          <div className="tech-bar">
            <div
              className={cx(
                'tech-bar__fill',
                utilization >= 100 && 'is-full',
                utilization >= 70 && utilization < 100 && 'is-high',
              )}
              style={{ width: `${utilization}%` }}
            />
          </div>
        </div>
      ),
    },
    {
      key: 'completed',
      header: 'Completed',
      align: 'right',
      sortValue: (row) => row.completed,
      width: '100px',
      render: ({ completed, totalAssigned }) => (
        <div className="stacked-cell" style={{ alignItems: 'flex-end' }}>
          <span className="stacked-cell__primary stacked-cell__primary--date">{completed}</span>
          <span className="stacked-cell__secondary">of {totalAssigned} total</span>
        </div>
      ),
    },
    {
      key: 'availability',
      header: 'Availability',
      sortValue: (row) => row.technician.availability,
      width: '132px',
      render: ({ technician }) => <AvailabilityBadge availability={technician.availability} />,
    },
    {
      key: 'status',
      header: 'Record',
      width: '92px',
      render: ({ technician }) => (
        <span className={cx('badge status-badge', technician.active ? 'badge--approved' : 'badge--cancelled')}>
          <span className="badge__dot" aria-hidden="true" />
          {technician.active ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      width: '48px',
      render: ({ technician }) => (
        <div className="table__actions" onClick={(e) => e.stopPropagation()}>
          <Dropdown
            width={195}
            menuLabel={`Actions for ${technician.name}`}
            trigger={(props) => (
              <button type="button" className="row-action" aria-label={`Actions for ${technician.name}`} {...props}>
                <MoreHorizontal size={17} />
              </button>
            )}
          >
            <DropdownItem icon={Eye} onClick={() => setSelectedId(technician.id)}>
              View assignments &amp; stats
            </DropdownItem>
            <DropdownItem
              icon={Pencil}
              onClick={() => {
                setEditing(technician)
                setFormOpen(true)
              }}
            >
              Edit technician
            </DropdownItem>
            <DropdownDivider />
            <DropdownItem
              icon={Power}
              danger={technician.active}
              onClick={() => setToggleTarget(technician)}
            >
              {technician.active ? 'Deactivate record' : 'Activate record'}
            </DropdownItem>
          </Dropdown>
        </div>
      ),
    },
  ]

  const hasFilters = availabilityFilter !== 'All' || activeFilter !== 'all' || search.trim().length > 0

  return (
    <div className="ops-page">
      <PageHeader
        eyebrow="Resources"
        title="Technician Management"
        description="Maintain ITSD technical personnel records, monitor current assignment workloads, and track repair performance across the division."
        actions={
          <Button
            icon={Plus}
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            Add technician
          </Button>
        }
      />

      <section className="stats-grid" aria-label="Technician summary">
        <div className="stat-card stat-card--total">
          <div className="stat-card__head">
            <span className="stat-card__label">ITSD technicians</span>
            <span className="stat-card__icon"><HardHat size={17} /></span>
          </div>
          <p className="stat-card__value">{state.technicians.length}</p>
          <p className="stat-card__meta">{summary.active} active personnel</p>
        </div>
        <div className="stat-card stat-card--approved">
          <div className="stat-card__head">
            <span className="stat-card__label">Available now</span>
            <span className="stat-card__icon"><UserCheck size={17} /></span>
          </div>
          <p className="stat-card__value">{summary.available}</p>
          <p className="stat-card__meta">Ready for assignment</p>
        </div>
        <div className="stat-card stat-card--progress">
          <div className="stat-card__head">
            <span className="stat-card__label">Active tickets</span>
            <span className="stat-card__icon"><Wrench size={17} /></span>
          </div>
          <p className="stat-card__value">{summary.activeTickets}</p>
          <p className="stat-card__meta">Assigned &amp; in progress</p>
        </div>
        <div className="stat-card stat-card--completed">
          <div className="stat-card__head">
            <span className="stat-card__label">Completed tickets</span>
            <span className="stat-card__icon"><CheckCircle2 size={17} /></span>
          </div>
          <p className="stat-card__value">{summary.completedTickets}</p>
          <p className="stat-card__meta">Verified completions</p>
        </div>
      </section>

      <Card>
        <CardHeader
          title="Technical personnel & workload"
          subtitle="Click any technician row to inspect ongoing repairs, completed history, and performance metrics."
          icon={<HardHat size={17} />}
          count={filtered.length}
        />

        <div className="ops-toolbar">
          <div className="ops-toolbar__filters">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search name, position, specialization…"
              compact
              aria-label="Search technicians"
              className="ops-toolbar__search"
            />
            <FilterSelect
              value={availabilityFilter}
              options={[
                { value: 'All', label: 'All availability' },
                { value: 'Available', label: 'Available' },
                { value: 'On Assignment', label: 'On Assignment' },
                { value: 'On Leave', label: 'On Leave' },
              ]}
              onChange={setAvailabilityFilter}
              ariaLabel="Filter by availability"
              icon={<Filter size={14} />}
              compact
              className="ops-toolbar__select"
            />
            <FilterSelect
              value={activeFilter}
              options={[
                { value: 'all', label: 'All records' },
                { value: 'active', label: 'Active only' },
                { value: 'inactive', label: 'Inactive only' },
              ]}
              onChange={setActiveFilter}
              ariaLabel="Filter by active status"
              compact
              className="ops-toolbar__select"
            />
            {hasFilters ? (
              <button
                type="button"
                className="ops-clear-btn"
                onClick={() => {
                  setAvailabilityFilter('All')
                  setActiveFilter('all')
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
            rowKey={(row) => row.technician.id}
            pageSize={10}
            onRowClick={(row) => setSelectedId(row.technician.id)}
            emptyTitle="No technicians match your filters"
            emptyDescription="Adjust filters or add a new ITSD technician record."
            paginationLabel="technicians"
            rowsLabel="Technician roster"
          />
        </CardBody>
      </Card>

      <TechnicianFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        editing={editing}
      />

      <TechnicianDetailDrawer
        technician={selectedTech}
        onClose={() => setSelectedId(null)}
        onEdit={(tech) => {
          setEditing(tech)
          setFormOpen(true)
        }}
      />

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        onClose={() => setToggleTarget(null)}
        onConfirm={handleConfirmToggle}
        title={toggleTarget?.active ? 'Deactivate technician record?' : 'Activate technician record?'}
        description={
          toggleTarget?.active
            ? `${toggleTarget.name} will be excluded from new technician assignments until reactivated.`
            : `${toggleTarget?.name} will become eligible for repair and CCTV assignments.`
        }
        confirmLabel={toggleTarget?.active ? 'Deactivate' : 'Activate'}
        tone={toggleTarget?.active ? 'danger' : 'success'}
      />
    </div>
  )
}
