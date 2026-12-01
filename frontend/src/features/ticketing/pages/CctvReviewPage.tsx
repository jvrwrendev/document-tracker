import { useMemo, useState } from 'react'
import {
  Ban,
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Copy,
  Eye,
  EyeOff,
  Filter,
  Lock,
  MessageSquarePlus,
  MoreHorizontal,
  Play,
  Plus,
  RefreshCw,
  ShieldCheck,
  ThumbsUp,
  Video,
  X,
  XCircle,
} from 'lucide-react'
import { getEffectiveCctvStatus, useAppData } from '../context/AppDataContext'
import { useRequestDrawer } from '../context/RequestDrawerContext'
import { useToast } from '../context/ToastContext'
import { formatDate, formatDateShort, formatRelative, formatTime, initialsOf, NOW } from '../data/format'
import { getTechnician } from '../data/mockData'
import { CCTV_STATUSES, type CctvStatus, type ServiceRequest } from '../data/types'
import { cx } from '../lib/cx'
import { Avatar } from '../components/ui/Avatar'
import { CctvStatusBadge, PriorityBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Callout } from '../components/ui/Callout'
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
} from '../components/requests/RequestActionDialogs'
import { ScheduleCctvModal } from '../components/cctv/ScheduleCctvModal'
import { CctvAcknowledgmentModal } from '../components/cctv/CctvAcknowledgmentModal'

type CctvTab = 'all' | 'pending' | 'scheduled' | 'active' | 'completed' | 'closed'
type CctvModalState =
  | { kind: 'approve' | 'reject' | 'cancel' | 'remark' | 'schedule' | 'acknowledge'; requestId: string }
  | null

export function CctvReviewPage() {
  const { state, startCctvReview, logCctvPrivacyAccess } = useAppData()
  const { openRequest } = useRequestDrawer()
  const { pushToast } = useToast()

  const [tab, setTab] = useState<CctvTab>('all')
  const [stageFilter, setStageFilter] = useState<CctvStatus | 'All'>('All')
  const [officeFilter, setOfficeFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [revealSensitive, setRevealSensitive] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [modal, setModal] = useState<CctvModalState>(null)

  const allCctv = useMemo(
    () => state.requests.filter((request) => request.type === 'CCTV Review'),
    [state.requests],
  )

  const stageCounts = useMemo(() => {
    const counts: Record<CctvStatus, number> = {
      'Pending Review': 0,
      Approved: 0,
      Scheduled: 0,
      'In Review': 0,
      'Awaiting Verification': 0,
      Completed: 0,
      Rejected: 0,
      Cancelled: 0,
    }
    allCctv.forEach((req) => {
      counts[getEffectiveCctvStatus(req)] += 1
    })
    return counts
  }, [allCctv])

  const visibleCctv = useMemo(() => {
    const needle = search.trim().toLowerCase()
    return allCctv.filter((req) => {
      const stage = getEffectiveCctvStatus(req)
      if (tab === 'pending' && stage !== 'Pending Review' && stage !== 'Approved') return false
      if (tab === 'scheduled' && stage !== 'Scheduled') return false
      if (tab === 'active' && stage !== 'In Review' && stage !== 'Awaiting Verification') return false
      if (tab === 'completed' && stage !== 'Completed') return false
      if (tab === 'closed' && stage !== 'Rejected' && stage !== 'Cancelled') return false
      if (stageFilter !== 'All' && stage !== stageFilter) return false
      if (officeFilter !== 'All' && req.officeCode !== officeFilter) return false
      if (needle) {
        const hay = [
          req.ticketNumber,
          req.ibrNumber,
          req.requesterName,
          req.officeName,
          req.officeCode,
          req.summary,
          req.cctvLocation ?? '',
          req.cameraId ?? '',
        ]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(needle)) return false
      }
      return true
    })
  }, [allCctv, tab, stageFilter, officeFilter, search])

  const activeForModal = useMemo(
    () => (modal ? state.requests.find((r) => r.id === modal.requestId) ?? null : null),
    [modal, state.requests],
  )

  const hasFilters =
    tab !== 'all' || stageFilter !== 'All' || officeFilter !== 'All' || search.trim().length > 0

  function resetFilters() {
    setTab('all')
    setStageFilter('All')
    setOfficeFilter('All')
    setSearch('')
  }

  function handleTogglePrivacy() {
    const next = !revealSensitive
    setRevealSensitive(next)
    if (next && allCctv[0]) {
      logCctvPrivacyAccess(allCctv[0].id)
      pushToast({
        title: 'Restricted CCTV details revealed',
        description: 'Authorized access to sensitive camera & incident fields was logged in the audit trail.',
        variant: 'info',
      })
    }
  }

  function handleStartReview(request: ServiceRequest) {
    startCctvReview(request.id)
    pushToast({
      title: 'CCTV review session opened',
      description: `${request.ticketNumber} is now In Review. Collect client acknowledgment once finished.`,
      variant: 'success',
    })
  }

  function handleRefresh() {
    if (refreshing) return
    setRefreshing(true)
    window.setTimeout(() => {
      setRefreshing(false)
      pushToast({
        title: 'CCTV review records refreshed',
        description: `${allCctv.length} CCTV review requests synchronized.`,
        variant: 'success',
      })
    }, 550)
  }

  async function copyTicket(ticketNumber: string) {
    try {
      await navigator.clipboard.writeText(ticketNumber)
      pushToast({ title: 'Ticket number copied', description: `${ticketNumber} copied.`, variant: 'success' })
    } catch {
      pushToast({ title: 'Unable to copy', description: 'Copy directly from table.', variant: 'error' })
    }
  }

  const officeOptions = useMemo(
    () => [
      { value: 'All', label: 'All offices' },
      ...state.offices.map((o) => ({ value: o.code, label: `${o.code} · ${o.shortName}` })),
    ],
    [state.offices],
  )

  const statCards: {
    stage: CctvStatus
    label: string
    value: number
    meta: string
    tone: string
    icon: typeof Clock3
  }[] = [
    { stage: 'Pending Review', label: 'Pending review', value: stageCounts['Pending Review'], meta: 'Awaiting clearance', tone: 'pending', icon: Clock3 },
    { stage: 'Approved', label: 'Approved', value: stageCounts.Approved, meta: 'Ready to schedule', tone: 'approved', icon: ThumbsUp },
    { stage: 'Scheduled', label: 'Scheduled', value: stageCounts.Scheduled, meta: 'Custodian assigned', tone: 'assigned', icon: CalendarClock },
    { stage: 'In Review', label: 'In review', value: stageCounts['In Review'], meta: 'Active viewing', tone: 'progress', icon: Video },
    { stage: 'Completed', label: 'Acknowledged', value: stageCounts.Completed, meta: 'Verified & closed', tone: 'completed', icon: ShieldCheck },
    { stage: 'Rejected', label: 'Rejected', value: stageCounts.Rejected, meta: 'Denied requests', tone: 'rejected', icon: XCircle },
  ]

  const columns: DataTableColumn<ServiceRequest>[] = [
    {
      key: 'ticket',
      header: 'Ticket & incident',
      sortValue: (req) => req.ticketNumber,
      render: (req) => (
        <div className="request-cell">
          <div className="request-cell__top">
            <span className="request-cell__ticket">{req.ticketNumber}</span>
            <span className="ops-ticket-meta">{req.ibrNumber}</span>
          </div>
          <p className="request-cell__summary">
            {revealSensitive ? req.summary : 'Restricted CCTV review incident (click Reveal to view)'}
          </p>
          <div className="ops-equipment-tag">
            <Lock size={11} />
            <span>
              {revealSensitive
                ? `${req.cameraId ?? 'CAM-TBD'} · ${req.cctvLocation ?? 'Location pending'}`
                : `${req.cameraId ? 'Camera masked' : 'Pending camera'} · Authorized view only`}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'requester',
      header: 'Requester & office',
      sortValue: (req) => req.requesterName,
      width: '19%',
      render: (req) => (
        <div className="stacked-cell">
          <span className="stacked-cell__primary">{req.requesterName}</span>
          <span className="stacked-cell__secondary">{req.officeCode} · {req.officeName}</span>
        </div>
      ),
    },
    {
      key: 'schedule',
      header: 'Schedule & custodian',
      sortValue: (req) => (req.scheduledAt ? new Date(req.scheduledAt).getTime() : 0),
      width: '185px',
      render: (req) => {
        const custodian = getTechnician(req.assignedTechnicianId)
        return (
          <div className="stacked-cell">
            <span className="stacked-cell__primary stacked-cell__primary--date">
              {req.scheduledAt
                ? `${formatDateShort(req.scheduledAt)} · ${formatTime(req.scheduledAt)}`
                : req.preferredSchedule
                  ? `Req: ${formatDateShort(req.preferredSchedule)}`
                  : 'Not scheduled'}
            </span>
            {custodian ? (
              <div className="ops-tech-cell" style={{ marginTop: 3 }}>
                <Avatar initials={initialsOf(custodian.name)} size={20} tone="slate" />
                <span className="stacked-cell__secondary">{custodian.name}</span>
              </div>
            ) : (
              <span className="ops-unassigned">No custodian assigned</span>
            )}
          </div>
        )
      },
    },
    {
      key: 'priority',
      header: 'Priority',
      width: '92px',
      render: (req) => <PriorityBadge priority={req.priority} />,
    },
    {
      key: 'status',
      header: 'CCTV status',
      sortValue: (req) => CCTV_STATUSES.indexOf(getEffectiveCctvStatus(req)),
      width: '146px',
      render: (req) => (
        <div>
          <CctvStatusBadge status={getEffectiveCctvStatus(req)} />
          {req.clientAcknowledged ? (
            <p className="ops-substage-hint">Signed by {req.acknowledgedBy ?? req.requesterName}</p>
          ) : null}
        </div>
      ),
    },
    {
      key: 'submitted',
      header: 'Submitted',
      sortValue: (req) => new Date(req.submittedAt).getTime(),
      width: '96px',
      render: (req) => (
        <div className="stacked-cell">
          <span className="stacked-cell__primary stacked-cell__primary--date">
            {formatDate(req.submittedAt)}
          </span>
          <span className="stacked-cell__secondary">{formatRelative(req.submittedAt)}</span>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      width: '154px',
      render: (req) => {
        const stage = getEffectiveCctvStatus(req)
        const isClosed = stage === 'Completed' || stage === 'Rejected' || stage === 'Cancelled'
        return (
          <div className="ops-inline-actions" onClick={(event) => event.stopPropagation()}>
            {stage === 'Pending Review' ? (
              <Button
                variant="secondary"
                size="sm"
                icon={CheckCircle2}
                onClick={() => setModal({ kind: 'approve', requestId: req.id })}
              >
                Approve
              </Button>
            ) : stage === 'Approved' ? (
              <Button
                size="sm"
                icon={CalendarClock}
                onClick={() => setModal({ kind: 'schedule', requestId: req.id })}
              >
                Schedule
              </Button>
            ) : stage === 'Scheduled' ? (
              <Button
                variant="secondary"
                size="sm"
                icon={Play}
                onClick={() => handleStartReview(req)}
              >
                Start
              </Button>
            ) : stage === 'In Review' || stage === 'Awaiting Verification' ? (
              <Button
                size="sm"
                icon={ShieldCheck}
                onClick={() => setModal({ kind: 'acknowledge', requestId: req.id })}
              >
                Verify
              </Button>
            ) : null}

            <Dropdown
              width={220}
              menuLabel={`Actions for ${req.ticketNumber}`}
              trigger={(props) => (
                <button
                  type="button"
                  className="row-action"
                  aria-label={`More actions for ${req.ticketNumber}`}
                  {...props}
                >
                  <MoreHorizontal size={17} />
                </button>
              )}
            >
              <DropdownItem icon={Eye} onClick={() => openRequest(req.id)}>
                View CCTV details
              </DropdownItem>
              {stage === 'Pending Review' ? (
                <>
                  <DropdownDivider />
                  <DropdownItem
                    icon={CheckCircle2}
                    onClick={() => setModal({ kind: 'approve', requestId: req.id })}
                  >
                    Approve request
                  </DropdownItem>
                  <DropdownItem
                    icon={XCircle}
                    danger
                    onClick={() => setModal({ kind: 'reject', requestId: req.id })}
                  >
                    Reject request
                  </DropdownItem>
                </>
              ) : null}
              {stage === 'Approved' || stage === 'Scheduled' || stage === 'In Review' ? (
                <>
                  <DropdownDivider />
                  <DropdownItem
                    icon={CalendarClock}
                    onClick={() => setModal({ kind: 'schedule', requestId: req.id })}
                  >
                    {req.scheduledAt ? 'Reschedule / reassign' : 'Schedule review'}
                  </DropdownItem>
                </>
              ) : null}
              {stage === 'Scheduled' ? (
                <DropdownItem icon={Play} onClick={() => handleStartReview(req)}>
                  Start review session
                </DropdownItem>
              ) : null}
              {stage === 'Scheduled' || stage === 'In Review' || stage === 'Awaiting Verification' ? (
                <DropdownItem
                  icon={ShieldCheck}
                  onClick={() => setModal({ kind: 'acknowledge', requestId: req.id })}
                >
                  Record &amp; verify acknowledgment
                </DropdownItem>
              ) : null}
              <DropdownDivider />
              <DropdownItem
                icon={MessageSquarePlus}
                onClick={() => setModal({ kind: 'remark', requestId: req.id })}
              >
                Add admin remark
              </DropdownItem>
              <DropdownItem icon={Copy} onClick={() => void copyTicket(req.ticketNumber)}>
                Copy ticket number
              </DropdownItem>
              {!isClosed && stage !== 'Pending Review' ? (
                <>
                  <DropdownDivider />
                  <DropdownItem
                    icon={Ban}
                    danger
                    onClick={() => setModal({ kind: 'cancel', requestId: req.id })}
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
        title="CCTV Review Management"
        description="Coordinate supervised CCTV footage reviews, schedule authorized ITSD custodians, and verify signed client acknowledgments under strict privacy controls."
        meta={
          <span className="page-meta">
            <span className="live-indicator" aria-hidden="true" />
            {allCctv.length} CCTV requests · {stageCounts.Scheduled + stageCounts['In Review']}{' '}
            scheduled or active · Updated {formatTime(NOW)}
          </span>
        }
        actions={
          <div className="ops-header-actions">
            <Button
              variant="secondary"
              icon={revealSensitive ? EyeOff : Eye}
              onClick={handleTogglePrivacy}
            >
              {revealSensitive ? 'Mask sensitive details' : 'Reveal sensitive details'}
            </Button>
            <Button icon={Plus} onClick={() => setCreateOpen(true)}>
              Log CCTV request
            </Button>
            <IconButton
              icon={RefreshCw}
              label="Refresh CCTV requests"
              variant="bordered"
              onClick={handleRefresh}
              disabled={refreshing}
              className={refreshing ? 'is-spinning' : undefined}
            />
          </div>
        }
      />

      <Callout tone="privacy" title="Privacy-controlled CCTV module">
        Access to camera identifiers, incident summaries, and review logs is restricted to
        authorized ITSD administrators. Footage export and public sharing are intentionally
        unavailable. Every review schedule change and acknowledgment verification is permanently
        logged.
      </Callout>

      <section className="stats-grid" aria-label="CCTV workflow stages">
        {statCards.map((card) => {
          const Icon = card.icon
          const selected = stageFilter === card.stage
          return (
            <button
              key={card.stage}
              type="button"
              className={cx('stat-card', `stat-card--${card.tone}`, selected && 'is-selected')}
              onClick={() => {
                setTab('all')
                setStageFilter(selected ? 'All' : card.stage)
              }}
            >
              <div className="stat-card__head">
                <span className="stat-card__label">{card.label}</span>
                <span className="stat-card__icon" aria-hidden="true">
                  <Icon size={17} strokeWidth={1.9} />
                </span>
              </div>
              <p className="stat-card__value">{card.value}</p>
              <p className="stat-card__meta">{card.meta}</p>
            </button>
          )
        })}
      </section>

      <Card>
        <CardHeader
          title="CCTV review queue"
          subtitle="Reviews require an assigned ITSD custodian and a verified client acknowledgment before closure."
          icon={<Video size={17} />}
          count={visibleCctv.length}
        />

        <div className="ops-toolbar">
          <div className="ops-toolbar__tabs">
            <Tabs
              items={[
                { id: 'all', label: 'All CCTV', count: allCctv.length },
                { id: 'pending', label: 'Pending / Approved', count: stageCounts['Pending Review'] + stageCounts.Approved },
                { id: 'scheduled', label: 'Scheduled', count: stageCounts.Scheduled },
                { id: 'active', label: 'In review', count: stageCounts['In Review'] + stageCounts['Awaiting Verification'] },
                { id: 'completed', label: 'Completed', count: stageCounts.Completed },
                { id: 'closed', label: 'Rejected / Cancelled', count: stageCounts.Rejected + stageCounts.Cancelled },
              ]}
              activeId={tab}
              onChange={(id) => {
                setTab(id as CctvTab)
                setStageFilter('All')
              }}
              ariaLabel="CCTV review views"
            />
          </div>

          <div className="ops-toolbar__filters">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search ticket #, requester, camera ID, location…"
              compact
              aria-label="Search CCTV requests"
              className="ops-toolbar__search"
            />
            <FilterSelect
              value={stageFilter}
              options={[
                { value: 'All', label: 'All CCTV statuses' },
                ...CCTV_STATUSES.map((s) => ({ value: s, label: s })),
              ]}
              onChange={setStageFilter}
              ariaLabel="Filter by CCTV status"
              icon={<Filter size={14} />}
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
          </div>
        </div>

        {hasFilters ? (
          <div className="ops-active-filters">
            <div className="ops-active-filters__chips">
              {stageFilter !== 'All' ? (
                <span className="ops-chip">
                  Status: {stageFilter}
                  <button type="button" onClick={() => setStageFilter('All')} aria-label="Remove status filter">
                    <X size={12} />
                  </button>
                </span>
              ) : null}
              {officeFilter !== 'All' ? (
                <span className="ops-chip">
                  Office: {officeFilter}
                  <button type="button" onClick={() => setOfficeFilter('All')} aria-label="Remove office filter">
                    <X size={12} />
                  </button>
                </span>
              ) : null}
              {search.trim() ? (
                <span className="ops-chip">
                  Search: “{search.trim()}”
                  <button type="button" onClick={() => setSearch('')} aria-label="Clear search">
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
            data={visibleCctv}
            columns={columns}
            rowKey={(req) => req.id}
            pageSize={8}
            loading={refreshing}
            onRowClick={(req) => openRequest(req.id)}
            initialSort={{ key: 'submitted', direction: 'desc' }}
            emptyTitle="No CCTV review requests match your filters"
            emptyDescription="Adjust filters or log a new CCTV review request."
            emptyAction={
              hasFilters ? (
                <Button variant="secondary" size="sm" onClick={resetFilters}>
                  Reset filters
                </Button>
              ) : undefined
            }
            paginationLabel="CCTV requests"
            rowsLabel="CCTV review queue"
          />
        </CardBody>
      </Card>

      <CreateRequestModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        defaultType="CCTV Review"
        lockType
        onCreated={(id) => openRequest(id)}
      />

      <ApproveRequestDialog request={activeForModal} open={modal?.kind === 'approve'} onClose={() => setModal(null)} />
      <RejectRequestDialog request={activeForModal} open={modal?.kind === 'reject'} onClose={() => setModal(null)} />
      <CancelRequestDialog request={activeForModal} open={modal?.kind === 'cancel'} onClose={() => setModal(null)} />
      <AddRemarkDialog request={activeForModal} open={modal?.kind === 'remark'} onClose={() => setModal(null)} />
      <ScheduleCctvModal request={activeForModal} open={modal?.kind === 'schedule'} onClose={() => setModal(null)} />
      <CctvAcknowledgmentModal request={activeForModal} open={modal?.kind === 'acknowledge'} onClose={() => setModal(null)} />
    </div>
  )
}
