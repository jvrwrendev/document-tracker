import { NOW } from '../data/format'
import type {
  Equipment,
  EquipmentLoan,
  Office,
  RequestStatus,
  ServiceRequest,
  ServiceType,
  Technician,
} from '../data/types'

export type RangeKey = '7d' | '30d' | '90d' | 'year'
export type TypeFilter = ServiceType | 'All'

export const RANGE_OPTIONS: { value: RangeKey; label: string }[] = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: 'year', label: 'This year' },
]

export const TYPE_FILTER_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: 'All', label: 'All service types' },
  { value: 'Hardware Repair', label: 'Hardware Repair' },
  { value: 'CCTV Review', label: 'CCTV Review' },
  { value: 'Equipment Borrowing', label: 'Equipment Borrowing' },
]

export function rangeStart(range: RangeKey): Date {
  if (range === 'year') return new Date('2026-01-01T00:00:00+08:00')
  const days = range === '7d' ? 7 : range === '30d' ? 30 : 90
  return new Date(NOW.getTime() - days * 86400000)
}

export function rangeLabel(range: RangeKey): string {
  return RANGE_OPTIONS.find((option) => option.value === range)?.label ?? 'Last 90 days'
}

export function filterRequests(
  requests: ServiceRequest[],
  range: RangeKey,
  type: TypeFilter,
): ServiceRequest[] {
  const start = rangeStart(range).getTime()
  return requests.filter((request) => {
    const submitted = new Date(request.submittedAt).getTime()
    const inRange = submitted >= start && submitted <= NOW.getTime()
    const matchesType = type === 'All' || request.type === type
    return inRange && matchesType
  })
}

export interface DashboardStats {
  total: number
  pending: number
  approved: number
  inProgress: number
  completed: number
  rejected: number
  cancelled: number
  previousTotal: number | null
  totalChange: number | null
}

export function getDashboardStats(
  requests: ServiceRequest[],
  range: RangeKey,
  type: TypeFilter,
): DashboardStats {
  const filtered = filterRequests(requests, range, type)
  const counts = filtered.reduce<Record<RequestStatus, number>>(
    (acc, request) => {
      acc[request.status] += 1
      return acc
    },
    { Pending: 0, Approved: 0, 'In Progress': 0, Completed: 0, Rejected: 0, Cancelled: 0 },
  )

  let previousTotal: number | null = null
  let totalChange: number | null = null

  if (range !== 'year') {
    const start = rangeStart(range).getTime()
    const duration = NOW.getTime() - start
    const previousStart = start - duration
    previousTotal = requests.filter((request) => {
      const submitted = new Date(request.submittedAt).getTime()
      return (
        submitted >= previousStart &&
        submitted < start &&
        (type === 'All' || request.type === type)
      )
    }).length
    totalChange =
      previousTotal === 0 ? null : ((filtered.length - previousTotal) / previousTotal) * 100
  }

  return {
    total: filtered.length,
    pending: counts.Pending,
    approved: counts.Approved,
    inProgress: counts['In Progress'],
    completed: counts.Completed,
    rejected: counts.Rejected,
    cancelled: counts.Cancelled,
    previousTotal,
    totalChange,
  }
}

export function percentage(part: number, total: number): number {
  if (total === 0) return 0
  return Math.round((part / total) * 100)
}

export interface DistributionSlice {
  type: ServiceType
  count: number
  percent: number
}

export function getDistribution(requests: ServiceRequest[]): DistributionSlice[] {
  const total = requests.length
  const types: ServiceType[] = ['Hardware Repair', 'CCTV Review', 'Equipment Borrowing']
  return types.map((type) => {
    const count = requests.filter((request) => request.type === type).length
    return { type, count, percent: percentage(count, total) }
  })
}

export interface TrendPoint {
  key: string
  label: string
  repair: number
  cctv: number
  borrowing: number
  total: number
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function getMonthlyTrends(requests: ServiceRequest[], type: TypeFilter): TrendPoint[] {
  const shiftedNow = new Date(NOW.getTime() + 8 * 3600 * 1000)
  const year = shiftedNow.getUTCFullYear()
  const currentMonth = shiftedNow.getUTCMonth()

  const points: TrendPoint[] = []
  for (let offset = 5; offset >= 0; offset -= 1) {
    const monthIndex = currentMonth - 1 - offset
    const date = new Date(Date.UTC(year, monthIndex, 1))
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
    points.push({
      key,
      label: MONTH_NAMES[date.getUTCMonth()],
      repair: 0,
      cctv: 0,
      borrowing: 0,
      total: 0,
    })
  }

  const byKey = new Map(points.map((point) => [point.key, point]))

  requests.forEach((request) => {
    const shifted = new Date(new Date(request.submittedAt).getTime() + 8 * 3600 * 1000)
    const key = `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, '0')}`
    const point = byKey.get(key)
    if (!point) return
    if (type !== 'All' && request.type !== type) return
    if (request.type === 'Hardware Repair') point.repair += 1
    if (request.type === 'CCTV Review') point.cctv += 1
    if (request.type === 'Equipment Borrowing') point.borrowing += 1
    point.total += 1
  })

  return points
}

export interface TechnicianWorkloadRow {
  technician: Technician
  active: number
  pending: number
  inProgress: number
  completed: number
  totalAssigned: number
  utilization: number
}

export function getTechnicianWorkload(
  requests: ServiceRequest[],
  technicians: Technician[],
): TechnicianWorkloadRow[] {
  return technicians
    .map((technician) => {
      const assigned = requests.filter((request) => request.assignedTechnicianId === technician.id)
      const pending = assigned.filter((request) => request.status === 'Approved').length
      const inProgress = assigned.filter((request) => request.status === 'In Progress').length
      const completed = assigned.filter((request) => request.status === 'Completed').length
      const active = pending + inProgress
      return {
        technician,
        active,
        pending,
        inProgress,
        completed,
        totalAssigned: assigned.length,
        utilization: Math.min(100, Math.round((active / technician.capacity) * 100)),
      }
    })
    .sort((a, b) => b.active - a.active || b.completed - a.completed || a.technician.name.localeCompare(b.technician.name))
}

export interface OverdueReturnRow {
  loan: EquipmentLoan
  equipment: Equipment
  office: Office
  daysLate: number
}

export function getOverdueReturns(
  loans: EquipmentLoan[],
  equipment: Equipment[],
  offices: Office[],
): OverdueReturnRow[] {
  return loans
    .filter((loan) => !loan.returnedAt && new Date(loan.dueAt).getTime() < NOW.getTime())
    .map((loan) => {
      const item = equipment.find((entry) => entry.id === loan.equipmentId)
      const office = offices.find((entry) => entry.code === loan.officeCode)
      const daysLate = Math.max(0, Math.floor((NOW.getTime() - new Date(loan.dueAt).getTime()) / 86400000))
      return item && office ? { loan, equipment: item, office, daysLate } : null
    })
    .filter((row): row is OverdueReturnRow => row !== null)
    .sort((a, b) => b.daysLate - a.daysLate)
}


