import { MOCK_DB_KEY } from './config';
import {
  seedAuditLogs,
  seedAuthUsers,
  seedBackups,
  seedDocumentTypes,
  seedDocuments,
  seedEmployees,
  seedNotifications,
  seedOffices,
  seedSystemHealth,
  seedSystemSettings,
  seedUsers,
} from './seed';
import type { Permission } from '@/types';
import type { AuthUser } from '@/features/authentication/api/authApi';
import type { BackupRecord, SystemHealth, SystemSettings } from '@/features/profile/types/profile';
import type { NotificationItem } from '@/features/notifications/types/notification';
import type { AuditLogItem } from '@/features/system-admin/audit-logs/types/audit-log';
import type { Office } from '@/features/system-admin/offices/types/office';
import type { EmployeeSummary, UserAccount } from '@/features/system-admin/users/types/user';
import type { DocumentTypeRecord } from '@/features/system-admin/document-type/types/document-type';
import type { RoleDefinition, RoleSummary } from '@/features/system-admin/roles-permissions/types/role';
import { PERMISSION_LABELS } from '@/features/system-admin/roles-permissions/types/role';
import type { DocumentListItem, DocumentRecipient } from '@/features/documents/types/document';
import type { NotificationPrefs } from '@/features/profile/types/profile';

export interface MockSession {
  user: AuthUser;
  sessionId: string;
  createdAt: string;
}

export interface MockDb {
  version: number;
  offices: Office[];
  employees: EmployeeSummary[];
  users: UserAccount[];
  roles: RoleDefinition[];
  roleSummaries: RoleSummary[];
  documentTypes: DocumentTypeRecord[];
  documents: DocumentListItem[];
  notifications: NotificationItem[];
  auditLogs: AuditLogItem[];
  settings: SystemSettings;
  notificationPrefs: Record<string, NotificationPrefs & { id: string; userId: string }>;
  sessions: Array<{ id: string; userId: string; createdAt: string; lastUsedAt: string | null; expiresAt: string; revokedAt: string | null; current: boolean }>;
  backups: BackupRecord[];
  health: SystemHealth;
  drafts: Record<string, { id: string; formKey: string; payload: Record<string, unknown>; status: 'DRAFT' | 'SUBMITTED'; createdAt: string; updatedAt: string }>;
  passwords: Record<string, string>;
  backupPayloads: Record<string, string>;
  counters: { document: number; recipient: number; notification: number; audit: number; backup: number; session: number };
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function buildRoles(): { roles: RoleDefinition[]; summaries: RoleSummary[] } {
  const permissions = Object.keys(PERMISSION_LABELS as Record<string, string>);
  const reserved = new Set(['roles.create', 'roles.delete', 'backup.view', 'backup.create', 'backup.restore']);
  const assignable = permissions.filter(p => !reserved.has(p));
  const modules = Array.from(new Set(assignable.map(p => p.split('.')[0]))).map(module => ({
    module: module.charAt(0).toUpperCase() + module.slice(1),
    permissions: assignable.filter(p => p.split('.')[0] === module).map(p => ({ key: p as Permission, module: module.charAt(0).toUpperCase() + module.slice(1), action: p.split('.')[1] })),
  }));
  const catalogPermissions = assignable.map(p => ({ key: p as Permission, module: p.split('.')[0].charAt(0).toUpperCase() + p.split('.')[0].slice(1), action: p.split('.')[1] }));
  const defs: Array<{ id: string; name: string; description: string; permissions: string[] }> = [
    { id: 'role-system-admin', name: 'System Administrator', description: 'Full system access.', permissions: assignable },
    { id: 'role-office-admin', name: 'Office Administrator', description: 'Office-scoped administration.', permissions: assignable.filter(p => !p.startsWith('users.') && !p.startsWith('offices.') && !p.startsWith('roles.') && !p.startsWith('permissions.') && !p.startsWith('settings.') && !p.startsWith('audit.') && !p.startsWith('backup.')) },
    { id: 'role-document-encoder', name: 'Document Encoder', description: 'Registers and maintains documents.', permissions: ['dashboard.view', 'documents.view', 'documents.create', 'documents.edit', 'inbox.view', 'outbox.view'] },
    { id: 'role-document-officer', name: 'Document Officer', description: 'Receives routed documents.', permissions: ['dashboard.view', 'documents.view', 'documents.receive', 'inbox.view', 'outbox.view', 'tracking.view'] },
  ];
  const roles: RoleDefinition[] = defs.map(def => ({ id: def.id, name: def.name, description: def.description, userCount: seedUsers.filter(u => u.role === def.name.toUpperCase().replace(/ /g, '_') || true).length, permissions: def.permissions }));
  // Fix userCount dynamically later not needed for seed; recalc below.
  const userCounts = new Map<string, number>();
  seedUsers.forEach(u => {
    const roleId = u.role === 'SYSTEM_ADMIN' ? 'role-system-admin' : u.role === 'OFFICE_ADMIN' ? 'role-office-admin' : u.role === 'DOCUMENT_ENCODER' ? 'role-document-encoder' : 'role-document-officer';
    userCounts.set(roleId, (userCounts.get(roleId) ?? 0) + 1);
  });
  roles.forEach(r => { r.userCount = userCounts.get(r.id) ?? 0; });
  const summaries: RoleSummary[] = roles.map(({ permissions, ...rest }) => rest);
  // Store catalog indirectly not in DB; roles service generates.
  void modules; void catalogPermissions; void assignable; void reserved;
  return { roles, summaries };
}

function defaultNotificationPrefs(userId: string): NotificationPrefs & { id: string; userId: string } {
  return { id: `np-${userId}`, userId, incomingDocuments: true, receiptAcknowledged: true, recipientNotes: true, overdueDocuments: true, archivedDocuments: true, soundEffects: true, emailEnabled: true };
}

function makeSeedDb(): MockDb {
  const { roles } = buildRoles();
  const summaries = roles.map(({ permissions, ...rest }) => rest);
  const counters = { document: seedDocuments.length, recipient: seedDocuments.flatMap(d => d.recipients).length, notification: seedNotifications.length, audit: seedAuditLogs.length, backup: 0, session: 1 };
  const db: MockDb = {
    version: 1,
    offices: clone(seedOffices),
    employees: clone(seedEmployees),
    users: clone(seedUsers),
    roles,
    roleSummaries: summaries,
    documentTypes: clone(seedDocumentTypes),
    documents: clone(seedDocuments),
    notifications: clone(seedNotifications),
    auditLogs: clone(seedAuditLogs),
    settings: clone(seedSystemSettings),
    notificationPrefs: Object.fromEntries(seedUsers.map(u => [u.id, defaultNotificationPrefs(u.id)])),
    sessions: [],
    backups: clone(seedBackups),
    health: clone(seedSystemHealth),
    drafts: {},
    passwords: {},
    backupPayloads: {},
    counters,
  };
  return db;
}

export function loadDb(): MockDb {
  try {
    const raw = window.localStorage.getItem(MOCK_DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MockDb;
      if (parsed && parsed.version === 1) return parsed;
    }
  } catch {
    // Fall back to seed.
  }
  const seeded = makeSeedDb();
  saveDb(seeded);
  return seeded;
}

export function saveDb(db: MockDb): void {
  try {
    window.localStorage.setItem(MOCK_DB_KEY, JSON.stringify(db));
  } catch {
    // Ignore quota errors.
  }
}

export function resetDb(): MockDb {
  const seeded = makeSeedDb();
  saveDb(seeded);
  return seeded;
}

export function cloneValue<T>(value: T): T {
  return clone(value);
}