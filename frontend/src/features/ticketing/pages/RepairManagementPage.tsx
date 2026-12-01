import { useMemo, useState } from 'react'
import {
  Ban,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Copy,
  Eye,
  Filter,
  Flag,
  HardHat,
  MessageSquarePlus,
  MoreHorizontal,
  Play,
  Plus,
  RefreshCw,
  ShieldCheck,
  ThumbsUp,
  UserCheck,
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
import { getTechnicianWorkload } from '../data/selectors'
import {
  PRIORITIES,
  REPAIR_STATUSES,
  type Priority,
  type RepairStatus,
  type ServiceRequest,
} from '../data/types'
import { cx } from '../lib/cx'
import { Avatar } from '../components/ui/Avatar'
import { AvailabilityBadge, PriorityBadge, RepairStatusBadge } from '../components/ui/Badge'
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
import { CompletionReportModal } from '../components/repairs/CompletionReportModal'
import { VerifyRepairModal } from '../components/repairs/VerifyRepairModal'

type QueueTab = 'all' | 'needs-action' | 'active' | 'verification' | 'completed' | 'closed'
type RepairModalState =
  | {
      kind: 'approve' | 'reject' | 'cancel' | 'remark' | 'priority' | 'assign' | 'report' | 'verify'
      requestId: string
    }
  | null

export function RepairManagementPage() {
  const { state, startRepairWork } = useAppData()
  const { openRequest } = useRequestDrawer()
  const { pushToast } = useToast()

  const [tab, setTab] = useState<QueueTab>('all')
  const [stageFilter, setStageFilter] = useState<RepairStatus | 'All'>('All')
  const [techFilter, setTechFilter] = useState<string>('All')
  const [officeFilter, setOfficeFilter] = useState<string>('All')
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'All'>('All')
  const [search, setSearch] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [modal, setModal] = useState<RepairModalState>(null)

  const allRepairs = useMemo(
    () => state.requests.filter((request) => request.type === 'Hardware Repair'),
    [state.requests],
  )

  const stageCounts = useMemo(() => {
    const counts: Record<RepairStatus, number> = {
      'Pending Review': 0,
      Approved: 0,
      Assigned: 0,
      'In Progress': 0,
      'Awaiting Verification': 0,
      Completed: 0,
      Rejected: 0,
      Cancelled: 0,
    }
    allRepairs.forEach((repair) => {
      counts[getEffectiveRepairStatus(repair)] += 1
    })
    return counts
  }, [allRepairs])

  const tabCounts = useMemo(
    () => ({
      all: allRepairs.length,
      needsAction:
        stageCounts['Pending Review'] + stageCounts.Approved + stageCounts['Awaiting Verification'],
      active: stageCounts.Assigned + stageCounts['In Progress'],
      verification: stageCounts['Awaiting Verification'],
      completed: stageCounts.Completed,
      closed: stageCounts.Rejected + stageCounts.Cancelled,
    }),
    [allRepairs.length, stageCounts],
  )

  const visibleRepairs = useMemo(() => {
    const needle = search.trim().toLowerCase()
    return allRepairs.filter((repair) => {
      const stage = getEffectiveRepairStatus(repair)

      if (tab === 'needs-action') {
        if (stage !== 'Pending Review' && stage !== 'Approved' && stage !== 'Awaiting Verification') {
          return false
        }
      } else if (tab === 'active') {
        if (stage !== 'Assigned' && stage !== 'In Progress') return false
      } else if (tab === 'verification') {
        if (stage !== 'Awaiting Verification') return false
      } else if (tab === 'completed') {
        if (stage !== 'Completed') return false
      } else if (tab === 'closed') {
        if (stage !== 'Rejected' && stage !== 'Cancelled') return false
      }

      if (stageFilter !== 'All' && stage !== stageFilter) return false
      if (techFilter === 'unassigned' && repair.assignedTechnicianId) return false
      if (techFilter !== 'All' && techFilter !== 'unassigned' && repair.assignedTechnicianId !== techFilter) {
        return false
      }
      if (officeFilter !== 'All' && repair.officeCode !== officeFilter) return false
      if (priorityFilter !== 'All' && repair.priority !== priorityFilter) return false

      if (needle) {
        const techName = getTechnician(repair.assignedTechnicianId)?.name ?? ''
        const hay = [
          repair.ticketNumber,
          repair.ibrNumber,
          repair.requesterName,
          repair.officeName,
          repair.officeCode,
          repair.summary,
          repair.equipment ?? '',
          techName,
          stage,
        ]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(needle)) return false
      }

      return true
    })
  }, [allRepairs, tab, stageFilter, techFilter, officeFilter, priorityFilter, search])

  const workloadRows = useMemo(
    () => getTechnicianWorkload(state.requests, state.technicians),
    [state.requests, state.technicians],
  )

  const activeRepairForModal = useMemo(
    () => (modal ? state.requests.find((item) => item.id === modal.requestId) ?? null : null),
    [modal, state.requests],
  )

  const hasFilters =
    tab !== 'all' ||
    stageFilter !== 'All' ||
    techFilter !== 'All' ||
    officeFilter !== 'All' ||
    priorityFilter !== 'All' ||
    search.trim().length > 0

  function resetFilters() {
    setTab('all')
    setStageFilter('All')
    setTechFilter('All')
    setOfficeFilter('All')
    setPriorityFilter('All')
    setSearch('')
  }

  function handleSelectPipelineStage(stage: RepairStatus) {
    if (stageFilter === stage) {
      setStageFilter('All')
    } else {
      setTab('all')
      setStageFilter(stage)
    }
  }

  function handleStartWork(repair: ServiceRequest) {
    startRepairWork(repair.id)
    pushToast({
      title: 'Repair moved to In Progress',
      description: `${repair.ticketNumber} servicing has started. Logged in request history.`,
      variant: 'success',
    })
  }

  function handleRefresh() {
    if (refreshing) return
    setRefreshing(true)
    window.setTimeout(() => {
      setRefreshing(false)
      pushToast({
        title: 'Repair queue refreshed',
        description: `${allRepairs.length} hardware repair records synchronized.`,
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

  const pipelineCards: {
    stage: RepairStatus
    label: string
    count: number
    meta: string
    tone: string
    icon: typeof Clock3
  }[] = [
    {
      stage: 'Pending Review',
      label: 'Pending review',
      count: stageCounts['Pending Review'],
      meta: 'Awaiting approval',
      tone: 'pending',
      icon: Clock3,
    },
    {
      stage: 'Approved',
      label: 'Ready to assign',
      count: stageCounts.Approved,
      meta: 'Needs technician',
      tone: 'approved',
      icon: ThumbsUp,
    },
    {
      stage: 'Assigned',
      label: 'Assigned',
      count: stageCounts.Assigned,
      meta: 'Awaiting diagnostics',
      tone: 'assigned',
      icon: UserCheck,
    },
    {
      stage: 'In Progress',
      label: 'In progress',
      count: stageCounts['In Progress'],
      meta: 'Active servicing',
      tone: 'progress',
      icon: Wrench,
    },
    {
      stage: 'Awaiting Verification',
      label: 'Awaiting verification',
      count: stageCounts['Awaiting Verification'],
      meta: 'Review reports',
      tone: 'verification',
      icon: ShieldCheck,
    },
    {
      stage: 'Completed',
      label: 'Verified & closed',
      count: stageCounts.Completed,
      meta: 'Admin verified',
      tone: 'completed',
      icon: CheckCircle2,
    },
  ]

  const techOptions = useMemo(
    () => [
      { value: 'All', label: 'All technicians' },
      { value: 'unassigned', label: 'Unassigned only' },
      ...state.technicians.map((tech) => ({ value: tech.id, label: tech.name })),
    ],
    [state.technicians],
  )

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
      header: 'Ticket & equipment',
      sortValue: (repair) => repair.ticketNumber,
      render: (repair) => (
        <div className="request-cell">
          <div className="request-cell__top">
            <span className="request-cell__ticket">{repair.ticketNumber}</span>
            <span className="ops-ticket-meta">{repair.ibrNumber}</span>
          </div>
          <p className="request-cell__summary">{repair.summary}</p>
          <div className="ops-equipment-tag">
            <span>{repair.equipment ?? 'Hardware unit'}</span>
            {repair.powerCord ? (
              <span className="ops-equipment-tag__pill">
                Cord: {repair.powerCord === 'Available' ? 'Yes' : 'No'}
              </span>
            ) : null}
          </div>
        </div>
      ),
    },
    {
      key: 'requester',
      header: 'Requester & office',
      sortValue: (repair) => repair.requesterName,
      width: '19%',
      render: (repair) => (
        <div className="stacked-cell">
          <span className="stacked-cell__primary">{repair.requesterName}</span>
          <span className="stacked-cell__secondary">
            {repair.officeCode} · {repair.officeName}
          </span>
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      sortValue: (repair) => PRIORITIES.indexOf(repair.priority),
      width: '96px',
      render: (repair) => <PriorityBadge priority={repair.priority} />,
    },
    {
      key: 'status',
      header: 'Repair status',
      sortValue: (repair) => REPAIR_STATUSES.indexOf(getEffectiveRepairStatus(repair)),
      width: '164px',
      render: (repair) => <RepairStatusBadge status={getEffectiveRepairStatus(repair)} />,
    },
    {
      key: 'technician',
      header: 'Assigned technician',
      sortValue: (repair) => getTechnician(repair.assignedTechnicianId)?.name ?? 'zzz',
      width: '175px',
      render: (repair) => {
        const tech = getTechnician(repair.assignedTechnicianId)
        const stage = getEffectiveRepairStatus(repair)
        if (!tech) {
          return stage === 'Approved' ? (
            <Button
              variant="secondary"
              size="sm"
              icon={UserPlus}
              onClick={(event) => {
                event.stopPropagation()
                setModal({ kind: 'assign', requestId: repair.id })
              }}
            >
              Assign
            </Button>
          ) : (
            <span className="ops-unassigned">Unassigned</span>
          )
        }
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
      key: 'updated',
      header: 'Updated',
      sortValue: (repair) => new Date(repair.updatedAt).getTime(),
      width: '96px',
      render: (repair) => (
        <div className="stacked-cell">
          <span className="stacked-cell__primary stacked-cell__primary--date">
            {formatDateShort(repair.updatedAt)}
          </span>
          <span className="stacked-cell__secondary">{formatRelative(repair.updatedAt)}</span>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      width: '148px',
      render: (repair) => {
        const stage = getEffectiveRepairStatus(repair)
        const isClosed = stage === 'Completed' || stage === 'Rejected' || stage === 'Cancelled'
        const canReassign =
          stage === 'Assigned' || stage === 'In Progress' || stage === 'Awaiting Verification'

        return (
          <div className="ops-inline-actions" onClick={(event) => event.stopPropagation()}>
            {stage === 'Pending Review' ? (
              <Button
                variant="secondary"
                size="sm"
                icon={CheckCircle2}
                onClick={() => setModal({ kind: 'approve', requestId: repair.id })}
              >
                Approve
              </Button>
            ) : stage === 'Approved' ? (
              <Button
                size="sm"
                icon={UserPlus}
                onClick={() => setModal({ kind: 'assign', requestId: repair.id })}
              >
                Assign
              </Button>
            ) : stage === 'Assigned' ? (
              <Button
                variant="secondary"
                size="sm"
                icon={Play}
                onClick={() => handleStartWork(repair)}
              >
                Start
              </Button>
            ) : stage === 'In Progress' ? (
              <Button
                variant="secondary"
                size="sm"
                icon={ClipboardCheck}
                onClick={() => setModal({ kind: 'report', requestId: repair.id })}
              >
                Report
              </Button>
            ) : stage === 'Awaiting Verification' ? (
              <Button
                size="sm"
                icon={ShieldCheck}
                onClick={() => setModal({ kind: 'verify', requestId: repair.id })}
              >
                Verify
              </Button>
            ) : null}

            <Dropdown
              width={215}
              menuLabel={`Repair actions for ${repair.ticketNumber}`}
              trigger={(props) => (
                <button
                  type="button"
                  className="row-action"
                  aria-label={`More actions for ${repair.ticketNumber}`}
                  {...props}
                >
                  <MoreHorizontal size={17} />
                </button>
              )}
            >
              <DropdownItem icon={Eye} onClick={() => openRequest(repair.id)}>
                View repair details
              </DropdownItem>

              {stage === 'Pending Review' ? (
                <>
                  <DropdownDivider />
                  <DropdownItem
                    icon={CheckCircle2}
                    onClick={() => setModal({ kind: 'approve', requestId: repair.id })}
                  >
                    Approve repair request
                  </DropdownItem>
                  <DropdownItem
                    icon={XCircle}
                    danger
                    onClick={() => setModal({ kind: 'reject', requestId: repair.id })}
                  >
                    Reject repair request
                  </DropdownItem>
                </>
              ) : null}

              {stage === 'Approved' ? (
                <>
                  <DropdownDivider />
                  <DropdownItem
                    icon={UserPlus}
                    onClick={() => setModal({ kind: 'assign', requestId: repair.id })}
                  >
                    Assign technician
                  </DropdownItem>
                </>
              ) : null}

              {canReassign ? (
                <>
                  <DropdownDivider />
                  <DropdownItem
                    icon={UserPlus}
                    onClick={() => setModal({ kind: 'assign', requestId: repair.id })}
                  >
                    Reassign technician
                  </DropdownItem>
                </>
              ) : null}

              {stage === 'Assigned' ? (
                <DropdownItem icon={Play} onClick={() => handleStartWork(repair)}>
                  Mark work in progress
                </DropdownItem>
              ) : null}

              {stage === 'In Progress' || stage === 'Awaiting Verification' ? (
                <DropdownItem
                  icon={Wrench}
                  onClick={() => setModal({ kind: 'report', requestId: repair.id })}
                >
                  {repair.diagnosis ? 'Update completion report' : 'Log completion report'}
                </DropdownItem>
              ) : null}

              {stage === 'Awaiting Verification' ? (
                <DropdownItem
                  icon={ShieldCheck}
                  onClick={() => setModal({ kind: 'verify', requestId: repair.id })}
                >
                  Verify &amp; close repair
                </DropdownItem>
              ) : null}

              <DropdownDivider />
              <DropdownItem
                icon={MessageSquarePlus}
                onClick={() => setModal({ kind: 'remark', requestId: repair.id })}
              >
                Add admin remark
              </DropdownItem>
              {!isClosed ? (
                <DropdownItem
                  icon={Flag}
                  onClick={() => setModal({ kind: 'priority', requestId: repair.id })}
                >
                  Change priority
                </DropdownItem>
              ) : null}
              <DropdownItem icon={Copy} onClick={() => void copyTicket(repair.ticketNumber)}>
                Copy ticket number
              </DropdownItem>

              {!isClosed && stage !== 'Pending Review' ? (
                <>
                  <DropdownDivider />
                  <DropdownItem
                    icon={Ban}
                    danger
                    onClick={() => setModal({ kind: 'cancel', requestId: repair.id })}
                  >
                    Cancel repair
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
        title="Repair Management"
        description="End-to-end hardware repair workflow — review incoming tickets, assign technicians with workload visibility, record completion reports, and verify completed repairs before closure."
        meta={
          <span className="page-meta">
            <span className="live-indicator" aria-hidden="true" />
            {tabCounts.active} active repairs · {stageCounts['Awaiting Verification']} awaiting
            verification · {stageCounts.Approved} ready to assign · Updated {formatTime(NOW)}
          </span>
        }
        actions={
          <div className="ops-header-actions">
            <Button icon={Plus} onClick={() => setCreateOpen(true)}>
              Log repair request
            </Button>
            <IconButton
              icon={RefreshCw}
              label={refreshing ? 'Refreshing repairs' : 'Refresh repairs'}
              variant="bordered"
              onClick={handleRefresh}
              disabled={refreshing}
              className={refreshing ? 'is-spinning' : undefined}
            />
          </div>
        }
      />

      <section className="stats-grid" aria-label="Repair workflow stages">
        {pipelineCards.map((item) => {
          const Icon = item.icon
          const selected = stageFilter === item.stage
          return (
            <button
              key={item.stage}
              type="button"
              className={cx('stat-card', `stat-card--${item.tone}`, selected && 'is-selected')}
              onClick={() => handleSelectPipelineStage(item.stage)}
            >
              <div className="stat-card__head">
                <span className="stat-card__label">{item.label}</span>
                <span className="stat-card__icon" aria-hidden="true">
                  <Icon size={17} strokeWidth={1.9} />
                </span>
              </div>
              <p className="stat-card__value">{item.count}</p>
              <p className="stat-card__meta">{item.meta}</p>
            </button>
          )
        })}
      </section>

      {stageCounts['Awaiting Verification'] > 0 ? (
        <div className="ops-banner" role="region" aria-label="Pending repair verifications">
          <div className="ops-banner__left">
            <span className="ops-banner__icon" aria-hidden="true">
              <ShieldCheck size={18} strokeWidth={2} />
            </span>
            <div>
              <p className="ops-banner__title">
                {stageCounts['Awaiting Verification']} technician completion{' '}
                {stageCounts['Awaiting Verification'] === 1 ? 'report awaits' : 'reports await'}{' '}
                administrative verification
              </p>
              <p className="ops-banner__text">
                Repairs cannot be closed until an ITSD administrator verifies the diagnosis, actions
                performed, and parts replaced.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            onClick={() => {
              setTab('verification')
              setStageFilter('All')
            }}
          >
            Review pending verifications
          </Button>
        </div>
      ) : null}

      <Card>
        <CardHeader
          title="Hardware repair queue"
          subtitle="Follows the 8-stage ITSD repair lifecycle. Every assignment, reassignment, and verification is written to the audit trail."
          icon={<Wrench size={17} />}
          count={visibleRepairs.length}
        />

        <div className="ops-toolbar">
          <div className="ops-toolbar__tabs">
            <Tabs
              items={[
                { id: 'all', label: 'All repairs', count: tabCounts.all },
                { id: 'needs-action', label: 'Needs action', count: tabCounts.needsAction },
                { id: 'active', label: 'Active work', count: tabCounts.active },
                { id: 'verification', label: 'Awaiting verification', count: tabCounts.verification },
                { id: 'completed', label: 'Completed', count: tabCounts.completed },
                { id: 'closed', label: 'Rejected / Cancelled', count: tabCounts.closed },
              ]}
              activeId={tab}
              onChange={(id) => {
                setTab(id as QueueTab)
                setStageFilter('All')
              }}
              ariaLabel="Repair queue views"
            />
          </div>

          <div className="ops-toolbar__filters">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search ticket #, equipment, requester, technician…"
              compact
              aria-label="Search repair requests"
              className="ops-toolbar__search"
            />
            <FilterSelect
              value={stageFilter}
              options={[
                { value: 'All', label: 'All repair statuses' },
                ...REPAIR_STATUSES.map((s) => ({ value: s, label: s })),
              ]}
              onChange={setStageFilter}
              ariaLabel="Filter by repair status"
              icon={<Filter size={14} />}
              compact
              className="ops-toolbar__select--wide"
            />
            <FilterSelect
              value={techFilter}
              options={techOptions}
              onChange={setTechFilter}
              ariaLabel="Filter by assigned technician"
              icon={<HardHat size={14} />}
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
          </div>
        </div>

        {hasFilters ? (
          <div className="ops-active-filters">
            <div className="ops-active-filters__chips">
              {tab !== 'all' ? (
                <span className="ops-chip">
                  View: {tab.replace('-', ' ')}
                  <button type="button" aria-label="Clear view filter" onClick={() => setTab('all')}>
                    <X size={12} />
                  </button>
                </span>
              ) : null}
              {stageFilter !== 'All' ? (
                <span className="ops-chip">
                  Stage: {stageFilter}
                  <button
                    type="button"
                    aria-label="Remove stage filter"
                    onClick={() => setStageFilter('All')}
                  >
                    <X size={12} />
                  </button>
                </span>
              ) : null}
              {techFilter !== 'All' ? (
                <span className="ops-chip">
                  Technician:{' '}
                  {techFilter === 'unassigned'
                    ? 'Unassigned'
                    : getTechnician(techFilter)?.name ?? techFilter}
                  <button
                    type="button"
                    aria-label="Remove technician filter"
                    onClick={() => setTechFilter('All')}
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
              {search.trim() ? (
                <span className="ops-chip">
                  Search: “{search.trim()}”
                  <button type="button" aria-label="Clear search" onClick={() => setSearch('')}>
                    <X size={12} />
                  </button>
                </span>
              ) : null}
            </div>
            <button type="button" className="ops-clear-btn" onClick={resetFilters}>
              Clear all filters
            </button>
          </div>
        ) : null}

        <CardBody padded={false}>
          <DataTable
            data={visibleRepairs}
            columns={columns}
            rowKey={(repair) => repair.id}
            pageSize={8}
            loading={refreshing}
            onRowClick={(repair) => openRequest(repair.id)}
            initialSort={{ key: 'updated', direction: 'desc' }}
            emptyTitle={
              hasFilters ? 'No repair tickets match your filters' : 'No hardware repair tickets'
            }
            emptyDescription={
              hasFilters
                ? 'Clear or adjust filters to inspect other tickets in the repair queue.'
                : 'Log a hardware repair request to start tracking servicing and verification.'
            }
            emptyAction={
              hasFilters ? (
                <Button variant="secondary" size="sm" onClick={resetFilters}>
                  Reset filters
                </Button>
              ) : (
                <Button size="sm" icon={Plus} onClick={() => setCreateOpen(true)}>
                  Log repair request
                </Button>
              )
            }
            paginationLabel="repairs"
            rowsLabel="Hardware repair queue"
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Technician workload & assignment availability"
          subtitle="Select any technician to filter the repair queue by their assigned tickets."
          icon={<HardHat size={17} />}
          count={workloadRows.length}
          actions={
            techFilter !== 'All' ? (
              <Button variant="ghost" size="sm" onClick={() => setTechFilter('All')}>
                Show all technicians
              </Button>
            ) : undefined
          }
        />
        <CardBody>
          <div className="tech-roster-grid">
            {workloadRows.map((row) => {
              const { technician, active, pending, inProgress, completed, utilization } = row
              const isSelected = techFilter === technician.id
              return (
                <button
                  key={technician.id}
                  type="button"
                  className={cx('tech-roster-card', isSelected && 'is-active')}
                  onClick={() => setTechFilter(isSelected ? 'All' : technician.id)}
                >
                  <div className="tech-roster-card__top">
                    <div className="tech-roster-card__person">
                      <Avatar
                        initials={initialsOf(technician.name)}
                        size={34}
                        tone={isSelected ? 'navy' : 'slate'}
                      />
                      <div style={{ minWidth: 0 }}>
                        <p className="tech-roster-card__name">{technician.name}</p>
                        <p className="tech-roster-card__pos">{technician.position}</p>
                      </div>
                    </div>
                    <AvailabilityBadge availability={technician.availability} />
                  </div>

                  <div className="tech-roster-card__bar-wrap">
                    <div className="tech-roster-card__bar-labels">
                      <span>Current workload</span>
                      <strong>
                        {active} / {technician.capacity} tickets ({utilization}%)
                      </strong>
                    </div>
                    <div className="tech-bar" aria-hidden="true">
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

                  <div className="tech-roster-card__stats">
                    <span>
                      <strong>{pending}</strong> assigned
                    </span>
                    <span>
                      <strong>{inProgress}</strong> in progress
                    </span>
                    <span>
                      <strong>{completed}</strong> completed
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </CardBody>
      </Card>

      <CreateRequestModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        defaultType="Hardware Repair"
        lockType
        onCreated={(id) => openRequest(id)}
      />

      <ApproveRequestDialog
        request={activeRepairForModal}
        open={modal?.kind === 'approve'}
        onClose={() => setModal(null)}
      />
      <RejectRequestDialog
        request={activeRepairForModal}
        open={modal?.kind === 'reject'}
        onClose={() => setModal(null)}
      />
      <CancelRequestDialog
        request={activeRepairForModal}
        open={modal?.kind === 'cancel'}
        onClose={() => setModal(null)}
      />
      <AddRemarkDialog
        request={activeRepairForModal}
        open={modal?.kind === 'remark'}
        onClose={() => setModal(null)}
      />
      <UpdatePriorityDialog
        request={activeRepairForModal}
        open={modal?.kind === 'priority'}
        onClose={() => setModal(null)}
      />
      <AssignTechnicianModal
        request={activeRepairForModal}
        open={modal?.kind === 'assign'}
        onClose={() => setModal(null)}
      />
      <CompletionReportModal
        request={activeRepairForModal}
        open={modal?.kind === 'report'}
        onClose={() => setModal(null)}
      />
      <VerifyRepairModal
        request={activeRepairForModal}
        open={modal?.kind === 'verify'}
        onClose={() => setModal(null)}
      />
    </div>
  )
}
