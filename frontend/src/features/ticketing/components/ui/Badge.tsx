import type {
  Availability,
  BorrowingStatus,
  CctvStatus,
  EquipmentStatus,
  Priority,
  RepairStatus,
  RequestStatus,
  ServiceType,
} from '../../data/types'
import { SERVICE_TYPE_META } from '../../config/navigation'
import { cx } from '../../lib/cx'

const STATUS_CLASS: Record<RequestStatus, string> = {
  Pending: 'badge--pending',
  Approved: 'badge--approved',
  'In Progress': 'badge--progress',
  Completed: 'badge--completed',
  Rejected: 'badge--rejected',
  Cancelled: 'badge--cancelled',
}

export function StatusBadge({ status, dot = true }: { status: RequestStatus; dot?: boolean }) {
  return (
    <span className={cx('badge', 'status-badge', STATUS_CLASS[status])}>
      {dot ? <span className="badge__dot" aria-hidden="true" /> : null}
      {status}
    </span>
  )
}

const REPAIR_STATUS_CLASS: Record<RepairStatus, string> = {
  'Pending Review': 'badge--pending',
  Approved: 'badge--approved',
  Assigned: 'badge--assigned',
  'In Progress': 'badge--progress',
  'Awaiting Verification': 'badge--verification',
  Completed: 'badge--completed',
  Rejected: 'badge--rejected',
  Cancelled: 'badge--cancelled',
}

export const REPAIR_STATUS_LABELS: Record<RepairStatus, string> = {
  'Pending Review': 'Pending',
  Approved: 'Approved',
  Assigned: 'Assigned',
  'In Progress': 'In Progress',
  'Awaiting Verification': 'Awaiting Review',
  Completed: 'Completed',
  Rejected: 'Rejected',
  Cancelled: 'Cancelled',
}

export function RepairStatusBadge({ status, dot = true }: { status: RepairStatus; dot?: boolean }) {
  return (
    <span className={cx('badge', 'status-badge', 'repair-badge', REPAIR_STATUS_CLASS[status])}>
      {dot ? <span className="badge__dot" aria-hidden="true" /> : null}
      {REPAIR_STATUS_LABELS[status]}
    </span>
  )
}

const CCTV_STATUS_CLASS: Record<CctvStatus, string> = {
  'Pending Review': 'badge--pending',
  Approved: 'badge--approved',
  Scheduled: 'badge--assigned',
  'In Review': 'badge--progress',
  'Awaiting Verification': 'badge--verification',
  Completed: 'badge--completed',
  Rejected: 'badge--rejected',
  Cancelled: 'badge--cancelled',
}

export const CCTV_STATUS_LABELS: Record<CctvStatus, string> = {
  'Pending Review': 'Pending',
  Approved: 'Approved',
  Scheduled: 'Scheduled',
  'In Review': 'In Review',
  'Awaiting Verification': 'Awaiting Review',
  Completed: 'Completed',
  Rejected: 'Rejected',
  Cancelled: 'Cancelled',
}

export function CctvStatusBadge({ status, dot = true }: { status: CctvStatus; dot?: boolean }) {
  return (
    <span className={cx('badge', 'status-badge', CCTV_STATUS_CLASS[status])}>
      {dot ? <span className="badge__dot" aria-hidden="true" /> : null}
      {CCTV_STATUS_LABELS[status]}
    </span>
  )
}

const BORROWING_STATUS_CLASS: Record<BorrowingStatus, string> = {
  'Pending Review': 'badge--pending',
  Approved: 'badge--approved',
  Released: 'badge--progress',
  Overdue: 'badge--rejected',
  Completed: 'badge--completed',
  Rejected: 'badge--rejected',
  Cancelled: 'badge--cancelled',
}

export const BORROWING_STATUS_LABELS: Record<BorrowingStatus, string> = {
  'Pending Review': 'Pending',
  Approved: 'Approved',
  Released: 'Released',
  Overdue: 'Overdue',
  Completed: 'Completed',
  Rejected: 'Rejected',
  Cancelled: 'Cancelled',
}

export function BorrowingStatusBadge({
  status,
  dot = true,
}: {
  status: BorrowingStatus
  dot?: boolean
}) {
  return (
    <span className={cx('badge', 'status-badge', BORROWING_STATUS_CLASS[status])}>
      {dot ? <span className="badge__dot" aria-hidden="true" /> : null}
      {BORROWING_STATUS_LABELS[status]}
    </span>
  )
}

const EQUIPMENT_STATUS_CLASS: Record<EquipmentStatus, string> = {
  Available: 'badge--approved',
  Borrowed: 'badge--progress',
  'Under Repair': 'badge--pending',
  Unavailable: 'badge--rejected',
  Retired: 'badge--cancelled',
}

export function EquipmentStatusBadge({
  status,
  dot = true,
}: {
  status: EquipmentStatus
  dot?: boolean
}) {
  return (
    <span className={cx('badge', 'status-badge', EQUIPMENT_STATUS_CLASS[status])}>
      {dot ? <span className="badge__dot" aria-hidden="true" /> : null}
      {status}
    </span>
  )
}

const PRIORITY_CLASS: Record<Priority, string> = {
  Low: 'priority--low',
  Medium: 'priority--medium',
  High: 'priority--high',
  Urgent: 'priority--urgent',
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={cx('badge', 'priority-badge', PRIORITY_CLASS[priority])}>
      <span className="badge__dot" aria-hidden="true" />
      {priority}
    </span>
  )
}

export function TypeBadge({ type, short = false }: { type: ServiceType; short?: boolean }) {
  const meta = SERVICE_TYPE_META[type]
  const Icon = meta.icon
  return (
    <span className="type-badge">
      <Icon size={13} strokeWidth={2} aria-hidden="true" />
      {short ? meta.shortLabel : meta.label}
    </span>
  )
}

const AVAILABILITY_CLASS: Record<Availability, string> = {
  Available: 'availability--available',
  'On Assignment': 'availability--assigned',
  'On Leave': 'availability--leave',
}

export function AvailabilityBadge({ availability }: { availability: Availability }) {
  return (
    <span className={cx('badge', 'availability-badge', AVAILABILITY_CLASS[availability])}>
      <span className="badge__dot" aria-hidden="true" />
      {availability}
    </span>
  )
}

export function CountBadge({ value, tone = 'neutral' }: { value: number; tone?: 'neutral' | 'accent' }) {
  return <span className={cx('count-badge', `count-badge--${tone}`)}>{value}</span>
}
