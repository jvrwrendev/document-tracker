export const SERVICE_TYPES = ['Hardware Repair', 'CCTV Review', 'Equipment Borrowing'] as const
export type ServiceType = (typeof SERVICE_TYPES)[number]

export const REQUEST_STATUSES = [
  'Pending',
  'Approved',
  'In Progress',
  'Completed',
  'Rejected',
  'Cancelled',
] as const
export type RequestStatus = (typeof REQUEST_STATUSES)[number]

export const REPAIR_STATUSES = [
  'Pending Review',
  'Approved',
  'Assigned',
  'In Progress',
  'Awaiting Verification',
  'Completed',
  'Rejected',
  'Cancelled',
] as const
export type RepairStatus = (typeof REPAIR_STATUSES)[number]

export const CCTV_STATUSES = [
  'Pending Review',
  'Approved',
  'Scheduled',
  'In Review',
  'Awaiting Verification',
  'Completed',
  'Rejected',
  'Cancelled',
] as const
export type CctvStatus = (typeof CCTV_STATUSES)[number]

export const BORROWING_STATUSES = [
  'Pending Review',
  'Approved',
  'Released',
  'Overdue',
  'Completed',
  'Rejected',
  'Cancelled',
] as const
export type BorrowingStatus = (typeof BORROWING_STATUSES)[number]

export const REQUEST_CATEGORIES = [
  'System Unit',
  'Monitor',
  'Laptop',
  'All-in-One Computer',
  'Printer',
  'Projector',
  'Network & Connectivity',
  'Accessories',
  'CCTV Surveillance',
  'Other',
] as const
export type RequestCategory = (typeof REQUEST_CATEGORIES)[number]

export const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'] as const
export type Priority = (typeof PRIORITIES)[number]

export const EQUIPMENT_CATEGORIES = [
  'System Unit',
  'Monitor',
  'Laptop',
  'All-in-One Computer',
  'Printer',
  'Projector',
  'Accessories',
  'Other',
] as const
export type EquipmentCategory = (typeof EQUIPMENT_CATEGORIES)[number]

export const EQUIPMENT_STATUSES = [
  'Available',
  'Borrowed',
  'Under Repair',
  'Unavailable',
  'Retired',
] as const
export type EquipmentStatus = (typeof EQUIPMENT_STATUSES)[number]

export type Availability = 'Available' | 'On Assignment' | 'On Leave'

export interface Office {
  code: string
  name: string
  shortName: string
  address: string
  contact: string
  email: string
  representative: string
  active: boolean
}

export interface Technician {
  id: string
  name: string
  position: string
  specialization: string[]
  contact: string
  email: string
  availability: Availability
  active: boolean
  capacity: number
}

export interface Equipment {
  id: string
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

export interface EquipmentLoan {
  id: string
  equipmentId: string
  requestId?: string
  borrowerName: string
  officeCode: string
  releasedAt: string
  dueAt: string
  returnedAt?: string
  returnCondition?: string
  borrowedSignature?: string
  returnedSignature?: string
  activity?: string
  purpose?: string
  recommendedApproval?: string
}

export type HistoryTone =
  | 'submitted'
  | 'review'
  | 'approved'
  | 'rejected'
  | 'assigned'
  | 'work'
  | 'completed'
  | 'verified'
  | 'released'
  | 'returned'
  | 'cancelled'
  | 'scheduled'

export interface RequestHistoryEntry {
  id: string
  label: string
  actor: string
  timestamp: string
  note?: string
  tone: HistoryTone
}

export interface ServiceRequest {
  id: string
  ticketNumber: string
  type: ServiceType
  status: RequestStatus
  repairStatus?: RepairStatus
  cctvStatus?: CctvStatus
  borrowingStatus?: BorrowingStatus
  category?: RequestCategory
  priority: Priority
  requesterName: string
  officeCode: string
  officeName: string
  contactNumber: string
  telephoneNumber?: string
  email: string
  ibrNumber: string
  submittedAt: string
  updatedAt: string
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
  preferredSchedule?: string
  scheduledAt?: string
  expectedReturn?: string
  assignedTechnicianId?: string
  assignedAt?: string
  diagnosis?: string
  actionTaken?: string
  partsReplaced?: string
  technicianFeedback?: string
  reportSubmittedAt?: string
  verifiedAt?: string
  verifiedBy?: string
  verificationRemarks?: string
  clientAcknowledged?: boolean
  acknowledgedAt?: string
  acknowledgedBy?: string
  cctvSessionNotes?: string
  formalLetterRef?: string
  recommendedApproval?: string
  borrowerSlipSigned?: boolean
  borrowedSignature?: string
  returnedSignature?: string
  releasedAt?: string
  returnedAt?: string
  returnCondition?: string
  adminRemarks?: string
  rejectionReason?: string
  cancellationReason?: string
  history: RequestHistoryEntry[]
}

export type NotificationCategory =
  | 'Service Requests'
  | 'Approvals'
  | 'CCTV'
  | 'Equipment'
  | 'Repairs'

export interface AppNotification {
  id: string
  title: string
  body: string
  category: NotificationCategory
  timestamp: string
  read: boolean
  requestId?: string
  route: string
}

export type ActivityTone =
  | 'approve'
  | 'reject'
  | 'assign'
  | 'schedule'
  | 'release'
  | 'return'
  | 'verify'
  | 'update'
  | 'review'

export interface Activity {
  id: string
  actor: string
  action: string
  module: string
  record: string
  timestamp: string
  tone: ActivityTone
  requestId?: string
}

export interface AuditLogEntry {
  id: string
  actor: string
  action: string
  module: string
  record: string
  previousValue?: string
  newValue?: string
  timestamp: string
  remarks?: string
  requestId?: string
}

export interface Administrator {
  name: string
  role: string
  email: string
  phone: string
  initials: string
}

export interface SystemSettings {
  systemName: string
  divisionName: string
  organizationName: string
  organizationAddress: string
  officialContact: string
  officialEmail: string
  documentNumbering: {
    serviceRequestPrefix: string
    ibrPrefix: string
    parPrefix: string
    auditLogPrefix: string
    includeYear: boolean
  }
  serviceCategories: string[]
  equipmentCategories: string[]
  requestPriorities: Priority[]
  requestStatuses: RequestStatus[]
  notifications: {
    newServiceRequests: boolean
    pendingApprovals: boolean
    technicianAssignments: boolean
    completedRepairs: boolean
    upcomingCctvReviews: boolean
    equipmentDueDates: boolean
    overdueReturns: boolean
    inventoryChanges: boolean
  }
}
