import type { Permission } from '@/types';
import type { BackupRecord, SystemHealth, SystemSettings } from '@/features/profile/types/profile';
import type { NotificationItem } from '@/features/notifications/types/notification';
import type { AuditLogItem } from '@/features/system-admin/audit-logs/types/audit-log';
import type { Office } from '@/features/system-admin/offices/types/office';
import type { EmployeeSummary, UserAccount } from '@/features/system-admin/users/types/user';
import type { DocumentTypeRecord } from '@/features/system-admin/document-type/types/document-type';
import type { RoleDefinition, RoleSummary } from '@/features/system-admin/roles-permissions/types/role';
import type { DocumentListItem, DocumentRecipient } from '@/features/documents/types/document';
import type { AuthUser } from '@/features/authentication/api/authApi';
import { PERMISSION_LABELS } from '@/features/system-admin/roles-permissions/types/role';

const now = new Date();
function iso(offsetDays = 0, hour = 9): string {
  const d = new Date(now);
  d.setDate(d.getDate() + offsetDays);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
}

export const MOCK_PASSWORD = 'admin123';

export const seedOffices: Office[] = [
  { id: 'office-cmo', name: "City Mayor's Office", code: 'CMO', type: 'main', headName: 'Maria Santos', description: 'Main office', isActive: true, createdAt: iso(-120), updatedAt: iso(-5), _count: { employees: 2 } },
  { id: 'office-ceo', name: 'City Engineering Office', code: 'CEO', type: 'main', headName: 'Juan Dela Cruz', description: 'Engineering services', isActive: true, createdAt: iso(-120), updatedAt: iso(-5), _count: { employees: 2 } },
  { id: 'office-hr', name: 'Human Resource Office', code: 'HRMO', type: 'main', headName: 'Ana Reyes', description: 'Human resources', isActive: true, createdAt: iso(-120), updatedAt: iso(-5), _count: { employees: 1 } },
  { id: 'office-rec', name: 'Records Office', code: 'REC', type: 'unit', headName: 'Pedro Garcia', description: 'Records management', isActive: true, createdAt: iso(-120), updatedAt: iso(-5), _count: { employees: 1 } },
];

export const seedEmployees: EmployeeSummary[] = [
  { id: 'emp-sa', employeeNo: 'EMP-0001', firstName: 'Maria', middleName: null, lastName: 'Santos', position: 'System Administrator', email: 'system.admin@lgu.gov.ph', phone: '09170000001', officeId: 'office-cmo', office: { id: 'office-cmo', name: "City Mayor's Office", code: 'CMO', type: 'main', isActive: true }, isActive: true, hiredAt: iso(-365), createdAt: iso(-365), updatedAt: iso(-1), user: { id: 'user-sa', username: 'system.admin', role: 'SYSTEM_ADMIN', status: 'ACTIVE' } },
  { id: 'emp-oa', employeeNo: 'EMP-0002', firstName: 'Juan', middleName: null, lastName: 'Dela Cruz', position: 'Office Administrator', email: 'office.admin@lgu.gov.ph', phone: '09170000002', officeId: 'office-ceo', office: { id: 'office-ceo', name: 'City Engineering Office', code: 'CEO', type: 'main', isActive: true }, isActive: true, hiredAt: iso(-300), createdAt: iso(-300), updatedAt: iso(-1), user: { id: 'user-oa', username: 'office.admin', role: 'OFFICE_ADMIN', status: 'ACTIVE' } },
  { id: 'emp-enc', employeeNo: 'EMP-0003', firstName: 'Ana', middleName: null, lastName: 'Reyes', position: 'Document Encoder', email: 'document.encoder@lgu.gov.ph', phone: '09170000003', officeId: 'office-hr', office: { id: 'office-hr', name: 'Human Resource Office', code: 'HRMO', type: 'main', isActive: true }, isActive: true, hiredAt: iso(-240), createdAt: iso(-240), updatedAt: iso(-1), user: { id: 'user-enc', username: 'document.encoder', role: 'DOCUMENT_ENCODER', status: 'ACTIVE' } },
  { id: 'emp-off', employeeNo: 'EMP-0004', firstName: 'Pedro', middleName: null, lastName: 'Garcia', position: 'Document Officer', email: 'document.officer@lgu.gov.ph', phone: '09170000004', officeId: 'office-rec', office: { id: 'office-rec', name: 'Records Office', code: 'REC', type: 'unit', isActive: true }, isActive: true, hiredAt: iso(-200), createdAt: iso(-200), updatedAt: iso(-1), user: { id: 'user-off', username: 'document.officer', role: 'DOCUMENT_OFFICER', status: 'ACTIVE' } },
];

export const seedUsers: UserAccount[] = seedEmployees.map(e => ({
  id: e.user!.id,
  username: e.user!.username,
  email: e.email,
  role: e.user!.role as UserAccount['role'],
  status: e.user!.status as UserAccount['status'],
  employeeId: e.id,
  employee: e,
  createdAt: e.createdAt,
  updatedAt: e.updatedAt,
}));

export const seedAuthUsers: AuthUser[] = seedEmployees.map(e => ({
  id: e.user!.id,
  email: e.email,
  username: e.user!.username,
  role: e.user!.role,
  status: e.user!.status,
  mustChangePassword: false,
  permissions: [],
  officeId: e.officeId,
  office: e.office ? { id: e.office.id, name: e.office.name, code: e.office.code, type: e.office.type } : null,
  position: e.position,
  employeeId: e.id,
  firstName: e.firstName,
  middleName: e.middleName,
  lastName: e.lastName,
  phone: e.phone,
  avatarColor: 'bg-brand-600',
  createdAt: e.createdAt,
}));

export const seedDocumentTypes: DocumentTypeRecord[] = [
  { id: 'dt-memo', codes: ['memo'], name: 'Memorandum', description: 'Internal memorandum', isActive: true, createdAt: iso(-120), updatedAt: iso(-5), _count: { documents: 2 } },
  { id: 'dt-letter', codes: ['letter'], name: 'Letter', description: 'Formal letter', isActive: true, createdAt: iso(-120), updatedAt: iso(-5), _count: { documents: 1 } },
  { id: 'dt-report', codes: ['report'], name: 'Report', description: 'Reports', isActive: true, createdAt: iso(-120), updatedAt: iso(-5), _count: { documents: 1 } },
];

function recipient(office: Office, status: 'pending' | 'received', receivedAt: string | null = null, note: string | null = null): DocumentRecipient {
  return {
    id: `recipient-${office.id}-${Math.random().toString(36).slice(2, 8)}`,
    officeId: office.id,
    office: { id: office.id, name: office.name, code: office.code },
    officeName: office.name,
    officeCode: office.code,
    status,
    receivedById: status === 'received' ? 'user-off' : null,
    receivedAt,
    remarks: status === 'received' ? 'Received and logged.' : null,
    note,
    noteById: note ? 'user-off' : null,
    noteAt: note ? iso(-1) : null,
    createdAt: iso(-10),
    updatedAt: iso(-1),
  };
}

const officeById = (id: string) => seedOffices.find(o => o.id === id)!;

export const seedDocuments: DocumentListItem[] = [
  {
    id: 'doc-001', trackingNumber: 'DMS-2026-0001', documentNumber: 'CMO-2026-001', title: 'City-wide infrastructure inspection schedule', description: 'Schedule and coordination memo for infrastructure inspections.', type: 'memo' as any, typeId: 'dt-memo', classification: 'internal', priority: 'high', source: 'internal', status: 'registered', senderName: 'Maria Santos', tags: ['infrastructure', 'inspection'], originatingOfficeId: 'office-cmo', originatingOfficeName: "City Mayor's Office", destinationsAllOffices: false,
    recipients: [recipient(officeById('office-ceo'), 'pending'), recipient(officeById('office-rec'), 'received', iso(-2))],
    encodedById: 'user-enc', receivedById: null, dateReceived: null, dueDate: iso(5), attachmentCount: 1, counts: { archives: 0 }, createdAt: iso(-4), updatedAt: iso(-1),
  },
  {
    id: 'doc-002', trackingNumber: 'DMS-2026-0002', documentNumber: 'CEO-2026-014', title: 'Engineering budget variance report', description: 'Quarterly variance report for engineering projects.', type: 'report' as any, typeId: 'dt-report', classification: 'confidential', priority: 'normal', source: 'internal', status: 'received', senderName: 'Juan Dela Cruz', tags: ['budget'], originatingOfficeId: 'office-ceo', originatingOfficeName: 'City Engineering Office', destinationsAllOffices: false,
    recipients: [recipient(officeById('office-cmo'), 'received', iso(-3)), recipient(officeById('office-rec'), 'received', iso(-2))],
    encodedById: 'user-oa', receivedById: 'user-off', dateReceived: iso(-2), dueDate: iso(10), attachmentCount: 0, counts: { archives: 0 }, createdAt: iso(-6), updatedAt: iso(-2),
  },
  {
    id: 'doc-003', trackingNumber: 'DMS-2026-0003', documentNumber: 'HRMO-2026-007', title: 'New employee onboarding checklist', description: 'HR onboarding requirements for new hires.', type: 'memo' as any, typeId: 'dt-memo', classification: 'internal', priority: 'low', source: 'internal', status: 'archived', senderName: 'Ana Reyes', tags: ['hr', 'onboarding'], originatingOfficeId: 'office-hr', originatingOfficeName: 'Human Resource Office', destinationsAllOffices: true,
    recipients: [recipient(officeById('office-cmo'), 'received', iso(-12)), recipient(officeById('office-ceo'), 'received', iso(-11)), recipient(officeById('office-rec'), 'received', iso(-10))],
    encodedById: 'user-enc', receivedById: 'user-off', dateReceived: iso(-10), dueDate: null, attachmentCount: 0, counts: { archives: 1 }, createdAt: iso(-15), updatedAt: iso(-9),
  },
  {
    id: 'doc-004', trackingNumber: 'DMS-2026-0004', documentNumber: 'EXT-2026-101', title: 'External agency coordination letter', description: 'Letter from partner agency requesting coordination.', type: 'letter' as any, typeId: 'dt-letter', classification: 'public', priority: 'urgent', source: 'external', status: 'registered', senderName: 'External Partner Agency', tags: ['external'], originatingOfficeId: null, originatingOfficeName: null, destinationsAllOffices: false,
    recipients: [recipient(officeById('office-cmo'), 'pending'), recipient(officeById('office-rec'), 'pending')],
    encodedById: 'user-enc', receivedById: null, dateReceived: null, dueDate: iso(-1), attachmentCount: 0, counts: { archives: 0 }, createdAt: iso(-2), updatedAt: iso(-2),
  },
];

export const seedNotifications: NotificationItem[] = [
  { id: 'notif-001', userId: 'user-sa', type: 'document', title: 'New document routed', message: 'A new document was routed to your office.', link: '/documents/doc-001', read: false, readAt: null, createdAt: iso(-1) },
  { id: 'notif-002', userId: 'user-oa', type: 'system', title: 'Role permissions updated', message: 'Your role permissions were refreshed.', link: '/roles', read: true, readAt: iso(0), createdAt: iso(-2) },
  { id: 'notif-003', userId: 'user-enc', type: 'reminder', title: 'Overdue document', message: 'doc-004 is overdue for receipt.', link: '/documents/doc-004', read: false, readAt: null, createdAt: iso(0) },
];

export const seedAuditLogs: AuditLogItem[] = [
  { id: 'audit-001', action: 'document.register', module: 'Documents', description: 'Registered document doc-001', targetId: 'doc-001', targetType: 'Document', ipAddress: '127.0.0.1', userAgent: 'mock', metadata: null, actorId: 'user-enc', actor: { id: 'user-enc', email: 'document.encoder@lgu.gov.ph', username: 'document.encoder', role: 'DOCUMENT_ENCODER', fullName: 'Ana Reyes', position: 'Document Encoder', avatarColor: 'bg-brand-600' }, createdAt: iso(-4) },
  { id: 'audit-002', action: 'document.receive', module: 'Documents', description: 'Received document doc-002', targetId: 'doc-002', targetType: 'Document', ipAddress: '127.0.0.1', userAgent: 'mock', metadata: null, actorId: 'user-off', actor: { id: 'user-off', email: 'document.officer@lgu.gov.ph', username: 'document.officer', role: 'DOCUMENT_OFFICER', fullName: 'Pedro Garcia', position: 'Document Officer', avatarColor: 'bg-brand-600' }, createdAt: iso(-2) },
];

export const seedSystemSettings: SystemSettings = {
  id: 'settings-system', systemName: 'CityDocs DMS', organizationName: 'Local Government Unit', organizationLogoUrl: null, contactEmail: 'dms@lgu.gov.ph', contactPhone: '088-000-0000', contactAddress: 'City Hall', language: 'en', dateFormat: 'MMM d, yyyy', timezone: 'Asia/Manila', trackingPrefix: 'DMS', trackingYearFormat: 'YYYY', trackingNumberPadding: 4, defaultDocumentPriority: 'normal', maxAttachmentSizeMb: 10, allowedAttachmentTypes: ['application/pdf', 'image/png', 'image/jpeg'], documentRegistrationPrefs: null, autoArchiveEnabled: true, autoArchiveDays: 7, retentionPolicyDays: 365, smtpHost: null, smtpPort: null, smtpSecure: false, smtpUser: null, smtpFromEmail: null, smtpFromName: null, emailNotificationsEnabled: false, hasSmtpPassword: false, passwordMinLength: 8, passwordRequireUppercase: true, passwordRequireLowercase: true, passwordRequireNumber: true, passwordRequireSymbol: false, sessionTimeoutMinutes: 60, loginAttemptLimit: 5, loginLockoutMinutes: 15, updatedById: null, createdAt: iso(-120), updatedAt: iso(-1),
};

export const seedBackups: BackupRecord[] = [];

export const seedSystemHealth: SystemHealth = {
  database: { status: 'healthy', size: 'Mock mode' },
  api: { status: 'healthy', responseMs: 12 },
  activeSessions: 1,
  server: { uptimeSeconds: 3600, memoryMb: 128, nodeVersion: 'mock', platform: 'browser' },
  lastBackup: null,
};