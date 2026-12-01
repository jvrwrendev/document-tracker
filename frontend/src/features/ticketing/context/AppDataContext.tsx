import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react'
import { NOW } from '../data/format'
import {
  administrator,
  equipment,
  equipmentLoans,
  initialActivities,
  initialAuditLogs,
  initialNotifications,
  initialSettings,
  offices,
  serviceRequests,
  technicians,
} from '../data/mockData'
import type {
  Activity,
  AppNotification,
  AuditLogEntry,
  Availability,
  BorrowingStatus,
  CctvStatus,
  Equipment,
  EquipmentCategory,
  EquipmentLoan,
  EquipmentStatus,
  Office,
  Priority,
  RepairStatus,
  RequestCategory,
  RequestHistoryEntry,
  ServiceRequest,
  ServiceType,
  SystemSettings,
  Technician,
} from '../data/types'

export interface CreateRequestPayload {
  type: ServiceType
  category: RequestCategory
  priority: Priority
  requesterName: string
  officeCode: string
  contactNumber: string
  telephoneNumber?: string
  email: string
  ibrNumber?: string
  summary: string
  details: string
  equipment?: string
  equipmentId?: string
  powerCord?: 'Available' | 'Not Available'
  powerLevel?: 'Stable' | 'Fluctuating' | 'No Power Source'
  incidentDate?: string
  incidentTime?: string
  cctvLocation?: string
  cameraId?: string
  purpose?: string
  activity?: string
  formalLetterRef?: string
  preferredSchedule?: string
  expectedReturn?: string
  adminRemarks?: string
}

export interface AssignTechnicianPayload {
  technicianId: string
  priority?: Priority
  assignmentDate?: string
  remarks?: string
}

export interface CompletionReportPayload {
  diagnosis: string
  actionTaken: string
  partsReplaced?: string
  technicianFeedback?: string
}

export interface VerifyRepairPayload {
  verificationRemarks: string
  equipmentCondition?: string
}

export interface ScheduleCctvPayload {
  scheduledAt: string
  technicianId: string
  cameraId?: string
  cctvLocation?: string
  remarks?: string
}

export interface CompleteCctvPayload {
  acknowledgedBy: string
  sessionNotes: string
  verificationRemarks?: string
}

export interface ReleaseEquipmentPayload {
  equipmentId: string
  activity: string
  purpose: string
  recommendedApproval: string
  borrowedSignature: string
  expectedReturn: string
  remarks?: string
}

export interface ReturnEquipmentPayload {
  loanId?: string
  requestId?: string
  returnDate?: string
  returnedSignature: string
  returnCondition: string
  damaged?: boolean
  verificationRemarks?: string
}

export interface EquipmentPayload {
  name: string
  category: EquipmentCategory
  tagNumber: string
  serialNumber: string
  brand: string
  model: string
  parNumber: string
  parAssignedTo: string
  amount: number
  location: string
  status: EquipmentStatus
  condition: string
  remarks?: string
}

export interface TechnicianPayload {
  name: string
  position: string
  specialization: string[]
  contact: string
  email: string
  availability: Availability
  capacity: number
  active?: boolean
}

export interface OfficePayload {
  code: string
  name: string
  shortName: string
  address: string
  contact: string
  email: string
  representative: string
  active?: boolean
}

interface AppDataState {
  requests: ServiceRequest[]
  technicians: Technician[]
  equipment: Equipment[]
  offices: Office[]
  loans: EquipmentLoan[]
  notifications: AppNotification[]
  activities: Activity[]
  auditLogs: AuditLogEntry[]
  settings: SystemSettings
}

type Action =
  | { type: 'request/create'; payload: CreateRequestPayload; id: string; ticketNumber: string; ibrNumber: string }
  | { type: 'request/approve'; id: string; remarks?: string }
  | { type: 'request/reject'; id: string; reason: string }
  | { type: 'request/cancel'; id: string; reason: string }
  | { type: 'request/remark'; id: string; remark: string }
  | { type: 'request/priority'; id: string; priority: Priority; remarks?: string }
  | { type: 'repair/assign'; id: string; payload: AssignTechnicianPayload }
  | { type: 'repair/start'; id: string; remarks?: string }
  | { type: 'repair/report'; id: string; payload: CompletionReportPayload }
  | { type: 'repair/verify'; id: string; payload: VerifyRepairPayload }
  | { type: 'repair/rework'; id: string; reason: string }
  | { type: 'cctv/schedule'; id: string; payload: ScheduleCctvPayload }
  | { type: 'cctv/start'; id: string }
  | { type: 'cctv/complete'; id: string; payload: CompleteCctvPayload }
  | { type: 'cctv/access'; id: string }
  | { type: 'borrowing/release'; id: string; payload: ReleaseEquipmentPayload }
  | { type: 'borrowing/return'; payload: ReturnEquipmentPayload }
  | { type: 'equipment/add'; id: string; payload: EquipmentPayload }
  | { type: 'equipment/update'; id: string; payload: EquipmentPayload }
  | { type: 'technician/add'; id: string; payload: TechnicianPayload }
  | { type: 'technician/update'; id: string; payload: TechnicianPayload }
  | { type: 'technician/toggle'; id: string }
  | { type: 'office/add'; payload: OfficePayload }
  | { type: 'office/update'; code: string; payload: Omit<OfficePayload, 'code'> }
  | { type: 'office/toggle'; code: string }
  | { type: 'notification/read'; id: string }
  | { type: 'notification/unread'; id: string }
  | { type: 'notification/read-all' }
  | { type: 'settings/update'; settings: SystemSettings; section: string; summary: string }

let uidCounter = 0
function uid(prefix: string): string {
  uidCounter += 1
  return `${prefix}-${Date.now()}-${uidCounter}`
}

let auditCounter = initialAuditLogs.length + 10
function nextAuditId(): string {
  auditCounter += 1
  return `AUD-2026-${String(auditCounter).padStart(4, '0')}`
}

function moduleForRequest(request: ServiceRequest): string {
  switch (request.type) {
    case 'Hardware Repair':
      return 'Repair Management'
    case 'CCTV Review':
      return 'CCTV Review'
    case 'Equipment Borrowing':
      return 'Equipment Borrowing'
    default:
      return 'Service Requests'
  }
}

function appendHistory(
  request: ServiceRequest,
  label: string,
  tone: RequestHistoryEntry['tone'],
  note?: string,
  actor: string = administrator.name,
): RequestHistoryEntry[] {
  return [
    ...request.history,
    {
      id: uid(`${request.id}-h`),
      label,
      actor,
      timestamp: NOW.toISOString(),
      tone,
      note,
    },
  ]
}

export function getEffectiveRepairStatus(request: ServiceRequest): RepairStatus {
  if (request.repairStatus) return request.repairStatus
  switch (request.status) {
    case 'Pending':
      return 'Pending Review'
    case 'Approved':
      return request.assignedTechnicianId ? 'Assigned' : 'Approved'
    case 'In Progress':
      return 'In Progress'
    case 'Completed':
      return 'Completed'
    case 'Rejected':
      return 'Rejected'
    case 'Cancelled':
      return 'Cancelled'
  }
}

export function getEffectiveCctvStatus(request: ServiceRequest): CctvStatus {
  if (request.cctvStatus) return request.cctvStatus
  switch (request.status) {
    case 'Pending':
      return 'Pending Review'
    case 'Approved':
      return request.scheduledAt || request.assignedTechnicianId ? 'Scheduled' : 'Approved'
    case 'In Progress':
      return 'In Review'
    case 'Completed':
      return 'Completed'
    case 'Rejected':
      return 'Rejected'
    case 'Cancelled':
      return 'Cancelled'
  }
}

export function getEffectiveBorrowingStatus(request: ServiceRequest): BorrowingStatus {
  if (request.borrowingStatus) {
    if (
      request.borrowingStatus === 'Released' &&
      !request.returnedAt &&
      request.expectedReturn &&
      new Date(request.expectedReturn).getTime() < NOW.getTime()
    ) {
      return 'Overdue'
    }
    return request.borrowingStatus
  }
  switch (request.status) {
    case 'Pending':
      return 'Pending Review'
    case 'Approved':
      return 'Approved'
    case 'In Progress':
      if (
        !request.returnedAt &&
        request.expectedReturn &&
        new Date(request.expectedReturn).getTime() < NOW.getTime()
      ) {
        return 'Overdue'
      }
      return 'Released'
    case 'Completed':
      return 'Completed'
    case 'Rejected':
      return 'Rejected'
    case 'Cancelled':
      return 'Cancelled'
  }
}

function syncEquipmentForRepair(
  equipmentList: Equipment[],
  requests: ServiceRequest[],
  equipmentId: string | undefined,
  nextStatus: 'Under Repair' | 'Available',
  condition?: string,
): Equipment[] {
  if (!equipmentId) return equipmentList
  return equipmentList.map((item) => {
    if (item.id !== equipmentId) return item
    if (nextStatus === 'Under Repair') {
      if (item.status === 'Borrowed' || item.status === 'Retired') return item
      return { ...item, status: 'Under Repair', condition: 'Under ITSD repair' }
    }
    const stillActive = requests.some(
      (req) =>
        req.equipmentId === equipmentId &&
        req.type === 'Hardware Repair' &&
        (req.status === 'In Progress' ||
          (req.status === 'Approved' && getEffectiveRepairStatus(req) === 'Assigned')),
    )
    if (stillActive || item.status !== 'Under Repair') return item
    return {
      ...item,
      status: 'Available',
      condition: condition || 'Good',
    }
  })
}

function reducer(state: AppDataState, action: Action): AppDataState {
  switch (action.type) {
    case 'request/create': {
      const { payload, id, ticketNumber, ibrNumber } = action
      const office = state.offices.find((entry) => entry.code === payload.officeCode)
      if (!office) return state
      const nowIso = NOW.toISOString()
      const isRepair = payload.type === 'Hardware Repair'
      const isCctv = payload.type === 'CCTV Review'
      const isBorrowing = payload.type === 'Equipment Borrowing'
      const newRequest: ServiceRequest = {
        id,
        ticketNumber,
        type: payload.type,
        status: 'Pending',
        repairStatus: isRepair ? 'Pending Review' : undefined,
        cctvStatus: isCctv ? 'Pending Review' : undefined,
        borrowingStatus: isBorrowing ? 'Pending Review' : undefined,
        category: payload.category,
        priority: payload.priority,
        requesterName: payload.requesterName.trim(),
        officeCode: office.code,
        officeName: office.name,
        contactNumber: payload.contactNumber.trim(),
        telephoneNumber: payload.telephoneNumber?.trim() || office.contact,
        email: payload.email.trim(),
        ibrNumber,
        submittedAt: nowIso,
        updatedAt: nowIso,
        summary: payload.summary.trim(),
        details: payload.details.trim(),
        equipment: payload.equipment?.trim() || undefined,
        equipmentId: payload.equipmentId || undefined,
        powerCord: isRepair ? payload.powerCord ?? 'Available' : undefined,
        powerLevel: isRepair ? payload.powerLevel ?? 'Stable' : undefined,
        incidentDate: isCctv ? payload.incidentDate || nowIso.slice(0, 10) : undefined,
        incidentTime: isCctv ? payload.incidentTime || '09:00' : undefined,
        cctvLocation: isCctv ? payload.cctvLocation?.trim() : undefined,
        cameraId: isCctv ? payload.cameraId?.trim() : undefined,
        purpose: payload.purpose?.trim() || undefined,
        activity: isBorrowing ? payload.activity?.trim() || payload.summary.trim() : undefined,
        formalLetterRef: isBorrowing
          ? payload.formalLetterRef?.trim() || `LTR-${office.code}-2026-${String(state.requests.length + 101)}`
          : undefined,
        preferredSchedule: payload.preferredSchedule || undefined,
        expectedReturn: payload.expectedReturn || undefined,
        adminRemarks: payload.adminRemarks?.trim() || undefined,
        history: [
          {
            id: uid(`${id}-h`),
            label: 'Request logged in admin console',
            actor: administrator.name,
            timestamp: nowIso,
            tone: 'submitted',
            note: `Logged on behalf of ${payload.requesterName.trim()} (${office.shortName}).`,
          },
        ],
      }

      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: `Logged a new ${payload.type.toLowerCase()} request`,
        module: moduleForRequest(newRequest),
        record: ticketNumber,
        timestamp: nowIso,
        tone: 'review',
        requestId: id,
      }

      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Logged service request',
        module: moduleForRequest(newRequest),
        record: ticketNumber,
        previousValue: 'None',
        newValue: `${payload.type} · Pending`,
        timestamp: nowIso,
        remarks: payload.summary.trim(),
        requestId: id,
      }

      const notification: AppNotification = {
        id: uid('ntf'),
        title: `New ${payload.type.toLowerCase()} logged`,
        body: `${ticketNumber} from ${office.name}: ${payload.summary.trim()}.`,
        category: isRepair ? 'Repairs' : isCctv ? 'CCTV' : isBorrowing ? 'Equipment' : 'Service Requests',
        timestamp: nowIso,
        read: false,
        requestId: id,
        route: isRepair ? '/ticketing/repair-management' : isCctv ? '/ticketing/cctv-review' : '/ticketing/equipment-borrowing',
      }

      return {
        ...state,
        requests: [newRequest, ...state.requests],
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
        notifications: [notification, ...state.notifications],
      }
    }

    case 'request/approve': {
      const target = state.requests.find((request) => request.id === action.id)
      if (!target || target.status !== 'Pending') return state
      const remarks = action.remarks?.trim()
      const nowIso = NOW.toISOString()
      const isRepair = target.type === 'Hardware Repair'
      const isCctv = target.type === 'CCTV Review'
      const isBorrowing = target.type === 'Equipment Borrowing'
      const updated: ServiceRequest = {
        ...target,
        status: 'Approved',
        repairStatus: isRepair ? 'Approved' : target.repairStatus,
        cctvStatus: isCctv ? 'Approved' : target.cctvStatus,
        borrowingStatus: isBorrowing ? 'Approved' : target.borrowingStatus,
        recommendedApproval: isBorrowing ? 'ITSD Division Head' : target.recommendedApproval,
        adminRemarks: remarks || target.adminRemarks,
        updatedAt: nowIso,
        history: appendHistory(target, 'Request approved', 'approved', remarks || undefined),
      }
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: 'Approved a service request',
        module: moduleForRequest(target),
        record: target.ticketNumber,
        timestamp: nowIso,
        tone: 'approve',
        requestId: target.id,
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Request approval',
        module: moduleForRequest(target),
        record: target.ticketNumber,
        previousValue: 'Pending Review',
        newValue: 'Approved',
        timestamp: nowIso,
        remarks: remarks || undefined,
        requestId: target.id,
      }
      return {
        ...state,
        requests: state.requests.map((request) => (request.id === target.id ? updated : request)),
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    case 'request/reject': {
      const target = state.requests.find((request) => request.id === action.id)
      if (!target || target.status !== 'Pending' || !action.reason.trim()) return state
      const reason = action.reason.trim()
      const nowIso = NOW.toISOString()
      const isRepair = target.type === 'Hardware Repair'
      const isCctv = target.type === 'CCTV Review'
      const isBorrowing = target.type === 'Equipment Borrowing'
      const updated: ServiceRequest = {
        ...target,
        status: 'Rejected',
        repairStatus: isRepair ? 'Rejected' : target.repairStatus,
        cctvStatus: isCctv ? 'Rejected' : target.cctvStatus,
        borrowingStatus: isBorrowing ? 'Rejected' : target.borrowingStatus,
        rejectionReason: reason,
        adminRemarks: reason,
        updatedAt: nowIso,
        history: appendHistory(target, 'Request rejected', 'rejected', reason),
      }
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: 'Rejected a service request',
        module: moduleForRequest(target),
        record: target.ticketNumber,
        timestamp: nowIso,
        tone: 'reject',
        requestId: target.id,
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Request rejection',
        module: moduleForRequest(target),
        record: target.ticketNumber,
        previousValue: 'Pending Review',
        newValue: 'Rejected',
        timestamp: nowIso,
        remarks: reason,
        requestId: target.id,
      }
      return {
        ...state,
        requests: state.requests.map((request) => (request.id === target.id ? updated : request)),
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    case 'request/cancel': {
      const target = state.requests.find((request) => request.id === action.id)
      if (
        !target ||
        target.status === 'Completed' ||
        target.status === 'Rejected' ||
        target.status === 'Cancelled' ||
        !action.reason.trim()
      ) {
        return state
      }
      const reason = action.reason.trim()
      const nowIso = NOW.toISOString()
      const isRepair = target.type === 'Hardware Repair'
      const isCctv = target.type === 'CCTV Review'
      const isBorrowing = target.type === 'Equipment Borrowing'
      const previousStage = isRepair
        ? getEffectiveRepairStatus(target)
        : isCctv
          ? getEffectiveCctvStatus(target)
          : isBorrowing
            ? getEffectiveBorrowingStatus(target)
            : target.status
      const updated: ServiceRequest = {
        ...target,
        status: 'Cancelled',
        repairStatus: isRepair ? 'Cancelled' : target.repairStatus,
        cctvStatus: isCctv ? 'Cancelled' : target.cctvStatus,
        borrowingStatus: isBorrowing ? 'Cancelled' : target.borrowingStatus,
        cancellationReason: reason,
        adminRemarks: reason,
        updatedAt: nowIso,
        history: appendHistory(target, 'Request cancelled', 'cancelled', reason),
      }
      const nextRequests = state.requests.map((request) =>
        request.id === target.id ? updated : request,
      )
      const nextEquipment = isRepair
        ? syncEquipmentForRepair(state.equipment, nextRequests, target.equipmentId, 'Available')
        : state.equipment
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: 'Cancelled a service request',
        module: moduleForRequest(target),
        record: target.ticketNumber,
        timestamp: nowIso,
        tone: 'reject',
        requestId: target.id,
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Request status change',
        module: moduleForRequest(target),
        record: target.ticketNumber,
        previousValue: previousStage,
        newValue: 'Cancelled',
        timestamp: nowIso,
        remarks: reason,
        requestId: target.id,
      }
      return {
        ...state,
        requests: nextRequests,
        equipment: nextEquipment,
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    case 'request/remark': {
      const target = state.requests.find((request) => request.id === action.id)
      const remark = action.remark.trim()
      if (!target || !remark) return state
      const nowIso = NOW.toISOString()
      const previous = target.adminRemarks ?? 'None'
      const updated: ServiceRequest = {
        ...target,
        adminRemarks: remark,
        updatedAt: nowIso,
        history: appendHistory(target, 'Administrative remark recorded', 'review', remark),
      }
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: 'Added an administrative remark',
        module: moduleForRequest(target),
        record: target.ticketNumber,
        timestamp: nowIso,
        tone: 'review',
        requestId: target.id,
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Added administrative remark',
        module: moduleForRequest(target),
        record: target.ticketNumber,
        previousValue: previous,
        newValue: remark,
        timestamp: nowIso,
        requestId: target.id,
      }
      return {
        ...state,
        requests: state.requests.map((request) => (request.id === target.id ? updated : request)),
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    case 'request/priority': {
      const target = state.requests.find((request) => request.id === action.id)
      if (!target || target.priority === action.priority) return state
      const nowIso = NOW.toISOString()
      const note = action.remarks?.trim()
      const updated: ServiceRequest = {
        ...target,
        priority: action.priority,
        updatedAt: nowIso,
        history: appendHistory(
          target,
          `Priority updated to ${action.priority}`,
          'review',
          note
            ? `Changed from ${target.priority} to ${action.priority}. ${note}`
            : `Changed from ${target.priority} to ${action.priority}.`,
        ),
      }
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: `Updated priority to ${action.priority}`,
        module: moduleForRequest(target),
        record: target.ticketNumber,
        timestamp: nowIso,
        tone: 'update',
        requestId: target.id,
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Priority updated',
        module: moduleForRequest(target),
        record: target.ticketNumber,
        previousValue: target.priority,
        newValue: action.priority,
        timestamp: nowIso,
        remarks: note || undefined,
        requestId: target.id,
      }
      return {
        ...state,
        requests: state.requests.map((request) => (request.id === target.id ? updated : request)),
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    /* ---------------- Phase 2: Repair Management ---------------- */

    case 'repair/assign': {
      const target = state.requests.find((request) => request.id === action.id)
      if (!target || target.type !== 'Hardware Repair') return state
      const stage = getEffectiveRepairStatus(target)
      if (
        stage !== 'Approved' &&
        stage !== 'Assigned' &&
        stage !== 'In Progress' &&
        stage !== 'Awaiting Verification'
      ) {
        return state
      }
      const nextTech = state.technicians.find(
        (tech) => tech.id === action.payload.technicianId && tech.active,
      )
      if (!nextTech) return state
      const prevTech = target.assignedTechnicianId
        ? state.technicians.find((tech) => tech.id === target.assignedTechnicianId)
        : undefined
      const isReassign = Boolean(prevTech && prevTech.id !== nextTech.id)
      const nowIso = NOW.toISOString()
      const nextPriority = action.payload.priority ?? target.priority
      const remarks = action.payload.remarks?.trim()
      const nextRepairStatus: RepairStatus = stage === 'Approved' ? 'Assigned' : stage
      const assignmentTimestamp = action.payload.assignmentDate
        ? `${action.payload.assignmentDate}T09:00:00+08:00`
        : nowIso

      const historyNote = isReassign
        ? `Reassigned from ${prevTech!.name} to ${nextTech.name}.${remarks ? ` ${remarks}` : ''}`
        : `${nextTech.name} assigned to inspect and repair the unit.${remarks ? ` ${remarks}` : ''}`

      const updated: ServiceRequest = {
        ...target,
        assignedTechnicianId: nextTech.id,
        assignedAt: assignmentTimestamp,
        priority: nextPriority,
        repairStatus: nextRepairStatus,
        adminRemarks: remarks || target.adminRemarks,
        updatedAt: nowIso,
        history: appendHistory(
          target,
          isReassign ? 'Technician reassigned' : 'Technician assigned',
          'assigned',
          historyNote,
        ),
      }

      const nextRequests = state.requests.map((request) =>
        request.id === target.id ? updated : request,
      )
      const nextEquipment = syncEquipmentForRepair(
        state.equipment,
        nextRequests,
        target.equipmentId,
        'Under Repair',
      )

      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: isReassign
          ? `Reassigned ${target.ticketNumber} to ${nextTech.name}`
          : `Assigned ${nextTech.name} to repair request`,
        module: 'Repair Management',
        record: target.ticketNumber,
        timestamp: nowIso,
        tone: 'assign',
        requestId: target.id,
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: isReassign ? 'Technician reassignment' : 'Technician assignment',
        module: 'Repair Management',
        record: target.ticketNumber,
        previousValue: prevTech ? prevTech.name : 'Unassigned',
        newValue: nextTech.name,
        timestamp: nowIso,
        remarks: remarks || undefined,
        requestId: target.id,
      }
      const notification: AppNotification = {
        id: uid('ntf'),
        title: isReassign ? 'Technician reassigned' : 'Technician assigned',
        body: `${nextTech.name} is now assigned to ${target.ticketNumber} (${target.summary}).`,
        category: 'Repairs',
        timestamp: nowIso,
        read: false,
        requestId: target.id,
        route: '/ticketing/repair-management',
      }

      return {
        ...state,
        requests: nextRequests,
        equipment: nextEquipment,
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
        notifications: [notification, ...state.notifications],
      }
    }

    case 'repair/start': {
      const target = state.requests.find((request) => request.id === action.id)
      if (!target || target.type !== 'Hardware Repair') return state
      const stage = getEffectiveRepairStatus(target)
      if (stage !== 'Assigned' || !target.assignedTechnicianId) return state
      const tech = state.technicians.find((entry) => entry.id === target.assignedTechnicianId)
      const nowIso = NOW.toISOString()
      const remarks = action.remarks?.trim()
      const updated: ServiceRequest = {
        ...target,
        status: 'In Progress',
        repairStatus: 'In Progress',
        adminRemarks: remarks || target.adminRemarks,
        updatedAt: nowIso,
        history: appendHistory(
          target,
          'Repair work started',
          'work',
          remarks || `${tech?.name ?? 'Assigned technician'} commenced hardware diagnostics and repair.`,
          tech?.name ?? administrator.name,
        ),
      }
      const nextRequests = state.requests.map((request) =>
        request.id === target.id ? updated : request,
      )
      const nextEquipment = syncEquipmentForRepair(
        state.equipment,
        nextRequests,
        target.equipmentId,
        'Under Repair',
      )
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: 'Marked repair work in progress',
        module: 'Repair Management',
        record: target.ticketNumber,
        timestamp: nowIso,
        tone: 'update',
        requestId: target.id,
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Request status change',
        module: 'Repair Management',
        record: target.ticketNumber,
        previousValue: 'Assigned',
        newValue: 'In Progress',
        timestamp: nowIso,
        remarks: remarks || undefined,
        requestId: target.id,
      }
      return {
        ...state,
        requests: nextRequests,
        equipment: nextEquipment,
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    case 'repair/report': {
      const target = state.requests.find((request) => request.id === action.id)
      if (!target || target.type !== 'Hardware Repair') return state
      const stage = getEffectiveRepairStatus(target)
      if (stage !== 'In Progress' && stage !== 'Awaiting Verification') return state
      const diagnosis = action.payload.diagnosis.trim()
      const actionTaken = action.payload.actionTaken.trim()
      if (!diagnosis || !actionTaken) return state

      const tech = state.technicians.find((entry) => entry.id === target.assignedTechnicianId)
      const nowIso = NOW.toISOString()
      const partsReplaced = action.payload.partsReplaced?.trim() || 'None'
      const technicianFeedback = action.payload.technicianFeedback?.trim() || undefined

      const updated: ServiceRequest = {
        ...target,
        status: 'In Progress',
        repairStatus: 'Awaiting Verification',
        diagnosis,
        actionTaken,
        partsReplaced,
        technicianFeedback,
        reportSubmittedAt: nowIso,
        updatedAt: nowIso,
        history: appendHistory(
          target,
          stage === 'Awaiting Verification'
            ? 'Completion report updated'
            : 'Completion report submitted',
          'completed',
          actionTaken,
          tech?.name ?? administrator.name,
        ),
      }

      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: 'Logged technician completion report',
        module: 'Repair Management',
        record: target.ticketNumber,
        timestamp: nowIso,
        tone: 'review',
        requestId: target.id,
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Repair completion report submitted',
        module: 'Repair Management',
        record: target.ticketNumber,
        previousValue: stage,
        newValue: 'Awaiting Verification',
        timestamp: nowIso,
        remarks: `Diagnosis: ${diagnosis}`,
        requestId: target.id,
      }
      const notification: AppNotification = {
        id: uid('ntf'),
        title: 'Repair report awaiting verification',
        body: `${tech?.name ?? 'Assigned technician'} submitted completion details for ${target.ticketNumber}.`,
        category: 'Repairs',
        timestamp: nowIso,
        read: false,
        requestId: target.id,
        route: '/ticketing/repair-management',
      }

      return {
        ...state,
        requests: state.requests.map((request) => (request.id === target.id ? updated : request)),
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
        notifications: [notification, ...state.notifications],
      }
    }

    case 'repair/verify': {
      const target = state.requests.find((request) => request.id === action.id)
      if (!target || target.type !== 'Hardware Repair') return state
      const stage = getEffectiveRepairStatus(target)
      if (stage !== 'Awaiting Verification' || !target.diagnosis || !target.actionTaken) {
        return state
      }
      const nowIso = NOW.toISOString()
      const remarks = action.payload.verificationRemarks.trim()
      const updated: ServiceRequest = {
        ...target,
        status: 'Completed',
        repairStatus: 'Completed',
        verifiedAt: nowIso,
        verifiedBy: administrator.name,
        verificationRemarks: remarks || 'Verified operational and closed by ITSD administration.',
        adminRemarks: remarks || target.adminRemarks,
        updatedAt: nowIso,
        history: appendHistory(
          target,
          'Completion verified and request closed',
          'verified',
          remarks || 'Technician completion report verified by ITSD administration.',
        ),
      }
      const nextRequests = state.requests.map((request) =>
        request.id === target.id ? updated : request,
      )
      const nextEquipment = syncEquipmentForRepair(
        state.equipment,
        nextRequests,
        target.equipmentId,
        'Available',
        action.payload.equipmentCondition || 'Good',
      )
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: 'Verified and closed a repair request',
        module: 'Repair Management',
        record: target.ticketNumber,
        timestamp: nowIso,
        tone: 'verify',
        requestId: target.id,
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Administrative verification',
        module: 'Repair Management',
        record: target.ticketNumber,
        previousValue: 'Awaiting Verification',
        newValue: 'Completed',
        timestamp: nowIso,
        remarks: remarks || undefined,
        requestId: target.id,
      }
      return {
        ...state,
        requests: nextRequests,
        equipment: nextEquipment,
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    case 'repair/rework': {
      const target = state.requests.find((request) => request.id === action.id)
      const reason = action.reason.trim()
      if (!target || target.type !== 'Hardware Repair' || !reason) return state
      const stage = getEffectiveRepairStatus(target)
      if (stage !== 'Awaiting Verification') return state
      const nowIso = NOW.toISOString()
      const updated: ServiceRequest = {
        ...target,
        status: 'In Progress',
        repairStatus: 'In Progress',
        adminRemarks: `Returned for rework: ${reason}`,
        updatedAt: nowIso,
        history: appendHistory(target, 'Returned for rework', 'work', reason),
      }
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: 'Returned repair report for rework',
        module: 'Repair Management',
        record: target.ticketNumber,
        timestamp: nowIso,
        tone: 'review',
        requestId: target.id,
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Repair returned for rework',
        module: 'Repair Management',
        record: target.ticketNumber,
        previousValue: 'Awaiting Verification',
        newValue: 'In Progress',
        timestamp: nowIso,
        remarks: reason,
        requestId: target.id,
      }
      return {
        ...state,
        requests: state.requests.map((request) => (request.id === target.id ? updated : request)),
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    /* ---------------- Phase 3: CCTV Review Management ---------------- */

    case 'cctv/schedule': {
      const target = state.requests.find((request) => request.id === action.id)
      if (!target || target.type !== 'CCTV Review') return state
      const stage = getEffectiveCctvStatus(target)
      if (stage !== 'Approved' && stage !== 'Scheduled' && stage !== 'In Review') return state
      const tech = state.technicians.find(
        (entry) => entry.id === action.payload.technicianId && entry.active,
      )
      if (!tech) return state
      const nowIso = NOW.toISOString()
      const isReschedule = Boolean(target.scheduledAt)
      const remarks = action.payload.remarks?.trim()
      const updated: ServiceRequest = {
        ...target,
        status: stage === 'In Review' ? 'In Progress' : 'Approved',
        cctvStatus: stage === 'In Review' ? 'In Review' : 'Scheduled',
        scheduledAt: action.payload.scheduledAt,
        preferredSchedule: action.payload.scheduledAt,
        assignedTechnicianId: tech.id,
        cameraId: action.payload.cameraId?.trim() || target.cameraId,
        cctvLocation: action.payload.cctvLocation?.trim() || target.cctvLocation,
        adminRemarks: remarks || target.adminRemarks,
        updatedAt: nowIso,
        history: appendHistory(
          target,
          isReschedule ? 'CCTV review rescheduled' : 'CCTV review scheduled',
          'scheduled',
          `${tech.name} assigned as ITSD custodian.${remarks ? ` ${remarks}` : ''}`,
        ),
      }
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: isReschedule ? 'Rescheduled a CCTV review' : 'Scheduled a CCTV review',
        module: 'CCTV Review',
        record: target.ticketNumber,
        timestamp: nowIso,
        tone: 'schedule',
        requestId: target.id,
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'CCTV scheduling change',
        module: 'CCTV Review',
        record: target.ticketNumber,
        previousValue: target.scheduledAt ?? 'Unscheduled',
        newValue: `${action.payload.scheduledAt} · ${tech.name}`,
        timestamp: nowIso,
        remarks: remarks || undefined,
        requestId: target.id,
      }
      const notification: AppNotification = {
        id: uid('ntf'),
        title: isReschedule ? 'CCTV review rescheduled' : 'CCTV review scheduled',
        body: `${target.ticketNumber} assigned to ${tech.name} for onsite review.`,
        category: 'CCTV',
        timestamp: nowIso,
        read: false,
        requestId: target.id,
        route: '/ticketing/cctv-review',
      }
      return {
        ...state,
        requests: state.requests.map((request) => (request.id === target.id ? updated : request)),
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
        notifications: [notification, ...state.notifications],
      }
    }

    case 'cctv/start': {
      const target = state.requests.find((request) => request.id === action.id)
      if (!target || target.type !== 'CCTV Review') return state
      const stage = getEffectiveCctvStatus(target)
      if (stage !== 'Scheduled') return state
      const nowIso = NOW.toISOString()
      const tech = state.technicians.find((entry) => entry.id === target.assignedTechnicianId)
      const updated: ServiceRequest = {
        ...target,
        status: 'In Progress',
        cctvStatus: 'In Review',
        updatedAt: nowIso,
        history: appendHistory(
          target,
          'CCTV review session started',
          'work',
          `Review session opened with authorized office representative under ${tech?.name ?? 'ITSD custodian'}.`,
        ),
      }
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: 'Opened CCTV footage review session',
        module: 'CCTV Review',
        record: target.ticketNumber,
        timestamp: nowIso,
        tone: 'review',
        requestId: target.id,
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Request status change',
        module: 'CCTV Review',
        record: target.ticketNumber,
        previousValue: 'Scheduled',
        newValue: 'In Review',
        timestamp: nowIso,
        requestId: target.id,
      }
      return {
        ...state,
        requests: state.requests.map((request) => (request.id === target.id ? updated : request)),
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    case 'cctv/complete': {
      const target = state.requests.find((request) => request.id === action.id)
      if (!target || target.type !== 'CCTV Review') return state
      const stage = getEffectiveCctvStatus(target)
      if (stage !== 'Scheduled' && stage !== 'In Review' && stage !== 'Awaiting Verification') {
        return state
      }
      const acknowledgedBy = action.payload.acknowledgedBy.trim()
      const sessionNotes = action.payload.sessionNotes.trim()
      if (!acknowledgedBy || !sessionNotes) return state
      const nowIso = NOW.toISOString()
      const remarks = action.payload.verificationRemarks?.trim()
      const updated: ServiceRequest = {
        ...target,
        status: 'Completed',
        cctvStatus: 'Completed',
        clientAcknowledged: true,
        acknowledgedBy,
        acknowledgedAt: nowIso,
        cctvSessionNotes: sessionNotes,
        verifiedAt: nowIso,
        verifiedBy: administrator.name,
        verificationRemarks: remarks || 'Client signed completion acknowledgment verified by ITSD.',
        adminRemarks: remarks || target.adminRemarks,
        updatedAt: nowIso,
        history: appendHistory(
          target,
          'Client acknowledgment verified & review closed',
          'verified',
          `Signed by ${acknowledgedBy}. ${sessionNotes}`,
        ),
      }
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: 'Verified CCTV review acknowledgment',
        module: 'CCTV Review',
        record: target.ticketNumber,
        timestamp: nowIso,
        tone: 'verify',
        requestId: target.id,
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Administrative verification',
        module: 'CCTV Review',
        record: target.ticketNumber,
        previousValue: stage,
        newValue: 'Completed (Acknowledged)',
        timestamp: nowIso,
        remarks: `Acknowledged by ${acknowledgedBy}`,
        requestId: target.id,
      }
      return {
        ...state,
        requests: state.requests.map((request) => (request.id === target.id ? updated : request)),
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    case 'cctv/access': {
      const target = state.requests.find((request) => request.id === action.id)
      if (!target || target.type !== 'CCTV Review') return state
      const nowIso = NOW.toISOString()
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Accessed restricted CCTV record',
        module: 'CCTV Review',
        record: target.ticketNumber,
        previousValue: 'Masked',
        newValue: `Viewed (${target.cameraId ?? 'CCTV'})`,
        timestamp: nowIso,
        remarks: 'Privacy-controlled administrative view logged.',
        requestId: target.id,
      }
      return {
        ...state,
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    /* ---------------- Phase 3: Equipment Borrowing Management ---------------- */

    case 'borrowing/release': {
      const target = state.requests.find((request) => request.id === action.id)
      if (!target || target.type !== 'Equipment Borrowing') return state
      const stage = getEffectiveBorrowingStatus(target)
      if (stage !== 'Approved') return state
      const unit = state.equipment.find((item) => item.id === action.payload.equipmentId)
      // Business Rule #4: Equipment cannot be issued if unavailable
      if (!unit || unit.status !== 'Available') return state
      const signature = action.payload.borrowedSignature.trim()
      if (!signature) return state

      const nowIso = NOW.toISOString()
      const dueIso = action.payload.expectedReturn.includes('T')
        ? action.payload.expectedReturn
        : `${action.payload.expectedReturn}T17:00:00+08:00`

      const newLoan: EquipmentLoan = {
        id: uid('loan'),
        equipmentId: unit.id,
        requestId: target.id,
        borrowerName: target.requesterName,
        officeCode: target.officeCode,
        releasedAt: nowIso,
        dueAt: dueIso,
        borrowedSignature: signature,
        activity: action.payload.activity.trim(),
        purpose: action.payload.purpose.trim(),
        recommendedApproval: action.payload.recommendedApproval.trim(),
      }

      const updatedRequest: ServiceRequest = {
        ...target,
        status: 'In Progress',
        borrowingStatus: 'Released',
        equipmentId: unit.id,
        equipment: `${unit.name} · ${unit.tagNumber}`,
        activity: action.payload.activity.trim(),
        purpose: action.payload.purpose.trim(),
        recommendedApproval: action.payload.recommendedApproval.trim(),
        borrowerSlipSigned: true,
        borrowedSignature: signature,
        releasedAt: nowIso,
        expectedReturn: dueIso,
        adminRemarks: action.payload.remarks?.trim() || target.adminRemarks,
        updatedAt: nowIso,
        history: appendHistory(
          target,
          'Borrower slip signed and equipment released',
          'released',
          `${unit.name} (${unit.tagNumber}, ${unit.parNumber}) released to ${target.requesterName}.`,
        ),
      }

      const nextEquipment = state.equipment.map((item) =>
        item.id === unit.id
          ? {
              ...item,
              status: 'Borrowed' as EquipmentStatus,
              location: target.officeName,
              remarks: `Released to ${target.officeName} under ${target.ticketNumber}.`,
            }
          : item,
      )

      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: 'Released borrowed equipment',
        module: 'Equipment Borrowing',
        record: `${unit.tagNumber} · ${target.officeCode}`,
        timestamp: nowIso,
        tone: 'release',
        requestId: target.id,
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Equipment release',
        module: 'Equipment Borrowing',
        record: `${target.ticketNumber} (${unit.tagNumber})`,
        previousValue: 'Available',
        newValue: `Borrowed by ${target.officeCode}`,
        timestamp: nowIso,
        remarks: `Borrower slip signed by ${signature}`,
        requestId: target.id,
      }
      const notification: AppNotification = {
        id: uid('ntf'),
        title: 'Equipment released',
        body: `${unit.name} (${unit.tagNumber}) was released to ${target.officeName} (${target.ticketNumber}).`,
        category: 'Equipment',
        timestamp: nowIso,
        read: false,
        requestId: target.id,
        route: '/ticketing/equipment-borrowing',
      }

      return {
        ...state,
        requests: state.requests.map((request) =>
          request.id === target.id ? updatedRequest : request,
        ),
        equipment: nextEquipment,
        loans: [newLoan, ...state.loans],
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
        notifications: [notification, ...state.notifications],
      }
    }

    case 'borrowing/return': {
      const { loanId, requestId, returnedSignature, returnCondition, damaged, verificationRemarks } =
        action.payload
      const signature = returnedSignature.trim()
      if (!signature) return state
      const nowIso = action.payload.returnDate
        ? `${action.payload.returnDate}T15:30:00+08:00`
        : NOW.toISOString()

      const matchedLoan = loanId
        ? state.loans.find((item) => item.id === loanId && !item.returnedAt)
        : requestId
          ? state.loans.find((item) => item.requestId === requestId && !item.returnedAt)
          : undefined
      const matchedRequest = requestId
        ? state.requests.find((item) => item.id === requestId)
        : matchedLoan?.requestId
          ? state.requests.find((item) => item.id === matchedLoan.requestId)
          : undefined

      if (!matchedLoan && !matchedRequest) return state

      const targetEquipmentId = matchedLoan?.equipmentId ?? matchedRequest?.equipmentId
      const targetUnit = targetEquipmentId
        ? state.equipment.find((item) => item.id === targetEquipmentId)
        : undefined
      const nextEqStatus: EquipmentStatus = damaged ? 'Under Repair' : 'Available'

      const nextLoans = matchedLoan
        ? state.loans.map((item) =>
            item.id === matchedLoan.id
              ? {
                  ...item,
                  returnedAt: nowIso,
                  returnedSignature: signature,
                  returnCondition,
                }
              : item,
          )
        : state.loans

      const nextRequests = matchedRequest
        ? state.requests.map((request) =>
            request.id === matchedRequest.id
              ? {
                  ...request,
                  status: 'Completed' as const,
                  borrowingStatus: 'Completed' as BorrowingStatus,
                  returnedAt: nowIso,
                  returnedSignature: signature,
                  returnCondition,
                  verifiedAt: nowIso,
                  verifiedBy: administrator.name,
                  verificationRemarks:
                    verificationRemarks?.trim() ||
                    `Equipment return verified (${returnCondition}).`,
                  updatedAt: nowIso,
                  history: appendHistory(
                    request,
                    'Equipment return verified & transaction closed',
                    'returned',
                    `Signed by ${signature}. Condition: ${returnCondition}.`,
                  ),
                }
              : request,
          )
        : state.requests

      const nextEquipment = targetUnit
        ? state.equipment.map((item) =>
            item.id === targetUnit.id
              ? {
                  ...item,
                  status: nextEqStatus,
                  condition: damaged ? 'Needs repair after loan' : returnCondition,
                  location: 'ITSD Equipment Room',
                  remarks: verificationRemarks?.trim() || `Returned on ${nowIso.slice(0, 10)}.`,
                }
              : item,
          )
        : state.equipment

      const recordLabel = matchedRequest
        ? `${matchedRequest.ticketNumber}${targetUnit ? ` (${targetUnit.tagNumber})` : ''}`
        : `${targetUnit?.tagNumber ?? matchedLoan?.id}`

      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: 'Verified returned equipment',
        module: 'Equipment Borrowing',
        record: recordLabel,
        timestamp: nowIso,
        tone: 'return',
        requestId: matchedRequest?.id,
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Equipment return',
        module: 'Equipment Borrowing',
        record: recordLabel,
        previousValue: 'Borrowed',
        newValue: nextEqStatus,
        timestamp: nowIso,
        remarks: `Condition: ${returnCondition}. Signed by ${signature}.`,
        requestId: matchedRequest?.id,
      }

      return {
        ...state,
        loans: nextLoans,
        requests: nextRequests,
        equipment: nextEquipment,
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    /* ---------------- Phase 4: Equipment Inventory ---------------- */

    case 'equipment/add': {
      const nowIso = NOW.toISOString()
      const item: Equipment = {
        id: action.id,
        ...action.payload,
        name: action.payload.name.trim(),
        tagNumber: action.payload.tagNumber.trim().toUpperCase(),
        serialNumber: action.payload.serialNumber.trim().toUpperCase(),
        brand: action.payload.brand.trim(),
        model: action.payload.model.trim(),
        parNumber: action.payload.parNumber.trim().toUpperCase(),
        parAssignedTo: action.payload.parAssignedTo.trim(),
        location: action.payload.location.trim(),
        condition: action.payload.condition.trim(),
        remarks: action.payload.remarks?.trim() || undefined,
      }
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: 'Registered new equipment unit',
        module: 'Equipment Inventory',
        record: `${item.tagNumber} · ${item.name}`,
        timestamp: nowIso,
        tone: 'update',
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Inventory modification',
        module: 'Equipment Inventory',
        record: item.tagNumber,
        previousValue: 'None',
        newValue: `${item.name} (${item.status})`,
        timestamp: nowIso,
        remarks: `PAR: ${item.parNumber} · ${item.location}`,
      }
      return {
        ...state,
        equipment: [item, ...state.equipment],
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    case 'equipment/update': {
      const target = state.equipment.find((item) => item.id === action.id)
      if (!target) return state
      const nowIso = NOW.toISOString()
      const updated: Equipment = {
        ...target,
        ...action.payload,
        name: action.payload.name.trim(),
        tagNumber: action.payload.tagNumber.trim().toUpperCase(),
        serialNumber: action.payload.serialNumber.trim().toUpperCase(),
        brand: action.payload.brand.trim(),
        model: action.payload.model.trim(),
        parNumber: action.payload.parNumber.trim().toUpperCase(),
        parAssignedTo: action.payload.parAssignedTo.trim(),
        location: action.payload.location.trim(),
        condition: action.payload.condition.trim(),
        remarks: action.payload.remarks?.trim() || undefined,
      }
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: 'Updated equipment inventory record',
        module: 'Equipment Inventory',
        record: `${updated.tagNumber} · ${updated.name}`,
        timestamp: nowIso,
        tone: 'update',
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Inventory modification',
        module: 'Equipment Inventory',
        record: updated.tagNumber,
        previousValue: `${target.status} · ${target.location}`,
        newValue: `${updated.status} · ${updated.location}`,
        timestamp: nowIso,
        remarks: updated.remarks,
      }
      return {
        ...state,
        equipment: state.equipment.map((item) => (item.id === target.id ? updated : item)),
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    /* ---------------- Phase 4: Technician Management ---------------- */

    case 'technician/add': {
      const nowIso = NOW.toISOString()
      const tech: Technician = {
        id: action.id,
        name: action.payload.name.trim(),
        position: action.payload.position.trim(),
        specialization: action.payload.specialization,
        contact: action.payload.contact.trim(),
        email: action.payload.email.trim(),
        availability: action.payload.availability,
        capacity: action.payload.capacity,
        active: action.payload.active ?? true,
      }
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: 'Added ITSD technician record',
        module: 'Technician Management',
        record: tech.name,
        timestamp: nowIso,
        tone: 'update',
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Technician record created',
        module: 'Technician Management',
        record: tech.name,
        previousValue: 'None',
        newValue: `${tech.position} (${tech.availability})`,
        timestamp: nowIso,
      }
      return {
        ...state,
        technicians: [...state.technicians, tech],
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    case 'technician/update': {
      const target = state.technicians.find((item) => item.id === action.id)
      if (!target) return state
      const nowIso = NOW.toISOString()
      const updated: Technician = {
        ...target,
        name: action.payload.name.trim(),
        position: action.payload.position.trim(),
        specialization: action.payload.specialization,
        contact: action.payload.contact.trim(),
        email: action.payload.email.trim(),
        availability: action.payload.availability,
        capacity: action.payload.capacity,
        active: action.payload.active ?? target.active,
      }
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: 'Updated technician record',
        module: 'Technician Management',
        record: updated.name,
        timestamp: nowIso,
        tone: 'update',
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Technician record updated',
        module: 'Technician Management',
        record: updated.name,
        previousValue: `${target.availability} (cap ${target.capacity})`,
        newValue: `${updated.availability} (cap ${updated.capacity})`,
        timestamp: nowIso,
      }
      return {
        ...state,
        technicians: state.technicians.map((item) => (item.id === target.id ? updated : item)),
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    case 'technician/toggle': {
      const target = state.technicians.find((item) => item.id === action.id)
      if (!target) return state
      const nowIso = NOW.toISOString()
      const nextActive = !target.active
      const updated: Technician = {
        ...target,
        active: nextActive,
        availability: nextActive ? 'Available' : 'On Leave',
      }
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: nextActive ? 'Activated technician record' : 'Deactivated technician record',
        module: 'Technician Management',
        record: target.name,
        timestamp: nowIso,
        tone: 'update',
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: nextActive ? 'Technician activated' : 'Technician deactivated',
        module: 'Technician Management',
        record: target.name,
        previousValue: target.active ? 'Active' : 'Inactive',
        newValue: nextActive ? 'Active' : 'Inactive',
        timestamp: nowIso,
      }
      return {
        ...state,
        technicians: state.technicians.map((item) => (item.id === target.id ? updated : item)),
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    /* ---------------- Phase 4: Office Management ---------------- */

    case 'office/add': {
      const code = action.payload.code.trim().toUpperCase()
      if (!code || state.offices.some((o) => o.code.toUpperCase() === code)) return state
      const nowIso = NOW.toISOString()
      const office: Office = {
        code,
        name: action.payload.name.trim(),
        shortName: action.payload.shortName.trim() || action.payload.name.trim(),
        address: action.payload.address.trim(),
        contact: action.payload.contact.trim(),
        email: action.payload.email.trim(),
        representative: action.payload.representative.trim(),
        active: action.payload.active ?? true,
      }
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: 'Registered government office',
        module: 'Office Management',
        record: `${office.code} · ${office.shortName}`,
        timestamp: nowIso,
        tone: 'update',
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Office registered',
        module: 'Office Management',
        record: office.code,
        previousValue: 'None',
        newValue: office.name,
        timestamp: nowIso,
      }
      return {
        ...state,
        offices: [...state.offices, office],
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    case 'office/update': {
      const target = state.offices.find((o) => o.code === action.code)
      if (!target) return state
      const nowIso = NOW.toISOString()
      const updated: Office = {
        ...target,
        name: action.payload.name.trim(),
        shortName: action.payload.shortName.trim() || action.payload.name.trim(),
        address: action.payload.address.trim(),
        contact: action.payload.contact.trim(),
        email: action.payload.email.trim(),
        representative: action.payload.representative.trim(),
        active: action.payload.active ?? target.active,
      }
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: 'Updated office details',
        module: 'Office Management',
        record: updated.name,
        timestamp: nowIso,
        tone: 'update',
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Office record updated',
        module: 'Office Management',
        record: updated.code,
        previousValue: `${target.representative} · ${target.contact}`,
        newValue: `${updated.representative} · ${updated.contact}`,
        timestamp: nowIso,
      }
      return {
        ...state,
        offices: state.offices.map((o) => (o.code === target.code ? updated : o)),
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    case 'office/toggle': {
      const target = state.offices.find((o) => o.code === action.code)
      if (!target) return state
      const nowIso = NOW.toISOString()
      const nextActive = !target.active
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: nextActive ? 'Activated office record' : 'Deactivated office record',
        module: 'Office Management',
        record: target.name,
        timestamp: nowIso,
        tone: 'update',
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'Office status changed',
        module: 'Office Management',
        record: target.code,
        previousValue: target.active ? 'Active' : 'Inactive',
        newValue: nextActive ? 'Active' : 'Inactive',
        timestamp: nowIso,
      }
      return {
        ...state,
        offices: state.offices.map((o) => (o.code === target.code ? { ...o, active: nextActive } : o)),
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    /* ---------------- Phase 5: Notifications & System Settings ---------------- */

    case 'notification/read':
      return {
        ...state,
        notifications: state.notifications.map((notification) =>
          notification.id === action.id ? { ...notification, read: true } : notification,
        ),
      }

    case 'notification/unread':
      return {
        ...state,
        notifications: state.notifications.map((notification) =>
          notification.id === action.id ? { ...notification, read: false } : notification,
        ),
      }

    case 'notification/read-all':
      return {
        ...state,
        notifications: state.notifications.map((notification) => ({
          ...notification,
          read: true,
        })),
      }

    case 'settings/update': {
      const nowIso = NOW.toISOString()
      const activity: Activity = {
        id: uid('act'),
        actor: administrator.name,
        action: `Updated ${action.section.toLowerCase()}`,
        module: 'System Settings',
        record: action.section,
        timestamp: nowIso,
        tone: 'update',
      }
      const audit: AuditLogEntry = {
        id: nextAuditId(),
        actor: administrator.name,
        action: 'System configuration change',
        module: 'System Settings',
        record: action.section,
        previousValue: 'Previous configuration',
        newValue: action.summary,
        timestamp: nowIso,
        remarks: `Saved via System Settings (${action.section}).`,
      }
      return {
        ...state,
        settings: action.settings,
        activities: [activity, ...state.activities],
        auditLogs: [audit, ...state.auditLogs],
      }
    }

    default:
      return state
  }
}

interface AppDataContextValue {
  state: AppDataState
  createRequest: (payload: CreateRequestPayload) => { id: string; ticketNumber: string; ibrNumber: string }
  approveRequest: (id: string, remarks?: string) => void
  rejectRequest: (id: string, reason: string) => void
  cancelRequest: (id: string, reason: string) => void
  addAdminRemark: (id: string, remark: string) => void
  updateRequestPriority: (id: string, priority: Priority, remarks?: string) => void
  assignTechnician: (id: string, payload: AssignTechnicianPayload) => void
  startRepairWork: (id: string, remarks?: string) => void
  submitCompletionReport: (id: string, payload: CompletionReportPayload) => void
  verifyAndCloseRepair: (id: string, payload: VerifyRepairPayload) => void
  returnRepairForRework: (id: string, reason: string) => void
  scheduleCctvReview: (id: string, payload: ScheduleCctvPayload) => void
  startCctvReview: (id: string) => void
  completeCctvAcknowledgment: (id: string, payload: CompleteCctvPayload) => void
  logCctvPrivacyAccess: (id: string) => void
  releaseBorrowedEquipment: (id: string, payload: ReleaseEquipmentPayload) => void
  processEquipmentReturn: (payload: ReturnEquipmentPayload) => void
  addEquipment: (payload: EquipmentPayload) => string
  updateEquipment: (id: string, payload: EquipmentPayload) => void
  addTechnician: (payload: TechnicianPayload) => string
  updateTechnician: (id: string, payload: TechnicianPayload) => void
  toggleTechnicianActive: (id: string) => void
  addOffice: (payload: OfficePayload) => void
  updateOffice: (code: string, payload: Omit<OfficePayload, 'code'>) => void
  toggleOfficeActive: (code: string) => void
  markNotificationRead: (id: string) => void
  markNotificationUnread: (id: string) => void
  markAllNotificationsRead: () => void
  updateSettings: (settings: SystemSettings, section: string, summary: string) => void
  pendingCount: number
  unreadCount: number
  awaitingVerificationCount: number
}

const AppDataContext = createContext<AppDataContextValue | null>(null)

const initialState: AppDataState = {
  requests: serviceRequests,
  technicians,
  equipment,
  offices,
  loans: equipmentLoans,
  notifications: initialNotifications,
  activities: initialActivities,
  auditLogs: initialAuditLogs,
  settings: initialSettings,
}

let cachedSessionState: AppDataState | null = null

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(
    (prev: AppDataState, action: Action) => {
      const next = reducer(prev, action)
      cachedSessionState = next
      return next
    },
    initialState,
    (base) => cachedSessionState ?? base,
  )

  const createRequest = useCallback(
    (payload: CreateRequestPayload) => {
      const nextNum =
        state.requests.reduce((max, item) => {
          const match = item.ticketNumber.match(/(\d+)$/)
          return Math.max(max, match ? Number(match[1]) : 1000)
        }, 1000) + 1
      const nextIbrNum =
        state.requests.reduce((max, item) => {
          const match = item.ibrNumber.match(/(\d+)$/)
          return Math.max(max, match ? Number(match[1]) : 2000)
        }, 2000) + 1
      const id = `req-${String(state.requests.length + 1).padStart(3, '0')}-${Date.now().toString().slice(-3)}`
      const { serviceRequestPrefix, ibrPrefix, includeYear } = state.settings.documentNumbering
      const yearPart = includeYear ? '2026-' : ''
      const ticketNumber = `${serviceRequestPrefix}-${yearPart}${nextNum}`
      const ibrNumber = payload.ibrNumber?.trim() || `${ibrPrefix}-${yearPart}${nextIbrNum}`
      dispatch({ type: 'request/create', payload, id, ticketNumber, ibrNumber })
      return { id, ticketNumber, ibrNumber }
    },
    [state.requests, state.settings.documentNumbering],
  )

  const approveRequest = useCallback((id: string, remarks?: string) => {
    dispatch({ type: 'request/approve', id, remarks })
  }, [])

  const rejectRequest = useCallback((id: string, reason: string) => {
    dispatch({ type: 'request/reject', id, reason })
  }, [])

  const cancelRequest = useCallback((id: string, reason: string) => {
    dispatch({ type: 'request/cancel', id, reason })
  }, [])

  const addAdminRemark = useCallback((id: string, remark: string) => {
    dispatch({ type: 'request/remark', id, remark })
  }, [])

  const updateRequestPriority = useCallback((id: string, priority: Priority, remarks?: string) => {
    dispatch({ type: 'request/priority', id, priority, remarks })
  }, [])

  const assignTechnician = useCallback((id: string, payload: AssignTechnicianPayload) => {
    dispatch({ type: 'repair/assign', id, payload })
  }, [])

  const startRepairWork = useCallback((id: string, remarks?: string) => {
    dispatch({ type: 'repair/start', id, remarks })
  }, [])

  const submitCompletionReport = useCallback((id: string, payload: CompletionReportPayload) => {
    dispatch({ type: 'repair/report', id, payload })
  }, [])

  const verifyAndCloseRepair = useCallback((id: string, payload: VerifyRepairPayload) => {
    dispatch({ type: 'repair/verify', id, payload })
  }, [])

  const returnRepairForRework = useCallback((id: string, reason: string) => {
    dispatch({ type: 'repair/rework', id, reason })
  }, [])

  const scheduleCctvReview = useCallback((id: string, payload: ScheduleCctvPayload) => {
    dispatch({ type: 'cctv/schedule', id, payload })
  }, [])

  const startCctvReview = useCallback((id: string) => {
    dispatch({ type: 'cctv/start', id })
  }, [])

  const completeCctvAcknowledgment = useCallback((id: string, payload: CompleteCctvPayload) => {
    dispatch({ type: 'cctv/complete', id, payload })
  }, [])

  const logCctvPrivacyAccess = useCallback((id: string) => {
    dispatch({ type: 'cctv/access', id })
  }, [])

  const releaseBorrowedEquipment = useCallback((id: string, payload: ReleaseEquipmentPayload) => {
    dispatch({ type: 'borrowing/release', id, payload })
  }, [])

  const processEquipmentReturn = useCallback((payload: ReturnEquipmentPayload) => {
    dispatch({ type: 'borrowing/return', payload })
  }, [])

  const addEquipment = useCallback(
    (payload: EquipmentPayload) => {
      const id = `eq-${String(state.equipment.length + 1).padStart(2, '0')}-${Date.now().toString().slice(-3)}`
      dispatch({ type: 'equipment/add', id, payload })
      return id
    },
    [state.equipment.length],
  )

  const updateEquipment = useCallback((id: string, payload: EquipmentPayload) => {
    dispatch({ type: 'equipment/update', id, payload })
  }, [])

  const addTechnician = useCallback(
    (payload: TechnicianPayload) => {
      const id = `t-${state.technicians.length + 1}-${Date.now().toString().slice(-3)}`
      dispatch({ type: 'technician/add', id, payload })
      return id
    },
    [state.technicians.length],
  )

  const updateTechnician = useCallback((id: string, payload: TechnicianPayload) => {
    dispatch({ type: 'technician/update', id, payload })
  }, [])

  const toggleTechnicianActive = useCallback((id: string) => {
    dispatch({ type: 'technician/toggle', id })
  }, [])

  const addOffice = useCallback((payload: OfficePayload) => {
    dispatch({ type: 'office/add', payload })
  }, [])

  const updateOffice = useCallback((code: string, payload: Omit<OfficePayload, 'code'>) => {
    dispatch({ type: 'office/update', code, payload })
  }, [])

  const toggleOfficeActive = useCallback((code: string) => {
    dispatch({ type: 'office/toggle', code })
  }, [])

  const markNotificationRead = useCallback((id: string) => {
    dispatch({ type: 'notification/read', id })
  }, [])

  const markNotificationUnread = useCallback((id: string) => {
    dispatch({ type: 'notification/unread', id })
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    dispatch({ type: 'notification/read-all' })
  }, [])

  const updateSettings = useCallback(
    (settings: SystemSettings, section: string, summary: string) => {
      dispatch({ type: 'settings/update', settings, section, summary })
    },
    [],
  )

  const value = useMemo<AppDataContextValue>(() => {
    const pendingCount = state.requests.filter((request) => request.status === 'Pending').length
    const unreadCount = state.notifications.filter((notification) => !notification.read).length
    const awaitingVerificationCount = state.requests.filter(
      (request) =>
        request.type === 'Hardware Repair' &&
        getEffectiveRepairStatus(request) === 'Awaiting Verification',
    ).length
    return {
      state,
      createRequest,
      approveRequest,
      rejectRequest,
      cancelRequest,
      addAdminRemark,
      updateRequestPriority,
      assignTechnician,
      startRepairWork,
      submitCompletionReport,
      verifyAndCloseRepair,
      returnRepairForRework,
      scheduleCctvReview,
      startCctvReview,
      completeCctvAcknowledgment,
      logCctvPrivacyAccess,
      releaseBorrowedEquipment,
      processEquipmentReturn,
      addEquipment,
      updateEquipment,
      addTechnician,
      updateTechnician,
      toggleTechnicianActive,
      addOffice,
      updateOffice,
      toggleOfficeActive,
      markNotificationRead,
      markNotificationUnread,
      markAllNotificationsRead,
      updateSettings,
      pendingCount,
      unreadCount,
      awaitingVerificationCount,
    }
  }, [
    state,
    createRequest,
    approveRequest,
    rejectRequest,
    cancelRequest,
    addAdminRemark,
    updateRequestPriority,
    assignTechnician,
    startRepairWork,
    submitCompletionReport,
    verifyAndCloseRepair,
    returnRepairForRework,
    scheduleCctvReview,
    startCctvReview,
    completeCctvAcknowledgment,
    logCctvPrivacyAccess,
    releaseBorrowedEquipment,
    processEquipmentReturn,
    addEquipment,
    updateEquipment,
    addTechnician,
    updateTechnician,
    toggleTechnicianActive,
    addOffice,
    updateOffice,
    toggleOfficeActive,
    markNotificationRead,
    markNotificationUnread,
    markAllNotificationsRead,
    updateSettings,
  ])

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useAppData(): AppDataContextValue {
  const context = useContext(AppDataContext)
  if (!context) throw new Error('useAppData must be used within AppDataProvider')
  return context
}
