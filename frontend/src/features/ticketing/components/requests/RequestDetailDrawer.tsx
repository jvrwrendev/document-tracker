import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import {
  Ban,
  CalendarClock,
  CheckCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Eye,
  Flag,
  MessageSquarePlus,
  PackageCheck,
  Play,
  Send,
  ShieldCheck,
  Undo2,
  UserPlus,
  Wrench,
  X,
  XCircle,
  type LucideIcon,
} from 'lucide-react'
import {
  getEffectiveBorrowingStatus,
  getEffectiveCctvStatus,
  getEffectiveRepairStatus,
  useAppData,
} from '../../context/AppDataContext'
import { useToast } from '../../context/ToastContext'
import { getOffice, getTechnician } from '../../data/mockData'
import { formatDate, formatDateTime, formatTime, initialsOf } from '../../data/format'
import type { HistoryTone, RepairStatus, RequestHistoryEntry } from '../../data/types'
import { cx } from '../../lib/cx'
import { Avatar } from '../ui/Avatar'
import {
  BorrowingStatusBadge,
  CctvStatusBadge,
  PriorityBadge,
  RepairStatusBadge,
  StatusBadge,
  TypeBadge,
} from '../ui/Badge'
import { Button } from '../ui/Button'
import { Callout } from '../ui/Callout'
import { Tabs } from '../ui/Tabs'
import { AssignTechnicianModal } from '../repairs/AssignTechnicianModal'
import { CompletionReportModal } from '../repairs/CompletionReportModal'
import { VerifyRepairModal } from '../repairs/VerifyRepairModal'
import { ScheduleCctvModal } from '../cctv/ScheduleCctvModal'
import { CctvAcknowledgmentModal } from '../cctv/CctvAcknowledgmentModal'
import { BorrowerSlipModal } from '../borrowing/BorrowerSlipModal'
import { ReturnEquipmentModal } from '../borrowing/ReturnEquipmentModal'
import {
  AddRemarkDialog,
  ApproveRequestDialog,
  CancelRequestDialog,
  RejectRequestDialog,
  UpdatePriorityDialog,
} from './RequestActionDialogs'

const TONE_ICONS: Record<HistoryTone, LucideIcon> = {
  submitted: Send,
  review: Eye,
  approved: CheckCircle2,
  rejected: XCircle,
  assigned: UserPlus,
  work: Wrench,
  completed: CheckCheck,
  verified: ShieldCheck,
  released: PackageCheck,
  returned: Undo2,
  cancelled: Ban,
  scheduled: CalendarClock,
}

const REPAIR_PIPELINE: { label: string; stages: RepairStatus[] }[] = [
  { label: 'Approved', stages: ['Approved', 'Assigned', 'In Progress', 'Awaiting Verification', 'Completed'] },
  { label: 'Assigned', stages: ['Assigned', 'In Progress', 'Awaiting Verification', 'Completed'] },
  { label: 'In Progress', stages: ['In Progress', 'Awaiting Verification', 'Completed'] },
  { label: 'Verification', stages: ['Awaiting Verification', 'Completed'] },
  { label: 'Verified', stages: ['Completed'] },
]

function RepairProgressStepper({ stage }: { stage: RepairStatus }) {
  if (stage === 'Rejected' || stage === 'Cancelled') return null
  const activeIndex =
    stage === 'Pending Review'
      ? -1
      : stage === 'Approved'
        ? 0
        : stage === 'Assigned'
          ? 1
          : stage === 'In Progress'
            ? 2
            : stage === 'Awaiting Verification'
              ? 3
              : 4

  return (
    <div className="repair-stepper" aria-label={`Repair workflow stage: ${stage}`}>
      {REPAIR_PIPELINE.map((step, index) => {
        const isDone = activeIndex > index || (activeIndex === 4 && index === 4)
        const isCurrent = activeIndex === index && activeIndex < 4
        return (
          <div
            key={step.label}
            className={cx('repair-step', isDone && 'is-done', isCurrent && 'is-current')}
          >
            <span className="repair-step__bar" aria-hidden="true" />
            <span className="repair-step__label">{step.label}</span>
          </div>
        )
      })}
    </div>
  )
}

function DetailField({
  label,
  value,
  wide = false,
}: {
  label: string
  value?: string | null
  wide?: boolean
}) {
  return (
    <div className={cx('detail-field', wide && 'detail-field--wide')}>
      <dt className="detail-field__label">{label}</dt>
      <dd className="detail-field__value">{value || '—'}</dd>
    </div>
  )
}

function DetailSection({
  title,
  children,
  aside,
}: {
  title: string
  children: ReactNode
  aside?: ReactNode
}) {
  return (
    <section className="detail-section">
      <div className="detail-section__head">
        <h3 className="detail-section__title">{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  )
}

function HistoryIcon({ tone }: { tone: HistoryTone }) {
  const Icon = TONE_ICONS[tone] ?? Clock3
  return (
    <span className={cx('timeline__marker', `timeline__marker--${tone}`)} aria-hidden="true">
      <Icon size={13} strokeWidth={2.2} />
    </span>
  )
}

function TimelineEntry({ entry }: { entry: RequestHistoryEntry }) {
  return (
    <li className="timeline__item">
      <HistoryIcon tone={entry.tone} />
      <div className="timeline__content">
        <p className="timeline__label">{entry.label}</p>
        <p className="timeline__meta">
          {entry.actor} · {formatDateTime(entry.timestamp)}
        </p>
        {entry.note ? <p className="timeline__note">{entry.note}</p> : null}
      </div>
    </li>
  )
}

type ActiveModal =
  | null
  | 'approve'
  | 'reject'
  | 'cancel'
  | 'remark'
  | 'priority'
  | 'assign'
  | 'report'
  | 'verify'
  | 'cctv-schedule'
  | 'cctv-ack'
  | 'borrow-slip'
  | 'borrow-return'

export function RequestDetailDrawer({
  requestId,
  onClose,
}: {
  requestId: string | null
  onClose: () => void
}) {
  const { state, startRepairWork, startCctvReview } = useAppData()
  const { pushToast } = useToast()
  const [tab, setTab] = useState<'details' | 'history'>('details')
  const [activeModal, setActiveModal] = useState<ActiveModal>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const open = Boolean(requestId)
  const request = state.requests.find((item) => item.id === requestId)

  useEffect(() => {
    setTab('details')
    setActiveModal(null)
  }, [requestId])

  useEffect(() => {
    if (!open) return
    const previousFocus = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const frame = window.requestAnimationFrame(() => closeButtonRef.current?.focus())

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !activeModal) {
        onClose()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.cancelAnimationFrame(frame)
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
      previousFocus?.focus()
    }
  }, [open, onClose, activeModal])

  if (!request) return null

  const office = getOffice(request.officeCode)
  const technician = getTechnician(request.assignedTechnicianId)
  const isRepair = request.type === 'Hardware Repair'
  const isCctv = request.type === 'CCTV Review'
  const isBorrowing = request.type === 'Equipment Borrowing'
  const repairStage = isRepair ? getEffectiveRepairStatus(request) : null
  const cctvStage = isCctv ? getEffectiveCctvStatus(request) : null
  const borrowingStage = isBorrowing ? getEffectiveBorrowingStatus(request) : null
  const linkedLoan = isBorrowing
    ? state.loans.find((l) => l.requestId === request.id && !l.returnedAt) ?? null
    : null
  const linkedEquipment = request.equipmentId
    ? state.equipment.find((e) => e.id === request.equipmentId) ?? null
    : null

  const canDecide = request.status === 'Pending'
  const isClosed =
    request.status === 'Completed' ||
    request.status === 'Rejected' ||
    request.status === 'Cancelled'
  const canAssignRepair =
    isRepair &&
    (repairStage === 'Approved' ||
      repairStage === 'Assigned' ||
      repairStage === 'In Progress' ||
      repairStage === 'Awaiting Verification')
  const canStartRepair = isRepair && repairStage === 'Assigned' && Boolean(request.assignedTechnicianId)
  const canSubmitReport =
    isRepair && (repairStage === 'In Progress' || repairStage === 'Awaiting Verification')
  const canVerifyRepair = isRepair && repairStage === 'Awaiting Verification'

  function handleStartRepair() {
    if (!request) return
    startRepairWork(request.id)
    pushToast({
      title: 'Repair started',
      description: `${request.ticketNumber} is now In Progress.`,
      variant: 'success',
    })
  }

  function handleStartCctv() {
    if (!request) return
    startCctvReview(request.id)
    pushToast({
      title: 'CCTV review started',
      description: `${request.ticketNumber} review session is now active.`,
      variant: 'success',
    })
  }

  const content = (
    <>
      <div
        className="drawer-backdrop"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose()
        }}
      >
        <aside
          className="drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby="request-drawer-title"
        >
          <header className="drawer__header">
            <div className="drawer__heading">
              <p className="drawer__eyebrow">Service request · {request.type}</p>
              <div className="drawer__title-row">
                <h2 className="drawer__title" id="request-drawer-title">
                  {request.ticketNumber}
                </h2>
                {isRepair && repairStage ? (
                  <RepairStatusBadge status={repairStage} />
                ) : isCctv && cctvStage ? (
                  <CctvStatusBadge status={cctvStage} />
                ) : isBorrowing && borrowingStage ? (
                  <BorrowingStatusBadge status={borrowingStage} />
                ) : (
                  <StatusBadge status={request.status} />
                )}
              </div>
              <p className="drawer__meta">
                Submitted {formatDateTime(request.submittedAt)} · {office?.shortName}
              </p>
              <div className="drawer__badges">
                <TypeBadge type={request.type} />
                <PriorityBadge priority={request.priority} />
                <span className="drawer__ibr">{request.ibrNumber}</span>
              </div>
              {isRepair && repairStage ? <RepairProgressStepper stage={repairStage} /> : null}
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              className="drawer__close"
              onClick={onClose}
              aria-label="Close request details"
            >
              <X size={19} />
            </button>
          </header>

          <div className="drawer__tabs">
            <Tabs
              items={[
                { id: 'details', label: 'Request details' },
                { id: 'history', label: 'History', count: request.history.length },
              ]}
              activeId={tab}
              onChange={(id) => setTab(id as 'details' | 'history')}
              ariaLabel="Request detail tabs"
            />
          </div>

          <div className="drawer__body">
            {tab === 'details' ? (
              <>
                {canVerifyRepair ? (
                  <div style={{ paddingTop: 14 }}>
                    <Callout tone="info" title="Completion report ready for verification">
                      Review the ICT personnel report below and verify operational readiness to
                      close {request.ticketNumber}.
                    </Callout>
                  </div>
                ) : null}

                <DetailSection title="Requester & form identification">
                  <dl className="detail-grid">
                    <DetailField label="Requester name" value={request.requesterName} />
                    <DetailField
                      label="Office"
                      value={`${office?.name ?? request.officeName} (${request.officeCode})`}
                    />
                    <DetailField label="Contact number" value={request.contactNumber} />
                    <DetailField
                      label="Telephone number"
                      value={request.telephoneNumber ?? office?.contact}
                    />
                    <DetailField label="Email address" value={request.email} />
                    <DetailField label="IBR number" value={request.ibrNumber} />
                    <DetailField label="Date submitted" value={formatDateTime(request.submittedAt)} />
                    <DetailField label="Category" value={request.category} />
                  </dl>
                </DetailSection>

                <DetailSection title="Request information">
                  <p className="detail-summary">{request.summary}</p>
                  <p className="detail-description">{request.details}</p>
                  <dl className="detail-grid">
                    {request.equipment ? (
                      <DetailField label="Equipment" value={request.equipment} wide />
                    ) : null}
                    {isRepair ? (
                      <>
                        <DetailField label="Power cord availability" value={request.powerCord} />
                        <DetailField label="Power level" value={request.powerLevel} />
                      </>
                    ) : null}
                    {isCctv ? (
                      <>
                        <DetailField label="CCTV location" value={request.cctvLocation} />
                        <DetailField label="Camera identification" value={request.cameraId} />
                        <DetailField label="Purpose of review" value={request.purpose} wide />
                        <DetailField
                          label="Requested schedule"
                          value={
                            request.preferredSchedule
                              ? `${formatDate(request.preferredSchedule)} · ${formatTime(request.preferredSchedule)}`
                              : undefined
                          }
                        />
                      </>
                    ) : null}
                    {isBorrowing ? (
                      <>
                        <DetailField label="Purpose" value={request.purpose} wide />
                        <DetailField
                          label="Expected return"
                          value={formatDate(request.expectedReturn ?? request.submittedAt)}
                        />
                      </>
                    ) : null}
                  </dl>
                </DetailSection>

                {isCctv ? (
                  <Callout tone="privacy" title="Restricted CCTV record">
                    CCTV request details are limited to authorized ITSD administrators. Do not
                    share footage, camera identifiers or incident information outside the review
                    process.
                  </Callout>
                ) : null}

                {isRepair ? (
                  <DetailSection
                    title="ICT personnel-only section"
                    aside={
                      canSubmitReport ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Wrench}
                          onClick={() => setActiveModal('report')}
                        >
                          {request.diagnosis ? 'Update report' : 'Record report'}
                        </Button>
                      ) : (
                        <span className="detail-section__aside">
                          {request.verifiedAt ? 'Verified' : 'Technical record'}
                        </span>
                      )
                    }
                  >
                    {request.diagnosis || request.actionTaken ? (
                      <dl className="detail-grid">
                        <DetailField label="Diagnosis" value={request.diagnosis} wide />
                        <DetailField
                          label="Action / recommendation"
                          value={request.actionTaken}
                          wide
                        />
                        <DetailField label="Parts replaced" value={request.partsReplaced ?? 'None'} wide />
                        {request.technicianFeedback ? (
                          <DetailField
                            label="Technician feedback"
                            value={request.technicianFeedback}
                            wide
                          />
                        ) : null}
                        {request.verifiedAt ? (
                          <>
                            <DetailField label="Verified by" value={request.verifiedBy} />
                            <DetailField
                              label="Verified date"
                              value={formatDateTime(request.verifiedAt)}
                            />
                            <DetailField
                              label="Verification remarks"
                              value={request.verificationRemarks}
                              wide
                            />
                          </>
                        ) : null}
                      </dl>
                    ) : (
                      <p className="review-card__empty">
                        No technician diagnosis or completion report has been submitted yet.
                      </p>
                    )}
                  </DetailSection>
                ) : null}

                {isBorrowing ? (
                  <DetailSection title="Borrowing record">
                    <dl className="detail-grid">
                      <DetailField
                        label="Borrower slip"
                        value={request.borrowerSlipSigned ? 'Signed' : 'Not yet signed'}
                      />
                      <DetailField
                        label="Equipment released"
                        value={
                          request.releasedAt
                            ? formatDateTime(request.releasedAt)
                            : 'Not yet released'
                        }
                      />
                      <DetailField
                        label="Expected return"
                        value={
                          request.expectedReturn ? formatDate(request.expectedReturn) : undefined
                        }
                      />
                      <DetailField
                        label="Actual return"
                        value={
                          request.returnedAt ? formatDateTime(request.returnedAt) : 'Not yet returned'
                        }
                      />
                      <DetailField label="Return condition" value={request.returnCondition} wide />
                    </dl>
                  </DetailSection>
                ) : null}

                <DetailSection
                  title="Administrative review"
                  aside={
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={MessageSquarePlus}
                      onClick={() => setActiveModal('remark')}
                    >
                      Add remark
                    </Button>
                  }
                >
                  <div className="review-grid">
                    <div className="review-card">
                      <p className="review-card__label">Assigned personnel</p>
                      {technician ? (
                        <div className="review-person">
                          <Avatar initials={initialsOf(technician.name)} size={34} />
                          <div>
                            <p className="review-person__name">{technician.name}</p>
                            <p className="review-person__meta">{technician.position}</p>
                          </div>
                        </div>
                      ) : (
                        <p className="review-card__empty">Not yet assigned</p>
                      )}
                      {canAssignRepair ? (
                        <div style={{ marginTop: 8 }}>
                          <Button
                            variant="secondary"
                            size="sm"
                            icon={UserPlus}
                            onClick={() => setActiveModal('assign')}
                          >
                            {technician ? 'Reassign' : 'Assign technician'}
                          </Button>
                        </div>
                      ) : null}
                    </div>
                    <div className="review-card">
                      <p className="review-card__label">Current priority</p>
                      <PriorityBadge priority={request.priority} />
                      <p className="review-card__hint">
                        {isClosed
                          ? 'Ticket is closed.'
                          : 'Administrators can adjust priority at any active stage.'}
                      </p>
                      {!isClosed ? (
                        <div style={{ marginTop: 8 }}>
                          <Button
                            variant="secondary"
                            size="sm"
                            icon={Flag}
                            onClick={() => setActiveModal('priority')}
                          >
                            Change priority
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                  <dl className="detail-grid detail-grid--stacked">
                    <DetailField label="Administrative remarks" value={request.adminRemarks} wide />
                    {request.rejectionReason ? (
                      <DetailField label="Rejection reason" value={request.rejectionReason} wide />
                    ) : null}
                    {request.cancellationReason ? (
                      <DetailField
                        label="Cancellation reason"
                        value={request.cancellationReason}
                        wide
                      />
                    ) : null}
                  </dl>
                </DetailSection>
              </>
            ) : (
              <DetailSection
                title="Request history"
                aside={
                  <span className="detail-section__aside">{request.history.length} events</span>
                }
              >
                <ol className="timeline">
                  {[...request.history].reverse().map((entry) => (
                    <TimelineEntry key={entry.id} entry={entry} />
                  ))}
                </ol>
              </DetailSection>
            )}
          </div>

          <footer className="drawer__footer">
            <div className="drawer__footer-note">
              {canDecide ? (
                <>
                  <Clock3 size={14} />
                  Awaiting administrative decision
                </>
              ) : canVerifyRepair ? (
                <>
                  <ShieldCheck size={14} />
                  Awaiting admin verification
                </>
              ) : (
                <>
                  <ClipboardCheck size={14} />
                  {isRepair && repairStage ? repairStage : request.status} · Updated{' '}
                  {formatDate(request.updatedAt)}
                </>
              )}
            </div>
            <div className="drawer__footer-actions">
              {!isClosed && !canDecide ? (
                <Button variant="ghost" size="sm" onClick={() => setActiveModal('cancel')}>
                  Cancel ticket
                </Button>
              ) : null}
              <Button variant="secondary" onClick={onClose}>
                Close
              </Button>
              {canDecide ? (
                <>
                  <Button variant="danger-outline" onClick={() => setActiveModal('reject')}>
                    Reject
                  </Button>
                  <Button onClick={() => setActiveModal('approve')}>Approve</Button>
                </>
              ) : null}
              {isRepair && repairStage === 'Approved' ? (
                <Button icon={UserPlus} onClick={() => setActiveModal('assign')}>
                  Assign technician
                </Button>
              ) : null}
              {canStartRepair ? (
                <Button icon={Play} onClick={handleStartRepair}>
                  Start repair
                </Button>
              ) : null}
              {isRepair && repairStage === 'In Progress' ? (
                <Button icon={Wrench} onClick={() => setActiveModal('report')}>
                  Completion report
                </Button>
              ) : null}
              {canVerifyRepair ? (
                <Button icon={ShieldCheck} onClick={() => setActiveModal('verify')}>
                  Verify &amp; close
                </Button>
              ) : null}
              {isCctv && cctvStage === 'Approved' ? (
                <Button icon={CalendarClock} onClick={() => setActiveModal('cctv-schedule')}>
                  Schedule review
                </Button>
              ) : null}
              {isCctv && cctvStage === 'Scheduled' ? (
                <Button icon={Play} onClick={handleStartCctv}>
                  Start review
                </Button>
              ) : null}
              {isCctv && (cctvStage === 'In Review' || cctvStage === 'Awaiting Verification') ? (
                <Button icon={ShieldCheck} onClick={() => setActiveModal('cctv-ack')}>
                  Verify acknowledgment
                </Button>
              ) : null}
              {isBorrowing && borrowingStage === 'Approved' ? (
                <Button icon={PackageCheck} onClick={() => setActiveModal('borrow-slip')}>
                  Borrower slip &amp; release
                </Button>
              ) : null}
              {isBorrowing && (borrowingStage === 'Released' || borrowingStage === 'Overdue') ? (
                <Button icon={Undo2} onClick={() => setActiveModal('borrow-return')}>
                  Process return
                </Button>
              ) : null}
            </div>
          </footer>
        </aside>
      </div>

      <ApproveRequestDialog
        request={request}
        open={activeModal === 'approve'}
        onClose={() => setActiveModal(null)}
      />
      <RejectRequestDialog
        request={request}
        open={activeModal === 'reject'}
        onClose={() => setActiveModal(null)}
      />
      <CancelRequestDialog
        request={request}
        open={activeModal === 'cancel'}
        onClose={() => setActiveModal(null)}
      />
      <AddRemarkDialog
        request={request}
        open={activeModal === 'remark'}
        onClose={() => setActiveModal(null)}
      />
      <UpdatePriorityDialog
        request={request}
        open={activeModal === 'priority'}
        onClose={() => setActiveModal(null)}
      />
      <AssignTechnicianModal
        request={request}
        open={activeModal === 'assign'}
        onClose={() => setActiveModal(null)}
      />
      <CompletionReportModal
        request={request}
        open={activeModal === 'report'}
        onClose={() => setActiveModal(null)}
      />
      <VerifyRepairModal
        request={request}
        open={activeModal === 'verify'}
        onClose={() => setActiveModal(null)}
      />
      <ScheduleCctvModal
        request={request}
        open={activeModal === 'cctv-schedule'}
        onClose={() => setActiveModal(null)}
      />
      <CctvAcknowledgmentModal
        request={request}
        open={activeModal === 'cctv-ack'}
        onClose={() => setActiveModal(null)}
      />
      <BorrowerSlipModal
        request={request}
        open={activeModal === 'borrow-slip'}
        onClose={() => setActiveModal(null)}
      />
      <ReturnEquipmentModal
        loan={linkedLoan}
        request={request}
        equipment={linkedEquipment}
        open={activeModal === 'borrow-return'}
        onClose={() => setActiveModal(null)}
      />
    </>
  )

  return createPortal(<div className="ticketing-app">{content}</div>, document.body)
}
