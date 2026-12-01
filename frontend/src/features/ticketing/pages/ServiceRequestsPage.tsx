import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Ban,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Copy,
  Eye,
  Flag,
  Inbox,
  Layers,
  MessageSquarePlus,
  MoreHorizontal,
  Plus,
  RefreshCw,
  ShieldCheck,
  ThumbsUp,
  UserPlus,
  Wrench,
  X,
  XCircle,
} from 'lucide-react'
import { getEffectiveRepairStatus, useAppData } from '../context/AppDataContext'
import { useRequestDrawer } from '../context/RequestDrawerContext'
import { useToast } from '../context/ToastContext'
import { formatDateShort, formatRelative, formatTime, initialsOf, NOW } from '../data/format'
import { getTechnician } from '../data/mockData'
import {
  PRIORITIES,
  REQUEST_STATUSES,
  SERVICE_TYPES,
  type Priority,
  type RequestStatus,
  type ServiceRequest,
  type ServiceType,
} from '../data/types'
import { cx } from '../lib/cx'
import { Avatar } from '../components/ui/Avatar'
import { PriorityBadge, StatusBadge, TypeBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { DataTable, type DataTableColumn } from '../components/ui/DataTable'
import { Dropdown, DropdownDivider, DropdownItem } from '../components/ui/Dropdown'
import { FilterSelect, SearchInput } from '../components/ui/Fields'
import { IconButton } from '../components/ui/IconButton'
import { PageHeader } from '../components/ui/PageHeader'
import { Tabs } from '../components/ui/Tabs'
import { CreateRequestModal } from '../components/requests/CreateRequestModal'
import {
  AddRemarkDialog,
  ApproveRequestDialog,
  CancelRequestDialog,
  RejectRequestDialog,
  UpdatePriorityDialog,
} from '../components/requests/RequestActionDialogs'
import { AssignTechnicianModal } from '../components/repairs/AssignTechnicianModal'
import { VerifyRepairModal } from '../components/repairs/VerifyRepairModal'

type DateFilterKey = 'all' | '7d' | '30d' | '90d' | 'year' | 'custom'
type RowModalState =
  | { kind: 'approve' | 'reject' | 'cancel' | 'remark' | 'priority' | 'assign' | 'verify'; requestId: string }
  | null

const DATE_OPTIONS: { value: DateFilterKey; label: string }[] = [
  { value: 'all', label: 'All dates' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: 'year', label: 'This year' },
  { value: 'custom', label: 'Custom range' },
]

export function ServiceRequestsPage() {
  const { state } = useAppData()
  const { openRequest } = useRequestDrawer()
  const { pushToast } = useToast()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const initialStatus = REQUEST_STATUSES.includes(searchParams.get('status') as RequestStatus)
    ? (searchParams.get('status') as RequestStatus)
    : 'All'
  const initialType = SERVICE_TYPES.includes(searchParams.get('type') as ServiceType)
    ? (searchParams.get('type') as ServiceType)
    : 'All'

  const [statusFilter, setStatusFilter] = useState<RequestStatus | 'All'>(initialStatus)
  const [typeFilter, setTypeFilter] = useState<ServiceType | 'All'>(initialType)
  const [officeFilter, setOfficeFilter] = useState<string>('All')
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'All'>('All')
  const [dateFilter, setDateFilter] = useState<DateFilterKey>('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [search, setSearch] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [rowModal, setRowModal] = useState<RowModalState>(null)

  useEffect(() => {
    const paramStatus = searchParams.get('status')
    const paramType = searchParams.get('type')
    setStatusFilter(
      REQUEST_STATUSES.includes(paramStatus as RequestStatus)
        ? (paramStatus as RequestStatus)
        : 'All',
    )
    setTypeFilter(
      SERVICE_TYPES.includes(paramType as ServiceType)
        ? (paramType as ServiceType)
        : 'All',
    )
  }, [searchParams])

  function syncParams(nextStatus: RequestStatus | 'All', nextType: ServiceType | 'All') {
    const next = new URLSearchParams()
    if (nextStatus !== 'All') next.set('status', nextStatus)
    if (nextType !== 'All') next.set('type', nextType)
    setSearchParams(next, { replace: true })
  }

  function handleStatusChange(next: RequestStatus | 'All') {
    setStatusFilter(next)
    syncParams(next, typeFilter)
  }

  function handleTypeChange(next: ServiceType | 'All') {
    setTypeFilter(next)
    syncParams(statusFilter, next)
  }

  // Requests filtered by everything EXCEPT status (so status tab & KPI counts stay contextual)
  const baseFiltered = useMemo(() => {
    const needle = search.trim().toLowerCase()
    const nowMs = NOW.getTime()
    const fromMs = dateFrom ? new Date(`${dateFrom}T00:00:00+08:00`).getTime() : null
    const toMs = dateTo ? new Date(`${dateTo}T23:59:59+08:00`).getTime() : null

    return state.requests.filter((request) => {
      if (typeFilter !== 'All' && request.type !== typeFilter) return false
      if (officeFilter !== 'All' && request.officeCode !== officeFilter) return false
      if (priorityFilter !== 'All' && request.priority !== priorityFilter) return false

      const submittedMs = new Date(request.submittedAt).getTime()
      if (dateFilter === '7d' && submittedMs < nowMs - 7 * 86400000) return false
      if (dateFilter === '30d' && submittedMs < nowMs - 30 * 86400000) return false
      if (dateFilter === '90d' && submittedMs < nowMs - 90 * 86400000) return false
      if (dateFilter === 'year' && submittedMs < new Date('2026-01-01T00:00:00+08:00').getTime())
        return false
      if (dateFilter === 'custom') {
        if (fromMs && submittedMs < fromMs) return false
        if (toMs && submittedMs > toMs) return false
      }

      if (needle) {
        const hay = [
          request.ticketNumber,
          request.ibrNumber,
          request.requesterName,
          request.officeName,
          request.officeCode,
          request.summary,
          request.equipment ?? '',
          request.type,
        ]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(needle)) return false
      }
      return true
    })
  }, [state.requests, typeFilter, officeFilter, priorityFilter, dateFilter, dateFrom, dateTo, search])

  const countsByStatus = useMemo(() => {
    const map: Record<RequestStatus, number> = {
      Pending: 0,
      Approved: 0,
      'In Progress': 0,
      Completed: 0,
      Rejected: 0,
      Cancelled: 0,
    }
    baseFiltered.forEach((request) => {
      map[request.status] += 1
    })
    return map
  }, [baseFiltered])

  const visibleRequests = useMemo(() => {
    if (statusFilter === 'All') return baseFiltered
    return baseFiltered.filter((request) => request.status === statusFilter)
  }, [baseFiltered, statusFilter])

  const activeRequestForModal = useMemo(
    () => (rowModal ? state.requests.find((r) => r.id === rowModal.requestId) ?? null : null),
    [rowModal, state.requests],
  )

  const hasFilters =
    statusFilter !== 'All' ||
    typeFilter !== 'All' ||
    officeFilter !== 'All' ||
    priorityFilter !== 'All' ||
    dateFilter !== 'all' ||
    search.trim().length > 0

  function resetAllFilters() {
    setStatusFilter('All')
    setTypeFilter('All')
    setOfficeFilter('All')
    setPriorityFilter('All')
    setDateFilter('all')
    setDateFrom('')
    setDateTo('')
    setSearch('')
    setSearchParams({}, { replace: true })
  }

  function handleRefresh() {
    if (refreshing) return
    setRefreshing(true)
    window.setTimeout(() => {
      setRefreshing(false)
      pushToast({
        title: 'Service requests synchronized',
        description: `${state.requests.length} requests are up to date.`,
        variant: 'success',
      })
    }, 550)
  }

  async function copyTicket(ticketNumber: string) {
    try {
      await navigator.clipboard.writeText(ticketNumber)
      pushToast({
        title: 'Ticket number copied',
        description: `${ticketNumber} copied to clipboard.`,
        variant: 'success',
      })
    } catch {
      pushToast({
        title: 'Unable to copy',
        description: 'Copy the ticket number directly from the table.',
        variant: 'error',
      })
    }
  }

  const statItems: {
    key: RequestStatus | 'All'
    label: string
    value: number
    meta: string
    icon: typeof Inbox
    tone: string
  }[] = [
    {
      key: 'All',
      label: 'Total requests',
      value: baseFiltered.length,
      meta: 'Matching current view',
      icon: Inbox,
      tone: 'total',
    },
    {
      key: 'Pending',
      label: 'Pending review',
      value: countsByStatus.Pending,
      meta: 'Awaiting admin decision',
      icon: Clock3,
      tone: 'pending',
    },
    {
      key: 'Approved',
      label: 'Approved',
      value: countsByStatus.Approved,
      meta: 'Cleared for dispatch',
      icon: ThumbsUp,
      tone: 'approved',
    },
    {
      key: 'In Progress',
      label: 'In progress',
      value: countsByStatus['In Progress'],
      meta: 'Active servicing / review',
      icon: Wrench,
      tone: 'progress',
    },
    {
      key: 'Completed',
      label: 'Completed',
      value: countsByStatus.Completed,
      meta: 'Verified and closed',
      icon: CheckCircle2,
      tone: 'completed',
    },
    {
      key: 'Rejected',
      label: 'Rejected',
      value: countsByStatus.Rejected,
      meta: 'With recorded reasons',
      icon: XCircle,
      tone: 'rejected',
    },
  ]

  const officeOptions = useMemo(
    () => [
      { value: 'All', label: 'All offices' },
      ...state.offices.map((office) => ({
        value: office.code,
        label: `${office.code} · ${office.shortName}`,
      })),
    ],
    [state.offices],
  )

  const columns: DataTableColumn<ServiceRequest>[] = [
    {
      key: 'ticket',
      header: 'Ticket & request',
      sortValue: (request) => request.ticketNumber,
      render: (request) => (
        <div className="request-cell">
          <div className="request-cell__top">
            <span className="request-cell__ticket">{request.ticketNumber}</span>
            <TypeBadge type={request.type} short />
            <span className="ops-ticket-meta">{request.ibrNumber}</span>
          </div>
          <p className="request-cell__summary">{request.summary}</p>
        </div>
      ),
    },
    {
      key: 'requester',
      header: 'Requester & office',
      sortValue: (request) => request.requesterName,
      width: '21%',
      render: (request) => (
        <div className="stacked-cell">
          <span className="stacked-cell__primary">{request.requesterName}</span>
          <span className="stacked-cell__secondary">
            {request.officeCode} · {request.officeName}
          </span>
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      sortValue: (request) => PRIORITIES.indexOf(request.priority),
      width: '104px',
      render: (request) => <PriorityBadge priority={request.priority} />,
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (request) => request.status,
      width: '146px',
      render: (request) => {
        const repairStage =
          request.type === 'Hardware Repair' ? getEffectiveRepairStatus(request) : null
        const showSubstage =
          repairStage === 'Awaiting Verification' || repairStage === 'Assigned'
        return (
          <div>
            <StatusBadge status={request.status} />
            {showSubstage ? <p className="ops-substage-hint">{repairStage}</p> : null}
          </div>
        )
      },
    },
    {
      key: 'assigned',
      header: 'Assigned',
      sortValue: (request) => getTechnician(request.assignedTechnicianId)?.name ?? 'zzz',
      width: '165px',
      render: (request) => {
        const tech = getTechnician(request.assignedTechnicianId)
        if (!tech) return <span className="ops-unassigned">Unassigned</span>
        return (
          <div className="ops-tech-cell">
            <Avatar initials={initialsOf(tech.name)} size={26} tone="slate" />
            <div className="ops-tech-cell__text">
              <span className="ops-tech-cell__name">{tech.name}</span>
              <span className="ops-tech-cell__meta">{tech.availability}</span>
            </div>
          </div>
        )
      },
    },
    {
      key: 'submitted',
      header: 'Submitted',
      sortValue: (request) => new Date(request.submittedAt).getTime(),
      width: '104px',
      render: (request) => (
        <div className="stacked-cell">
          <span className="stacked-cell__primary stacked-cell__primary--date">
            {formatDateShort(request.submittedAt)}
          </span>
          <span className="stacked-cell__secondary">{formatRelative(request.submittedAt)}</span>
        </div>
      ),
    },
    {
      key: 'actions',
      header: '',
      width: '48px',
      render: (request) => {
        const isRepair = request.type === 'Hardware Repair'
        const repairStage = isRepair ? getEffectiveRepairStatus(request) : null
        const isOpen =
          request.status !== 'Completed' &&
          request.status !== 'Rejected' &&
          request.status !== 'Cancelled'
        const canAssign =
          isRepair &&
          (repairStage === 'Approved' ||
            repairStage === 'Assigned' ||
            repairStage === 'In Progress')

        return (
          <div className="table__actions" onClick={(event) => event.stopPropagation()}>
            <Dropdown
              width={218}
              menuLabel={`Actions for ${request.ticketNumber}`}
              trigger={(props) => (
                <button
                  type="button"
                  className="row-action"
                  aria-label={`Actions for ${request.ticketNumber}`}
                  {...props}
                >
                  <MoreHorizontal size={17} />
                </button>
              )}
            >
              <DropdownItem icon={Eye} onClick={() => openRequest(request.id)}>
                View full details
              </DropdownItem>

              {request.status === 'Pending' ? (
                <>
                  <DropdownDivider />
                  <DropdownItem
                    icon={CheckCircle2}
                    onClick={() => setRowModal({ kind: 'approve', requestId: request.id })}
                  >
                    Approve request
                  </DropdownItem>
                  <DropdownItem
                    icon={XCircle}
                    danger
                    onClick={() => setRowModal({ kind: 'reject', requestId: request.id })}
                  >
                    Reject request
                  </DropdownItem>
                </>
              ) : null}

              {canAssign ? (
                <>
                  <DropdownDivider />
                  <DropdownItem
                    icon={UserPlus}
                    onClick={() => setRowModal({ kind: 'assign', requestId: request.id })}
                  >
                    {request.assignedTechnicianId ? 'Reassign technician' : 'Assign technician'}
                  </DropdownItem>
                </>
              ) : null}

              {isRepair && repairStage === 'Awaiting Verification' ? (
                <>
                  <DropdownDivider />
                  <DropdownItem
                    icon={ShieldCheck}
                    onClick={() => setRowModal({ kind: 'verify', requestId: request.id })}
                  >
                    Verify completion report
                  </DropdownItem>
                </>
              ) : null}

              <DropdownDivider />
              <DropdownItem
                icon={MessageSquarePlus}
                onClick={() => setRowModal({ kind: 'remark', requestId: request.id })}
              >
                Add admin remark
              </DropdownItem>
              {isOpen ? (
                <DropdownItem
                  icon={Flag}
                  onClick={() => setRowModal({ kind: 'priority', requestId: request.id })}
                >
                  Change priority
                </DropdownItem>
              ) : null}
              {isRepair ? (
                <DropdownItem icon={Wrench} onClick={() => navigate('/ticketing/repair-management')}>
                  Open in Repair Management
                </DropdownItem>
              ) : null}
              <DropdownItem icon={Copy} onClick={() => void copyTicket(request.ticketNumber)}>
                Copy ticket number
              </DropdownItem>

              {isOpen && request.status !== 'Pending' ? (
                <>
                  <DropdownDivider />
                  <DropdownItem
                    icon={Ban}
                    danger
                    onClick={() => setRowModal({ kind: 'cancel', requestId: request.id })}
                  >
                    Cancel request
                  </DropdownItem>
                </>
              ) : null}
            </Dropdown>
          </div>
        )
      },
    },
  ]

  return (
    <div className="ops-page">
      <PageHeader
        eyebrow="Operations"
        title="Service Requests"
        description="Centralized administrative queue for incoming hardware repair, CCTV review and equipment borrowing requests across City Government offices."
        meta={
          <span className="page-meta">
            <span className="live-indicator" aria-hidden="true" />
            {state.requests.length} total records · {state.requests.filter((r) => r.status === 'Pending').length}{' '}
            pending review · Updated {formatTime(NOW)}
          </span>
        }
        actions={
          <div className="ops-header-actions">
            <Button icon={Plus} onClick={() => setCreateOpen(true)}>
              Log service request
            </Button>
            <IconButton
              icon={RefreshCw}
              label={refreshing ? 'Refreshing requests' : 'Refresh requests'}
              variant="bordered"
              onClick={handleRefresh}
              disabled={refreshing}
              className={refreshing ? 'is-spinning' : undefined}
            />
          </div>
        }
      />

      <section className="stats-grid" aria-label="Service request summary">
        {statItems.map((item) => {
          const Icon = item.icon
          const selected = statusFilter === item.key
          return (
            <button
              key={item.key}
              type="button"
              className={cx('stat-card', `stat-card--${item.tone}`, selected && 'is-selected')}
              onClick={() => handleStatusChange(selected && item.key !== 'All' ? 'All' : item.key)}
            >
              <div className="stat-card__head">
                <span className="stat-card__label">{item.label}</span>
                <span className="stat-card__icon" aria-hidden="true">
                  <Icon size={17} strokeWidth={1.9} />
                </span>
              </div>
              <p className="stat-card__value">{item.value}</p>
              <p className="stat-card__meta">{item.meta}</p>
            </button>
          )
        })}
      </section>

      <Card>
        <CardHeader
          title="All service requests"
          subtitle="Click any row to inspect the complete ICT/ITSD form details, administrative remarks, and request history."
          count={visibleRequests.length}
        />

        <div className="ops-toolbar">
          <div className="ops-toolbar__tabs">
            <Tabs
              items={[
                { id: 'All', label: 'All', count: baseFiltered.length },
                { id: 'Pending', label: 'Pending', count: countsByStatus.Pending },
                { id: 'Approved', label: 'Approved', count: countsByStatus.Approved },
                { id: 'In Progress', label: 'In Progress', count: countsByStatus['In Progress'] },
                { id: 'Completed', label: 'Completed', count: countsByStatus.Completed },
                { id: 'Rejected', label: 'Rejected', count: countsByStatus.Rejected },
                { id: 'Cancelled', label: 'Cancelled', count: countsByStatus.Cancelled },
              ]}
              activeId={statusFilter}
              onChange={(id) => handleStatusChange(id as RequestStatus | 'All')}
              ariaLabel="Filter requests by status"
            />
          </div>

          <div className="ops-toolbar__filters">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search ticket #, IBR #, requester, equipment…"
              compact
              aria-label="Search service requests"
              className="ops-toolbar__search"
            />
            <FilterSelect
              value={typeFilter}
              options={[
                { value: 'All', label: 'All service types' },
                ...SERVICE_TYPES.map((t) => ({ value: t, label: t })),
              ]}
              onChange={handleTypeChange}
              ariaLabel="Filter by service type"
              icon={<Layers size={14} />}
              compact
              className="ops-toolbar__select--wide"
            />
            <FilterSelect
              value={officeFilter}
              options={officeOptions}
              onChange={setOfficeFilter}
              ariaLabel="Filter by office"
              icon={<Building2 size={14} />}
              compact
              className="ops-toolbar__select--wide"
            />
            <FilterSelect
              value={priorityFilter}
              options={[
                { value: 'All', label: 'All priorities' },
                ...PRIORITIES.map((p) => ({ value: p, label: p })),
              ]}
              onChange={setPriorityFilter}
              ariaLabel="Filter by priority"
              icon={<Flag size={14} />}
              compact
              className="ops-toolbar__select"
            />
            <FilterSelect
              value={dateFilter}
              options={DATE_OPTIONS}
              onChange={setDateFilter}
              ariaLabel="Filter by submission date"
              icon={<CalendarDays size={14} />}
              compact
              className="ops-toolbar__select"
            />
            {dateFilter === 'custom' ? (
              <div className="ops-date-range">
                <input
                  type="date"
                  className="ops-date-input"
                  value={dateFrom}
                  onChange={(event) => setDateFrom(event.target.value)}
                  aria-label="Submitted from date"
                />
                <span className="ops-date-range__sep">to</span>
                <input
                  type="date"
                  className="ops-date-input"
                  value={dateTo}
                  onChange={(event) => setDateTo(event.target.value)}
                  aria-label="Submitted to date"
                />
              </div>
            ) : null}
          </div>
        </div>

        {hasFilters ? (
          <div className="ops-active-filters">
            <div className="ops-active-filters__chips">
              {statusFilter !== 'All' ? (
                <span className="ops-chip">
                  Status: {statusFilter}
                  <button
                    type="button"
                    aria-label="Remove status filter"
                    onClick={() => handleStatusChange('All')}
                  >
                    <X size={12} />
                  </button>
                </span>
              ) : null}
              {typeFilter !== 'All' ? (
                <span className="ops-chip">
                  Type: {typeFilter}
                  <button
                    type="button"
                    aria-label="Remove type filter"
                    onClick={() => handleTypeChange('All')}
                  >
                    <X size={12} />
                  </button>
                </span>
              ) : null}
              {officeFilter !== 'All' ? (
                <span className="ops-chip">
                  Office: {officeFilter}
                  <button
                    type="button"
                    aria-label="Remove office filter"
                    onClick={() => setOfficeFilter('All')}
                  >
                    <X size={12} />
                  </button>
                </span>
              ) : null}
              {priorityFilter !== 'All' ? (
                <span className="ops-chip">
                  Priority: {priorityFilter}
                  <button
                    type="button"
                    aria-label="Remove priority filter"
                    onClick={() => setPriorityFilter('All')}
                  >
                    <X size={12} />
                  </button>
                </span>
              ) : null}
              {dateFilter !== 'all' ? (
                <span className="ops-chip">
                  Date: {DATE_OPTIONS.find((d) => d.value === dateFilter)?.label}
                  <button
                    type="button"
                    aria-label="Remove date filter"
                    onClick={() => {
                      setDateFilter('all')
                      setDateFrom('')
                      setDateTo('')
                    }}
                  >
                    <X size={12} />
                  </button>
                </span>
              ) : null}
              {search.trim() ? (
                <span className="ops-chip">
                  Search: “{search.trim()}”
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearch('')}
                  >
                    <X size={12} />
                  </button>
                </span>
              ) : null}
            </div>
            <button type="button" className="ops-clear-btn" onClick={resetAllFilters}>
              Clear all filters
            </button>
          </div>
        ) : null}

        <CardBody padded={false}>
          <DataTable
            data={visibleRequests}
            columns={columns}
            rowKey={(request) => request.id}
            pageSize={10}
            loading={refreshing}
            onRowClick={(request) => openRequest(request.id)}
            initialSort={{ key: 'submitted', direction: 'desc' }}
            emptyTitle={
              hasFilters ? 'No service requests match your filters' : 'No service requests found'
            }
            emptyDescription={
              hasFilters
                ? 'Adjust or clear one or more filters to view other ITSD service requests.'
                : 'Log a new service request to start tracking office transactions.'
            }
            emptyAction={
              hasFilters ? (
                <Button variant="secondary" size="sm" onClick={resetAllFilters}>
                  Reset filters
                </Button>
              ) : (
                <Button size="sm" icon={Plus} onClick={() => setCreateOpen(true)}>
                  Log service request
                </Button>
              )
            }
            paginationLabel="requests"
            rowsLabel="Service requests table"
          />
        </CardBody>
      </Card>

      <CreateRequestModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(id) => openRequest(id)}
      />

      <ApproveRequestDialog
        request={activeRequestForModal}
        open={rowModal?.kind === 'approve'}
        onClose={() => setRowModal(null)}
      />
      <RejectRequestDialog
        request={activeRequestForModal}
        open={rowModal?.kind === 'reject'}
        onClose={() => setRowModal(null)}
      />
      <CancelRequestDialog
        request={activeRequestForModal}
        open={rowModal?.kind === 'cancel'}
        onClose={() => setRowModal(null)}
      />
      <AddRemarkDialog
        request={activeRequestForModal}
        open={rowModal?.kind === 'remark'}
        onClose={() => setRowModal(null)}
      />
      <UpdatePriorityDialog
        request={activeRequestForModal}
        open={rowModal?.kind === 'priority'}
        onClose={() => setRowModal(null)}
      />
      <AssignTechnicianModal
        request={activeRequestForModal}
        open={rowModal?.kind === 'assign'}
        onClose={() => setRowModal(null)}
      />
      <VerifyRepairModal
        request={activeRequestForModal}
        open={rowModal?.kind === 'verify'}
        onClose={() => setRowModal(null)}
      />
    </div>
  )
}
