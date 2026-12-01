import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Ban,
  Building2,
  CheckCircle2,
  Clock3,
  Copy,
  Eye,
  MoreHorizontal,
  Package,
  PackageCheck,
  Plus,
  RefreshCw,
  ThumbsUp,
  Undo2,
  X,
  XCircle,
} from 'lucide-react'
import { getEffectiveBorrowingStatus, useAppData } from '../context/AppDataContext'
import { useRequestDrawer } from '../context/RequestDrawerContext'
import { useToast } from '../context/ToastContext'
import { daysOverdue, formatDate, formatDateShort, formatRelative, formatTime, isOverdue, NOW } from '../data/format'
import { getOffice } from '../data/mockData'
import { getOverdueReturns } from '../data/selectors'
import type { EquipmentLoan, ServiceRequest } from '../data/types'
import { cx } from '../lib/cx'
import { BorrowingStatusBadge, EquipmentStatusBadge, PriorityBadge } from '../components/ui/Badge'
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
  ApproveRequestDialog,
  CancelRequestDialog,
  RejectRequestDialog,
} from '../components/requests/RequestActionDialogs'
import { BorrowerSlipModal } from '../components/borrowing/BorrowerSlipModal'
import { ReturnEquipmentModal } from '../components/borrowing/ReturnEquipmentModal'

type BorrowingTab = 'requests' | 'active-loans' | 'overdue' | 'completed'

export function EquipmentBorrowingPage() {
  const { state } = useAppData()
  const { openRequest } = useRequestDrawer()
  const { pushToast } = useToast()

  const [tab, setTab] = useState<BorrowingTab>('requests')
  const [officeFilter, setOfficeFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [decisionModal, setDecisionModal] = useState<{
    kind: 'approve' | 'reject' | 'cancel' | 'slip'
    requestId: string
  } | null>(null)
  const [returnTarget, setReturnTarget] = useState<{
    loan?: EquipmentLoan
    request?: ServiceRequest
  } | null>(null)

  const allBorrowing = useMemo(
    () => state.requests.filter((r) => r.type === 'Equipment Borrowing'),
    [state.requests],
  )
  const activeLoans = useMemo(() => state.loans.filter((loan) => !loan.returnedAt), [state.loans])
  const overdueRows = useMemo(
    () => getOverdueReturns(state.loans, state.equipment, state.offices),
    [state.loans, state.equipment, state.offices],
  )

  const counts = useMemo(() => {
    const pending = allBorrowing.filter((r) => getEffectiveBorrowingStatus(r) === 'Pending Review').length
    const approved = allBorrowing.filter((r) => getEffectiveBorrowingStatus(r) === 'Approved').length
    const completed = allBorrowing.filter((r) => r.status === 'Completed').length
    const rejected = allBorrowing.filter((r) => r.status === 'Rejected').length
    return { pending, approved, completed, rejected }
  }, [allBorrowing])

  const filteredRequests = useMemo(() => {
    const needle = search.trim().toLowerCase()
    return allBorrowing.filter((req) => {
      if (tab === 'completed' && req.status !== 'Completed') return false
      if (officeFilter !== 'All' && req.officeCode !== officeFilter) return false
      if (needle) {
        const hay = [
          req.ticketNumber,
          req.formalLetterRef ?? '',
          req.requesterName,
          req.officeName,
          req.officeCode,
          req.equipment ?? '',
          req.summary,
        ]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(needle)) return false
      }
      return true
    })
  }, [allBorrowing, tab, officeFilter, search])

  const filteredLoans = useMemo(() => {
    const needle = search.trim().toLowerCase()
    const base = tab === 'overdue' ? overdueRows.map((o) => o.loan) : activeLoans
    return base.filter((loan) => {
      if (officeFilter !== 'All' && loan.officeCode !== officeFilter) return false
      if (needle) {
        const eq = state.equipment.find((e) => e.id === loan.equipmentId)
        const office = getOffice(loan.officeCode)
        const hay = [
          loan.borrowerName,
          loan.officeCode,
          office?.name ?? '',
          eq?.name ?? '',
          eq?.tagNumber ?? '',
          eq?.parNumber ?? '',
        ]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(needle)) return false
      }
      return true
    })
  }, [activeLoans, overdueRows, tab, officeFilter, search, state.equipment])

  const activeRequestForDecision = useMemo(
    () =>
      decisionModal
        ? state.requests.find((r) => r.id === decisionModal.requestId) ?? null
        : null,
    [decisionModal, state.requests],
  )

  const returnEquipmentObj = useMemo(() => {
    if (!returnTarget) return null
    const eqId = returnTarget.loan?.equipmentId ?? returnTarget.request?.equipmentId
    return eqId ? state.equipment.find((e) => e.id === eqId) ?? null : null
  }, [returnTarget, state.equipment])

  function handleRefresh() {
    if (refreshing) return
    setRefreshing(true)
    window.setTimeout(() => {
      setRefreshing(false)
      pushToast({
        title: 'Borrowing records synchronized',
        description: `${activeLoans.length} active loans and ${allBorrowing.length} borrowing requests loaded.`,
        variant: 'success',
      })
    }, 550)
  }

  const officeOptions = useMemo(
    () => [
      { value: 'All', label: 'All offices' },
      ...state.offices.map((o) => ({ value: o.code, label: `${o.code} · ${o.shortName}` })),
    ],
    [state.offices],
  )

  const requestColumns: DataTableColumn<ServiceRequest>[] = [
    {
      key: 'ticket',
      header: 'Ticket & equipment',
      sortValue: (req) => req.ticketNumber,
      render: (req) => {
        const unit = req.equipmentId
          ? state.equipment.find((e) => e.id === req.equipmentId)
          : undefined
        return (
          <div className="request-cell">
            <div className="request-cell__top">
              <span className="request-cell__ticket">{req.ticketNumber}</span>
              <span className="ops-ticket-meta">{req.formalLetterRef ?? req.ibrNumber}</span>
            </div>
            <p className="request-cell__summary">{req.summary}</p>
            <div className="ops-equipment-tag">
              <span>{req.equipment ?? 'Equipment pending'}</span>
              {unit ? <EquipmentStatusBadge status={unit.status} dot={false} /> : null}
            </div>
          </div>
        )
      },
    },
    {
      key: 'requester',
      header: 'Borrower & office',
      sortValue: (req) => req.requesterName,
      width: '20%',
      render: (req) => (
        <div className="stacked-cell">
          <span className="stacked-cell__primary">{req.requesterName}</span>
          <span className="stacked-cell__secondary">{req.officeCode} · {req.officeName}</span>
        </div>
      ),
    },
    {
      key: 'returnDate',
      header: 'Expected return',
      sortValue: (req) => (req.expectedReturn ? new Date(req.expectedReturn).getTime() : 0),
      width: '125px',
      render: (req) => (
        <div className="stacked-cell">
          <span className="stacked-cell__primary stacked-cell__primary--date">
            {req.expectedReturn ? formatDate(req.expectedReturn) : '—'}
          </span>
          <span className="stacked-cell__secondary">
            {req.returnedAt
              ? `Returned ${formatDateShort(req.returnedAt)}`
              : req.borrowerSlipSigned
                ? 'Slip signed'
                : 'Letter submitted'}
          </span>
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      width: '92px',
      render: (req) => <PriorityBadge priority={req.priority} />,
    },
    {
      key: 'status',
      header: 'Borrowing status',
      width: '138px',
      render: (req) => <BorrowingStatusBadge status={getEffectiveBorrowingStatus(req)} />,
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      width: '170px',
      render: (req) => {
        const stage = getEffectiveBorrowingStatus(req)
        const linkedLoan = state.loans.find((l) => l.requestId === req.id && !l.returnedAt)
        const isClosed = stage === 'Completed' || stage === 'Rejected' || stage === 'Cancelled'
        return (
          <div className="ops-inline-actions" onClick={(event) => event.stopPropagation()}>
            {stage === 'Pending Review' ? (
              <Button
                variant="secondary"
                size="sm"
                icon={CheckCircle2}
                onClick={() => setDecisionModal({ kind: 'approve', requestId: req.id })}
              >
                Approve
              </Button>
            ) : stage === 'Approved' ? (
              <Button
                size="sm"
                icon={PackageCheck}
                onClick={() => setDecisionModal({ kind: 'slip', requestId: req.id })}
              >
                Release
              </Button>
            ) : stage === 'Released' || stage === 'Overdue' ? (
              <Button
                size="sm"
                icon={Undo2}
                onClick={() => setReturnTarget({ loan: linkedLoan, request: req })}
              >
                Return
              </Button>
            ) : null}

            <Dropdown
              width={215}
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
                View request details
              </DropdownItem>
              {stage === 'Pending Review' ? (
                <>
                  <DropdownDivider />
                  <DropdownItem
                    icon={CheckCircle2}
                    onClick={() => setDecisionModal({ kind: 'approve', requestId: req.id })}
                  >
                    Approve borrowing
                  </DropdownItem>
                  <DropdownItem
                    icon={XCircle}
                    danger
                    onClick={() => setDecisionModal({ kind: 'reject', requestId: req.id })}
                  >
                    Reject with reason
                  </DropdownItem>
                </>
              ) : null}
              {stage === 'Approved' ? (
                <>
                  <DropdownDivider />
                  <DropdownItem
                    icon={PackageCheck}
                    onClick={() => setDecisionModal({ kind: 'slip', requestId: req.id })}
                  >
                    Complete Borrower Slip
                  </DropdownItem>
                </>
              ) : null}
              {stage === 'Released' || stage === 'Overdue' ? (
                <>
                  <DropdownDivider />
                  <DropdownItem
                    icon={Undo2}
                    onClick={() => setReturnTarget({ loan: linkedLoan, request: req })}
                  >
                    Process equipment return
                  </DropdownItem>
                </>
              ) : null}
              <DropdownDivider />
              <DropdownItem
                icon={Copy}
                onClick={() => {
                  void navigator.clipboard?.writeText(req.ticketNumber)
                  pushToast({ title: 'Ticket copied', description: req.ticketNumber, variant: 'success' })
                }}
              >
                Copy ticket number
              </DropdownItem>
              {!isClosed && stage !== 'Pending Review' && stage !== 'Released' && stage !== 'Overdue' ? (
                <DropdownItem
                  icon={Ban}
                  danger
                  onClick={() => setDecisionModal({ kind: 'cancel', requestId: req.id })}
                >
                  Cancel request
                </DropdownItem>
              ) : null}
            </Dropdown>
          </div>
        )
      },
    },
  ]

  const loanColumns: DataTableColumn<EquipmentLoan>[] = [
    {
      key: 'equipment',
      header: 'Equipment & PAR',
      render: (loan) => {
        const eq = state.equipment.find((e) => e.id === loan.equipmentId)
        return (
          <div className="request-cell">
            <div className="request-cell__top">
              <span className="request-cell__ticket">{eq?.tagNumber ?? loan.equipmentId}</span>
              <span className="ops-ticket-meta">{eq?.parNumber}</span>
            </div>
            <p className="request-cell__summary">{eq?.name ?? 'Equipment unit'}</p>
            <span className="stacked-cell__secondary">{eq?.category} · S/N {eq?.serialNumber}</span>
          </div>
        )
      },
    },
    {
      key: 'borrower',
      header: 'Borrower & office',
      sortValue: (loan) => loan.borrowerName,
      render: (loan) => {
        const office = getOffice(loan.officeCode)
        return (
          <div className="stacked-cell">
            <span className="stacked-cell__primary">{loan.borrowerName}</span>
            <span className="stacked-cell__secondary">{loan.officeCode} · {office?.name ?? ''}</span>
          </div>
        )
      },
    },
    {
      key: 'released',
      header: 'Released',
      sortValue: (loan) => new Date(loan.releasedAt).getTime(),
      width: '120px',
      render: (loan) => (
        <div className="stacked-cell">
          <span className="stacked-cell__primary stacked-cell__primary--date">
            {formatDate(loan.releasedAt)}
          </span>
          <span className="stacked-cell__secondary">{formatRelative(loan.releasedAt)}</span>
        </div>
      ),
    },
    {
      key: 'due',
      header: 'Due date',
      sortValue: (loan) => new Date(loan.dueAt).getTime(),
      width: '140px',
      render: (loan) => {
        const late = isOverdue(loan.dueAt)
        const days = daysOverdue(loan.dueAt)
        return (
          <div className="stacked-cell">
            <span className="stacked-cell__primary stacked-cell__primary--date">
              {formatDate(loan.dueAt)}
            </span>
            <span className="stacked-cell__secondary" style={late ? { color: 'var(--danger)' } : undefined}>
              {late ? `${days} ${days === 1 ? 'day' : 'days'} overdue` : 'Within schedule'}
            </span>
          </div>
        )
      },
    },
    {
      key: 'status',
      header: 'Loan status',
      width: '120px',
      render: (loan) => (
        <BorrowingStatusBadge status={isOverdue(loan.dueAt) ? 'Overdue' : 'Released'} />
      ),
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      width: '150px',
      render: (loan) => {
        const linkedRequest = loan.requestId
          ? state.requests.find((r) => r.id === loan.requestId)
          : undefined
        return (
          <div className="ops-inline-actions" onClick={(event) => event.stopPropagation()}>
            <Button
              size="sm"
              icon={Undo2}
              onClick={() => setReturnTarget({ loan, request: linkedRequest })}
            >
              Process return
            </Button>
          </div>
        )
      },
    },
  ]

  return (
    <div className="ops-page">
      <PageHeader
        eyebrow="Operations"
        title="Equipment Borrowing Management"
        description="Review formal borrowing letters, verify inventory availability, issue digitized ITSD Borrower Slips, and monitor active and overdue equipment returns."
        meta={
          <span className="page-meta">
            <span className="live-indicator" aria-hidden="true" />
            {activeLoans.length} active loans · {overdueRows.length} overdue returns · Updated{' '}
            {formatTime(NOW)}
          </span>
        }
        actions={
          <div className="ops-header-actions">
            <Button icon={Plus} onClick={() => setCreateOpen(true)}>
              Log borrowing request
            </Button>
            <IconButton
              icon={RefreshCw}
              label="Refresh borrowing records"
              variant="bordered"
              onClick={handleRefresh}
              disabled={refreshing}
              className={refreshing ? 'is-spinning' : undefined}
            />
          </div>
        }
      />

      <section className="stats-grid" aria-label="Borrowing metrics">
        <button
          type="button"
          className={cx('stat-card stat-card--pending', tab === 'requests' && 'is-selected')}
          onClick={() => setTab('requests')}
        >
          <div className="stat-card__head">
            <span className="stat-card__label">Pending letters</span>
            <span className="stat-card__icon"><Clock3 size={17} /></span>
          </div>
          <p className="stat-card__value">{counts.pending}</p>
          <p className="stat-card__meta">Awaiting availability review</p>
        </button>

        <button
          type="button"
          className="stat-card stat-card--approved"
          onClick={() => setTab('requests')}
        >
          <div className="stat-card__head">
            <span className="stat-card__label">Ready for slip</span>
            <span className="stat-card__icon"><ThumbsUp size={17} /></span>
          </div>
          <p className="stat-card__value">{counts.approved}</p>
          <p className="stat-card__meta">Approved for release</p>
        </button>

        <button
          type="button"
          className={cx('stat-card stat-card--progress', tab === 'active-loans' && 'is-selected')}
          onClick={() => setTab('active-loans')}
        >
          <div className="stat-card__head">
            <span className="stat-card__label">Active loans</span>
            <span className="stat-card__icon"><Package size={17} /></span>
          </div>
          <p className="stat-card__value">{activeLoans.length}</p>
          <p className="stat-card__meta">Currently released units</p>
        </button>

        <button
          type="button"
          className={cx('stat-card stat-card--rejected', tab === 'overdue' && 'is-selected')}
          onClick={() => setTab('overdue')}
        >
          <div className="stat-card__head">
            <span className="stat-card__label">Overdue returns</span>
            <span className="stat-card__icon"><AlertTriangle size={17} /></span>
          </div>
          <p className="stat-card__value">{overdueRows.length}</p>
          <p className="stat-card__meta">Past committed due date</p>
        </button>

        <button
          type="button"
          className={cx('stat-card stat-card--completed', tab === 'completed' && 'is-selected')}
          onClick={() => setTab('completed')}
        >
          <div className="stat-card__head">
            <span className="stat-card__label">Returned &amp; closed</span>
            <span className="stat-card__icon"><CheckCircle2 size={17} /></span>
          </div>
          <p className="stat-card__value">{counts.completed}</p>
          <p className="stat-card__meta">Verified returns</p>
        </button>

        <div className="stat-card stat-card--total">
          <div className="stat-card__head">
            <span className="stat-card__label">Available units</span>
            <span className="stat-card__icon"><PackageCheck size={17} /></span>
          </div>
          <p className="stat-card__value">
            {state.equipment.filter((e) => e.status === 'Available').length}
          </p>
          <p className="stat-card__meta">Eligible for borrowing</p>
        </div>
      </section>

      {overdueRows.length > 0 ? (
        <div className="ops-banner ops-banner--danger" role="region" aria-label="Overdue equipment returns">
          <div className="ops-banner__left">
            <span className="ops-banner__icon ops-banner__icon--danger" aria-hidden="true">
              <AlertTriangle size={18} strokeWidth={2} />
            </span>
            <div>
              <p className="ops-banner__title">
                {overdueRows.length} borrowed equipment {overdueRows.length === 1 ? 'unit is' : 'units are'} overdue for return
              </p>
              <p className="ops-banner__text">
                Follow up with the borrowing offices and process return verification as soon as units
                are turned over to ITSD.
              </p>
            </div>
          </div>
          <Button size="sm" variant="danger" onClick={() => setTab('overdue')}>
            View overdue loans
          </Button>
        </div>
      ) : null}

      <Card>
        <CardHeader
          title={
            tab === 'active-loans'
              ? 'Active released equipment'
              : tab === 'overdue'
                ? 'Overdue equipment returns'
                : tab === 'completed'
                  ? 'Completed borrowing transactions'
                  : 'Equipment borrowing requests'
          }
          subtitle="Equipment cannot be issued when unavailable; rejected requests require a recorded reason."
          icon={<Package size={17} />}
          count={tab === 'active-loans' || tab === 'overdue' ? filteredLoans.length : filteredRequests.length}
        />

        <div className="ops-toolbar">
          <div className="ops-toolbar__tabs">
            <Tabs
              items={[
                { id: 'requests', label: 'Borrowing requests', count: allBorrowing.length },
                { id: 'active-loans', label: 'Active loans', count: activeLoans.length },
                { id: 'overdue', label: 'Overdue returns', count: overdueRows.length },
                { id: 'completed', label: 'Completed history', count: counts.completed },
              ]}
              activeId={tab}
              onChange={(id) => setTab(id as BorrowingTab)}
              ariaLabel="Equipment borrowing views"
            />
          </div>

          <div className="ops-toolbar__filters">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search ticket #, borrower, tag #, PAR #…"
              compact
              aria-label="Search borrowing records"
              className="ops-toolbar__search"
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
            {officeFilter !== 'All' || search.trim() ? (
              <button
                type="button"
                className="ops-clear-btn"
                onClick={() => {
                  setOfficeFilter('All')
                  setSearch('')
                }}
              >
                <X size={13} /> Clear
              </button>
            ) : null}
          </div>
        </div>

        <CardBody padded={false}>
          {tab === 'active-loans' || tab === 'overdue' ? (
            <DataTable
              data={filteredLoans}
              columns={loanColumns}
              rowKey={(loan) => loan.id}
              pageSize={8}
              loading={refreshing}
              initialSort={{ key: 'due', direction: 'asc' }}
              emptyTitle={tab === 'overdue' ? 'No overdue equipment' : 'No active equipment loans'}
              emptyDescription={
                tab === 'overdue'
                  ? 'All released units are currently within their committed return schedules.'
                  : 'Released equipment will appear here until return verification is completed.'
              }
              paginationLabel="loans"
              rowsLabel="Equipment loans table"
            />
          ) : (
            <DataTable
              data={filteredRequests}
              columns={requestColumns}
              rowKey={(req) => req.id}
              pageSize={8}
              loading={refreshing}
              onRowClick={(req) => openRequest(req.id)}
              initialSort={{ key: 'returnDate', direction: 'desc' }}
              emptyTitle="No borrowing requests found"
              emptyDescription="Log a formal borrowing letter request or adjust your filters."
              paginationLabel="borrowing requests"
              rowsLabel="Equipment borrowing requests"
            />
          )}
        </CardBody>
      </Card>

      <CreateRequestModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        defaultType="Equipment Borrowing"
        lockType
        onCreated={(id) => openRequest(id)}
      />

      <ApproveRequestDialog
        request={activeRequestForDecision}
        open={decisionModal?.kind === 'approve'}
        onClose={() => setDecisionModal(null)}
      />
      <RejectRequestDialog
        request={activeRequestForDecision}
        open={decisionModal?.kind === 'reject'}
        onClose={() => setDecisionModal(null)}
      />
      <CancelRequestDialog
        request={activeRequestForDecision}
        open={decisionModal?.kind === 'cancel'}
        onClose={() => setDecisionModal(null)}
      />
      <BorrowerSlipModal
        request={activeRequestForDecision}
        open={decisionModal?.kind === 'slip'}
        onClose={() => setDecisionModal(null)}
      />
      <ReturnEquipmentModal
        loan={returnTarget?.loan}
        request={returnTarget?.request}
        equipment={returnEquipmentObj}
        open={Boolean(returnTarget)}
        onClose={() => setReturnTarget(null)}
      />
    </div>
  )
}
