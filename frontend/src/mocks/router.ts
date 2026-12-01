import { USE_MOCK_DATA, MOCK_LATENCY_MS } from './config';
import { MockApiError } from './errors';
import { loadDb, saveDb, cloneValue } from './db';
import { seedAuthUsers, MOCK_PASSWORD } from './seed';
import type { AuthUser } from '@/features/authentication/api/authApi';
import type { UserAccount, EmployeeSummary, CreateUserPayload, UpdateUserPayload } from '@/features/system-admin/users/types/user';
import type { Office } from '@/features/system-admin/offices/types/office';
import type { DocumentListItem, DocumentRecipient, DocumentListResponse, InboxListResponse, OutboxListResponse } from '@/features/documents/types/document';
import { PERMISSION_LABELS } from '@/features/system-admin/roles-permissions/types/role';

type Db = ReturnType<typeof loadDb>;

const delay = (ms = MOCK_LATENCY_MS) => new Promise(resolve => setTimeout(resolve, ms));

function parseBody(init?: RequestInit): any {
  if (!init?.body) return undefined;
  if (typeof init.body === 'string') {
    try { return JSON.parse(init.body); } catch { return init.body; }
  }
  return init.body;
}

function paginate<T>(items: T[], page = 1, pageSize = 20): { items: T[]; total: number; page: number; pageSize: number } {
  const p = Math.max(1, page);
  const ps = Math.max(1, pageSize);
  const start = (p - 1) * ps;
  return { items: items.slice(start, start + ps), total: items.length, page: p, pageSize: ps };
}

function currentUser(db: Db): AuthUser {
  try {
    const raw = window.localStorage.getItem('dms.mock-session.v1');
    if (raw) {
      const session = JSON.parse(raw) as { userId: string };
      const user = db.users.find(u => u.id === session.userId);
      if (user) return toAuthUser(db, user);
    }
  } catch {}
  throw new MockApiError(401, 'Not authenticated');
}

function toAuthUser(db: Db, user: UserAccount): AuthUser {
  const role = db.roles.find(r => r.id === (user.role === 'SYSTEM_ADMIN' ? 'role-system-admin' : user.role === 'OFFICE_ADMIN' ? 'role-office-admin' : user.role === 'DOCUMENT_ENCODER' ? 'role-document-encoder' : 'role-document-officer'));
  const permissions = role?.permissions ?? [];
  const employee = user.employee ?? db.employees.find(e => e.id === user.employeeId) ?? null;
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    role: user.role,
    status: user.status,
    mustChangePassword: false,
    permissions,
    officeId: employee?.officeId ?? null,
    office: employee?.office ? { id: employee.office.id, name: employee.office.name, code: employee.office.code, type: employee.office.type } : null,
    position: employee?.position ?? null,
    employeeId: user.employeeId,
    firstName: employee?.firstName ?? null,
    middleName: employee?.middleName ?? null,
    lastName: employee?.lastName ?? null,
    phone: employee?.phone ?? null,
    avatarColor: 'bg-brand-600',
    createdAt: user.createdAt,
  };
}

function requirePermission(user: AuthUser, permission: string) {
  if (!(user.permissions ?? []).includes(permission)) throw new MockApiError(403, 'Forbidden');
}

function addAudit(db: Db, user: AuthUser, action: string, module: string, description: string, targetId: string | null = null, targetType: string | null = null, metadata: unknown = null) {
  db.counters.audit += 1;
  db.auditLogs.unshift({
    id: `audit-${db.counters.audit}`,
    action,
    module,
    description,
    targetId,
    targetType,
    ipAddress: '127.0.0.1',
    userAgent: 'mock-browser',
    metadata,
    actorId: user.id,
    actor: {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
      fullName: user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.username ?? user.email ?? user.id,
      position: user.position,
      avatarColor: user.avatarColor ?? 'bg-brand-600',
    },
    createdAt: new Date().toISOString(),
  });
}

function addNotification(db: Db, userId: string, type: 'document' | 'system' | 'reminder', title: string, message: string, link: string | null = null) {
  db.counters.notification += 1;
  db.notifications.unshift({
    id: `notif-${db.counters.notification}`,
    userId,
    type,
    title,
    message,
    link,
    read: false,
    readAt: null,
    createdAt: new Date().toISOString(),
  });
}

function usersByRole(db: Db, role: string): UserAccount[] {
  return db.users.filter(u => u.role === role);
}

function officeName(db: Db, id: string | null): string | null {
  return id ? db.offices.find(o => o.id === id)?.name ?? null : null;
}

function normalizeDocument(doc: DocumentListItem): DocumentListItem {
  return cloneValue(doc);
}

function filterDocuments(db: Db, user: AuthUser, filters: any): DocumentListItem[] {
  let docs = db.documents.filter(doc => {
    if (user.role === 'SYSTEM_ADMIN') return true;
    if (doc.encodedById === user.id) return true;
    if (doc.originatingOfficeId && doc.originatingOfficeId === user.officeId) return true;
    return doc.recipients.some(r => r.officeId === user.officeId);
  });
  if (filters?.status) docs = docs.filter(d => d.status === filters.status);
  if (filters?.statuses?.length) docs = docs.filter(d => filters.statuses.includes(d.status));
  if (filters?.typeId) docs = docs.filter(d => d.typeId === filters.typeId);
  if (filters?.typeCode) docs = docs.filter(d => d.type === filters.typeCode);
  if (filters?.classification) docs = docs.filter(d => d.classification === filters.classification);
  if (filters?.priority) docs = docs.filter(d => d.priority === filters.priority);
  if (filters?.source) docs = docs.filter(d => d.source === filters.source);
  if (filters?.originatingOfficeId) docs = docs.filter(d => d.originatingOfficeId === filters.originatingOfficeId);
  if (filters?.encodedById) docs = docs.filter(d => d.encodedById === filters.encodedById);
  if (filters?.receivedById) docs = docs.filter(d => d.receivedById === filters.receivedById);
  if (filters?.recipientOfficeId) docs = docs.filter(d => d.recipients.some(r => r.officeId === filters.recipientOfficeId));
  if (filters?.recipientStatus) docs = docs.filter(d => d.recipients.some(r => r.officeId === user.officeId && r.status === filters.recipientStatus));
  if (filters?.receiptState) docs = docs.filter(d => {
    const active = d.recipients.filter(r => r.officeId !== null);
    const received = active.filter(r => r.status === 'received').length;
    const state = active.length === 0 || received === 0 ? 'awaiting' : received === active.length ? 'fully_received' : 'partial';
    return state === filters.receiptState;
  });
  if (filters?.dateFrom) docs = docs.filter(d => new Date(d.createdAt).getTime() >= new Date(filters.dateFrom).getTime());
  if (filters?.dateTo) docs = docs.filter(d => new Date(d.createdAt).getTime() <= new Date(filters.dateTo).getTime());
  if (filters?.search) {
    const q = String(filters.search).toLowerCase();
    docs = docs.filter(d => [d.trackingNumber, d.documentNumber, d.title, d.description, d.senderName, ...(d.tags ?? [])].filter(Boolean).some(v => String(v).toLowerCase().includes(q)));
  }
  const sortBy = filters?.sortBy ?? 'createdAt';
  const order = filters?.order ?? 'desc';
  docs.sort((a: any, b: any) => {
    const av = sortBy === 'dateReceived' ? a.dateReceived : sortBy === 'dueDate' ? a.dueDate : a[sortBy];
    const bv = sortBy === 'dateReceived' ? b.dateReceived : sortBy === 'dueDate' ? b.dueDate : b[sortBy];
    const cmp = String(av ?? '').localeCompare(String(bv ?? ''), undefined, { numeric: true });
    return order === 'asc' ? cmp : -cmp;
  });
  return docs.map(normalizeDocument);
}

function inboxFor(db: Db, user: AuthUser, filters: any): DocumentListItem[] {
  const docs = filterDocuments(db, user, { ...filters, status: filters?.status });
  return docs.filter(d => d.recipients.some(r => r.officeId === user.officeId));
}

function outboxFor(db: Db, user: AuthUser, filters: any): DocumentListItem[] {
  const docs = filterDocuments(db, user, filters);
  return docs.filter(d => d.originatingOfficeId === user.officeId || d.encodedById === user.id);
}

function inboxSummary(items: DocumentListItem[], user: AuthUser): any {
  const incoming = items.filter(d => d.recipients.some(r => r.officeId === user.officeId));
  return {
    totalIncoming: incoming.length,
    awaitingReceipt: incoming.filter(d => d.recipients.some(r => r.officeId === user.officeId && r.status === 'pending')).length,
    received: incoming.filter(d => d.recipients.every(r => r.officeId !== user.officeId || r.status === 'received')).length,
    overdue: incoming.filter(d => d.dueDate && d.status !== 'archived' && new Date(d.dueDate).getTime() < Date.now() && d.recipients.some(r => r.officeId === user.officeId && r.status === 'pending')).length,
  };
}

function outboxSummary(items: DocumentListItem[]): any {
  return {
    totalOutgoing: items.length,
    awaitingReceipt: items.filter(d => d.recipients.some(r => r.status === 'pending')).length,
    partiallyReceived: items.filter(d => {
      const active = d.recipients.filter(r => r.officeId !== null);
      const received = active.filter(r => r.status === 'received').length;
      return received > 0 && received < active.length;
    }).length,
    fullyReceived: items.filter(d => {
      const active = d.recipients.filter(r => r.officeId !== null);
      return active.length > 0 && active.every(r => r.status === 'received');
    }).length,
  };
}

function route(pathname: string, search: string, method: string, body: any, init?: RequestInit): any {
  const db = loadDb();
  const params = new URLSearchParams(search);
  const path = pathname;

  // Auth
  if (path === '/auth/login' && method === 'POST') {
    const user = db.users.find(u => u.email === body.emailOrUsername || u.username === body.emailOrUsername);
    if (!user || user.status !== 'ACTIVE') throw new MockApiError(401, 'Invalid credentials');
    if (body.password !== MOCK_PASSWORD) throw new MockApiError(401, 'Invalid credentials');
    const sessionId = `session-${++db.counters.session}`;
    db.sessions = db.sessions.filter(s => s.userId !== user.id || s.revokedAt);
    db.sessions.push({ id: sessionId, userId: user.id, createdAt: new Date().toISOString(), lastUsedAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 86400000).toISOString(), revokedAt: null, current: true });
    window.localStorage.setItem('dms.mock-session.v1', JSON.stringify({ userId: user.id, sessionId }));
    saveDb(db);
    return { user: toAuthUser(db, user) };
  }
  if (path === '/auth/register' && method === 'POST') {
    throw new MockApiError(400, 'Registration is disabled in mock mode.');
  }
  if (path === '/auth/verify-email' && method === 'POST') throw new MockApiError(400, 'Email verification is disabled in mock mode.');
  if (path === '/auth/resend-verification' && method === 'POST') return { success: true, sent: true, expiresInSeconds: 300, resendAvailableInSeconds: 60 };
  if (path === '/auth/refresh' && method === 'POST') {
    const user = currentUser(db);
    const account = db.users.find(u => u.id === user.id)!;
    return { user: toAuthUser(db, account) };
  }
  if (path === '/auth/logout' && method === 'POST') {
    window.localStorage.removeItem('dms.mock-session.v1');
    return undefined;
  }
  if (path === '/auth/me' && method === 'GET') return currentUser(db);
  if (path === '/auth/me' && method === 'PATCH') {
    const user = currentUser(db);
    const account = db.users.find(u => u.id === user.id)!;
    const employee = db.employees.find(e => e.id === account.employeeId)!;
    if (body.firstName !== undefined) employee.firstName = body.firstName;
    if (body.middleName !== undefined) employee.middleName = body.middleName;
    if (body.lastName !== undefined) employee.lastName = body.lastName;
    if (body.email !== undefined) { employee.email = body.email; account.email = body.email; }
    if (body.phone !== undefined) employee.phone = body.phone;
    if (body.position !== undefined) employee.position = body.position;
    account.updatedAt = new Date().toISOString();
    employee.updatedAt = new Date().toISOString();
    saveDb(db);
    addAudit(db, user, 'profile.update', 'Profile', 'Updated own profile', user.id, 'User');
    saveDb(db);
    return toAuthUser(db, account);
  }
  if (path === '/auth/change-password' && method === 'POST') {
    const user = currentUser(db);
    const current = body.currentPassword;
    const expected = db.passwords?.[user.id] ?? MOCK_PASSWORD;
    if (current !== expected) throw new MockApiError(400, 'Current password is incorrect');
    db.passwords = db.passwords ?? {};
    db.passwords[user.id] = body.newPassword;
    saveDb(db);
    addAudit(db, user, 'password.change', 'Auth', 'Changed password', user.id, 'User');
    saveDb(db);
    return { success: true };
  }
  if (path === '/auth/first-login-change-password' && method === 'POST') {
    const user = currentUser(db);
    const account = db.users.find(u => u.id === user.id)!;
    db.passwords = db.passwords ?? {};
    db.passwords[user.id] = body.newPassword;
    saveDb(db);
    return { user: toAuthUser(db, account) };
  }
  if (path === '/auth/forgot-password' && method === 'POST') return { resetToken: 'mock-reset-token', resetUrl: '/reset-password?token=mock-reset-token' };
  if (path === '/auth/reset-password' && method === 'POST') return { success: true };
  if (path === '/auth/sessions' && method === 'GET') {
    const user = currentUser(db);
    return db.sessions.filter(s => s.userId === user.id && !s.revokedAt).map(s => ({ ...s, current: s.id === JSON.parse(window.localStorage.getItem('dms.mock-session.v1') || '{}').sessionId }));
  }
  const sessionMatch = path.match(/^\/auth\/sessions\/([^/]+)$/);
  if (sessionMatch && method === 'DELETE') {
    const user = currentUser(db);
    const session = db.sessions.find(s => s.id === sessionMatch[1] && s.userId === user.id);
    if (!session) throw new MockApiError(404, 'Session not found');
    session.revokedAt = new Date().toISOString();
    saveDb(db);
    return { success: true };
  }
  if (path === '/auth/sessions' && method === 'DELETE') {
    const user = currentUser(db);
    const currentId = JSON.parse(window.localStorage.getItem('dms.mock-session.v1') || '{}').sessionId;
    db.sessions.forEach(s => { if (s.userId === user.id && s.id !== currentId) s.revokedAt = new Date().toISOString(); });
    saveDb(db);
    return { revoked: db.sessions.filter(s => s.userId === user.id && s.revokedAt).length };
  }

  // Users
  if (path === '/users/options' && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'users.view');
    return db.users.map(u => {
      const emp = db.employees.find(e => e.id === u.employeeId);
      return { id: u.id, fullName: emp ? `${emp.firstName} ${emp.lastName}` : u.username ?? u.email ?? u.id, email: u.email, role: u.role, officeId: emp?.officeId ?? null, officeName: emp?.office?.name ?? null, position: emp?.position ?? null };
    });
  }
  if (path === '/users' && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'users.view');
    let items = [...db.users];
    const search = params.get('search');
    const role = params.get('role');
    const status = params.get('status');
    const officeId = params.get('officeId');
    const order = params.get('order') ?? 'asc';
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(u => {
        const emp = db.employees.find(e => e.id === u.employeeId);
        return [u.username, u.email, emp?.firstName, emp?.lastName, emp?.employeeNo].filter(Boolean).some(v => String(v).toLowerCase().includes(q));
      });
    }
    if (role) items = items.filter(u => u.role === role);
    if (status) items = items.filter(u => u.status === status);
    if (officeId) items = items.filter(u => db.employees.find(e => e.id === u.employeeId)?.officeId === officeId);
    items.sort((a, b) => {
      const an = db.employees.find(e => e.id === a.employeeId);
      const bn = db.employees.find(e => e.id === b.employeeId);
      const cmp = `${an?.lastName ?? ''} ${an?.firstName ?? ''}`.localeCompare(`${bn?.lastName ?? ''} ${bn?.firstName ?? ''}`);
      return order === 'desc' ? -cmp : cmp;
    });
    const page = Number(params.get('page') || 1);
    const pageSize = Number(params.get('pageSize') || 20);
    const paged = paginate(items, page, pageSize);
    return { items: paged.items.map(u => ({ ...u, employee: db.employees.find(e => e.id === u.employeeId) ?? null })), total: paged.total, page: paged.page, pageSize: paged.pageSize };
  }
  const userByIdMatch = path.match(/^\/users\/([^/]+)$/);
  if (userByIdMatch && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'users.view');
    const account = db.users.find(u => u.id === userByIdMatch[1]);
    if (!account) throw new MockApiError(404, 'User not found');
    return { ...account, employee: db.employees.find(e => e.id === account.employeeId) ?? null };
  }
  if (path === '/users' && method === 'POST') {
    const user = currentUser(db);
    requirePermission(user, 'users.create');
    const payload = body as CreateUserPayload;
    const employee = db.employees.find(e => e.id === payload.employeeId);
    if (!employee) throw new MockApiError(400, 'Employee not found');
    if (db.users.some(u => u.employeeId === payload.employeeId)) throw new MockApiError(400, 'Employee already has an account');
    const account: UserAccount = {
      id: `user-${Date.now()}`,
      username: payload.username ?? null,
      email: payload.email ?? employee.email,
      role: payload.role ?? 'DOCUMENT_OFFICER',
      status: payload.status ?? 'ACTIVE',
      employeeId: payload.employeeId,
      employee,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.users.push(account);
    employee.user = { id: account.id, username: account.username, role: account.role, status: account.status };
    saveDb(db);
    addAudit(db, user, 'user.create', 'Users', `Created user ${account.username ?? account.id}`, account.id, 'User');
    saveDb(db);
    addNotification(db, user.id, 'system', 'User created', `User ${account.username ?? account.id} was created.`, '/users');
    return { user: account, credentialsEmailStatus: 'skipped' };
  }
  if (userByIdMatch && method === 'PATCH') {
    const user = currentUser(db);
    requirePermission(user, 'users.edit');
    const account = db.users.find(u => u.id === userByIdMatch[1]);
    if (!account) throw new MockApiError(404, 'User not found');
    const payload = body as UpdateUserPayload;
    if (payload.username !== undefined) account.username = payload.username;
    if (payload.email !== undefined) account.email = payload.email;
    if (payload.role !== undefined) account.role = payload.role;
    if (payload.status !== undefined) account.status = payload.status;
    if (payload.password) {
      db.passwords = db.passwords ?? {};
      db.passwords[account.id] = payload.password;
    }
    if (payload.officeId !== undefined) {
      const emp = db.employees.find(e => e.id === account.employeeId);
      if (emp) {
        emp.officeId = payload.officeId;
        emp.office = payload.officeId ? db.offices.find(o => o.id === payload.officeId) ?? null : null;
        if (emp.office) emp.office = { id: emp.office.id, name: emp.office.name, code: emp.office.code, type: emp.office.type, isActive: emp.office.isActive };
      }
    }
    account.updatedAt = new Date().toISOString();
    const emp = db.employees.find(e => e.id === account.employeeId);
    if (emp && account.username) emp.user = { id: account.id, username: account.username, role: account.role, status: account.status };
    saveDb(db);
    addAudit(db, user, 'user.update', 'Users', `Updated user ${account.id}`, account.id, 'User');
    saveDb(db);
    return { ...account, employee: emp ?? null };
  }
  if (userByIdMatch && method === 'DELETE') {
    const user = currentUser(db);
    requirePermission(user, 'users.delete');
    const account = db.users.find(u => u.id === userByIdMatch[1]);
    if (!account) throw new MockApiError(404, 'User not found');
    db.users = db.users.filter(u => u.id !== account.id);
    db.employees = db.employees.filter(e => e.id !== account.employeeId);
    db.sessions = db.sessions.filter(s => s.userId !== account.id);
    saveDb(db);
    addAudit(db, user, 'user.delete', 'Users', `Deleted user ${account.id}`, account.id, 'User');
    saveDb(db);
    window.dispatchEvent(new Event('users:invalidate'));
    window.dispatchEvent(new Event('employees:invalidate'));
    return account;
  }
  const resetMatch = path.match(/^\/users\/([^/]+)\/reset-password$/);
  if (resetMatch && method === 'POST') {
    const user = currentUser(db);
    requirePermission(user, 'users.edit');
    const account = db.users.find(u => u.id === resetMatch[1]);
    if (!account) throw new MockApiError(404, 'User not found');
    const newPassword = body?.newPassword ?? `Reset${Date.now().toString().slice(-4)}!`;
    db.passwords = db.passwords ?? {};
    db.passwords[account.id] = newPassword;
    saveDb(db);
    return { success: true, credentialsEmailStatus: 'skipped' };
  }
  const resendMatch = path.match(/^\/users\/([^/]+)\/resend-credentials$/);
  if (resendMatch && method === 'POST') {
    const user = currentUser(db);
    requirePermission(user, 'users.edit');
    const account = db.users.find(u => u.id === resendMatch[1]);
    if (!account) throw new MockApiError(404, 'User not found');
    return { credentialsEmailStatus: 'skipped' };
  }

  // Employees
  if (path === '/employees' && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'employees.view');
    let items = [...db.employees];
    const search = params.get('search');
    const officeId = params.get('officeId');
    const isActive = params.get('isActive');
    const position = params.get('position');
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(e => [e.employeeNo, e.firstName, e.middleName, e.lastName, e.position, e.email].filter(Boolean).some(v => String(v).toLowerCase().includes(q)));
    }
    if (officeId) items = items.filter(e => e.officeId === officeId);
    if (isActive !== null) items = items.filter(e => String(e.isActive) === isActive);
    if (position) items = items.filter(e => e.position === position);
    const page = Number(params.get('page') || 1);
    const pageSize = Number(params.get('pageSize') || 20);
    const paged = paginate(items, page, pageSize);
    return { items: paged.items, total: paged.total, page: paged.page, pageSize: paged.pageSize };
  }
  const employeeById = path.match(/^\/employees\/([^/]+)$/);
  if (employeeById && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'employees.view');
    const emp = db.employees.find(e => e.id === employeeById[1]);
    if (!emp) throw new MockApiError(404, 'Employee not found');
    return emp;
  }
  if (path === '/employees' && method === 'POST') {
    const user = currentUser(db);
    requirePermission(user, 'employees.create');
    const payload = body as any;
    const office = db.offices.find(o => o.id === payload.officeId) ?? null;
    const emp: EmployeeSummary = {
      id: `emp-${Date.now()}`,
      employeeNo: payload.employeeNo,
      firstName: payload.firstName,
      middleName: payload.middleName ?? null,
      lastName: payload.lastName,
      position: payload.position,
      email: payload.email,
      phone: payload.phone ?? null,
      officeId: payload.officeId,
      office: office ? { id: office.id, name: office.name, code: office.code, type: office.type, isActive: office.isActive } : null,
      isActive: payload.isActive ?? true,
      hiredAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      user: null,
    };
    db.employees.push(emp);
    if (office) office._count = { employees: (office._count?.employees ?? 0) + 1 };
    saveDb(db);
    addAudit(db, user, 'employee.create', 'Employees', `Created employee ${emp.employeeNo}`, emp.id, 'Employee');
    saveDb(db);
    return emp;
  }

  // Offices
  if (path === '/offices' && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'offices.view');
    let items = [...db.offices];
    const search = params.get('search');
    const type = params.get('type');
    const isActive = params.get('isActive');
    const order = params.get('order') ?? 'asc';
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(o => [o.name, o.code, o.headName, o.description].filter(Boolean).some(v => String(v).toLowerCase().includes(q)));
    }
    if (type && type !== 'all') items = items.filter(o => o.type === type);
    if (isActive !== null) items = items.filter(o => String(o.isActive) === isActive);
    items.sort((a, b) => (order === 'desc' ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name)));
    const page = Number(params.get('page') || 1);
    const pageSize = Number(params.get('pageSize') || 20);
    const paged = paginate(items, page, pageSize);
    return { items: paged.items, total: paged.total, page: paged.page, pageSize: paged.pageSize };
  }
  const officeById = path.match(/^\/offices\/([^/]+)$/);
  if (officeById && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'offices.view');
    const office = db.offices.find(o => o.id === officeById[1]);
    if (!office) throw new MockApiError(404, 'Office not found');
    return office;
  }
  if (path === '/offices' && method === 'POST') {
    const user = currentUser(db);
    requirePermission(user, 'offices.create');
    const payload = body as any;
    if (db.offices.some(o => o.code === payload.code)) throw new MockApiError(400, 'Office code already exists');
    const office: Office = {
      id: `office-${Date.now()}`,
      name: payload.name,
      code: payload.code,
      type: payload.type,
      headName: payload.headName ?? null,
      description: payload.description ?? null,
      isActive: payload.isActive ?? true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      _count: { employees: 0 },
    };
    db.offices.push(office);
    saveDb(db);
    addAudit(db, user, 'office.create', 'Offices', `Created office ${office.code}`, office.id, 'Office');
    saveDb(db);
    return office;
  }
  if (officeById && method === 'PATCH') {
    const user = currentUser(db);
    requirePermission(user, 'offices.edit');
    const office = db.offices.find(o => o.id === officeById[1]);
    if (!office) throw new MockApiError(404, 'Office not found');
    Object.assign(office, body, { updatedAt: new Date().toISOString() });
    saveDb(db);
    addAudit(db, user, 'office.update', 'Offices', `Updated office ${office.code}`, office.id, 'Office');
    saveDb(db);
    return office;
  }
  if (officeById && method === 'DELETE') {
    const user = currentUser(db);
    requirePermission(user, 'offices.delete');
    const office = db.offices.find(o => o.id === officeById[1]);
    if (!office) throw new MockApiError(404, 'Office not found');
    db.offices = db.offices.filter(o => o.id !== office.id);
    db.employees.forEach(e => { if (e.officeId === office.id) { e.officeId = null; e.office = null; } });
    db.users.forEach(u => { const emp = db.employees.find(e => e.id === u.employeeId); if (emp?.officeId === null) {} });
    saveDb(db);
    addAudit(db, user, 'office.delete', 'Offices', `Deleted office ${office.code}`, office.id, 'Office');
    saveDb(db);
    window.dispatchEvent(new Event('offices:invalidate'));
    return undefined;
  }

  // Document types
  if (path === '/document-types' && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'documents.view');
    let items = [...db.documentTypes];
    const search = params.get('search');
    const code = params.get('code');
    const isActive = params.get('isActive');
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(t => [t.name, t.description, ...(t.codes ?? [])].filter(Boolean).some(v => String(v).toLowerCase().includes(q)));
    }
    if (code) items = items.filter(t => t.codes.includes(code as any));
    if (isActive !== null) items = items.filter(t => String(t.isActive) === isActive);
    const page = Number(params.get('page') || 1);
    const pageSize = Number(params.get('pageSize') || 20);
    const paged = paginate(items, page, pageSize);
    return { items: paged.items, total: paged.total, page: paged.page, pageSize: paged.pageSize };
  }
  const documentTypeById = path.match(/^\/document-types\/([^/]+)$/);
  if (documentTypeById && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'documents.view');
    const type = db.documentTypes.find(t => t.id === documentTypeById[1]);
    if (!type) throw new MockApiError(404, 'Document type not found');
    return type;
  }
  if (path === '/document-types' && method === 'POST') {
    const user = currentUser(db);
    requirePermission(user, 'documents.create');
    const payload = body as any;
    const type = { id: `dt-${Date.now()}`, codes: payload.codes, name: payload.name, description: payload.description ?? null, isActive: payload.isActive ?? true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), _count: { documents: 0 } };
    db.documentTypes.push(type);
    saveDb(db);
    return type;
  }
  if (documentTypeById && method === 'PATCH') {
    const user = currentUser(db);
    requirePermission(user, 'documents.edit');
    const type = db.documentTypes.find(t => t.id === documentTypeById[1]);
    if (!type) throw new MockApiError(404, 'Document type not found');
    Object.assign(type, body, { updatedAt: new Date().toISOString() });
    saveDb(db);
    return type;
  }
  if (documentTypeById && method === 'DELETE') {
    const user = currentUser(db);
    requirePermission(user, 'documents.delete');
    const type = db.documentTypes.find(t => t.id === documentTypeById[1]);
    if (!type) throw new MockApiError(404, 'Document type not found');
    db.documentTypes = db.documentTypes.filter(t => t.id !== type.id);
    saveDb(db);
    return type;
  }

  // Roles
  if (path === '/roles' && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'roles.view');
    return db.roleSummaries.map(r => ({ ...r, userCount: db.users.filter(u => (u.role === 'SYSTEM_ADMIN' && r.id === 'role-system-admin') || (u.role === 'OFFICE_ADMIN' && r.id === 'role-office-admin') || (u.role === 'DOCUMENT_ENCODER' && r.id === 'role-document-encoder') || (u.role === 'DOCUMENT_OFFICER' && r.id === 'role-document-officer')).length }));
  }
  if (path === '/roles/catalog' && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'roles.view');
    const allPermissions = Object.keys(PERMISSION_LABELS);
    const reserved = ['roles.create', 'roles.delete', 'backup.view', 'backup.create', 'backup.restore'];
    const assignable = allPermissions.filter(p => !reserved.includes(p));
    const modules = Array.from(new Set(assignable.map(p => p.split('.')[0]))).map(module => {
      const capitalized = module.charAt(0).toUpperCase() + module.slice(1);
      return { module: capitalized, permissions: assignable.filter(p => p.split('.')[0] === module).map(p => ({ key: p, module: capitalized, action: p.split('.')[1] })) };
    });
    const restricted: Record<string, string[]> = { 'tracking.view': ['system_admin', 'office_admin'] };
    const defaults: Record<string, string[]> = {
      'role-system-admin': assignable,
      'role-office-admin': assignable.filter(p => !p.startsWith('users.') && !p.startsWith('offices.') && !p.startsWith('roles.') && !p.startsWith('permissions.') && !p.startsWith('settings.') && !p.startsWith('audit.') && !p.startsWith('backup.')),
      'role-document-encoder': ['dashboard.view', 'documents.view', 'documents.create', 'documents.edit', 'inbox.view', 'outbox.view'],
      'role-document-officer': ['dashboard.view', 'documents.view', 'documents.receive', 'inbox.view', 'outbox.view'],
    };
    return { permissions: assignable.map(p => ({ key: p, module: p.split('.')[0].charAt(0).toUpperCase() + p.split('.')[0].slice(1), action: p.split('.')[1] })), modules, reserved, restricted, defaults };
  }
  const roleById = path.match(/^\/roles\/([^/]+)$/);
  if (roleById && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'roles.view');
    const role = db.roles.find(r => r.id === roleById[1]);
    if (!role) throw new MockApiError(404, 'Role not found');
    return { ...role, userCount: db.users.filter(u => role.id === 'role-system-admin' ? u.role === 'SYSTEM_ADMIN' : role.id === 'role-office-admin' ? u.role === 'OFFICE_ADMIN' : role.id === 'role-document-encoder' ? u.role === 'DOCUMENT_ENCODER' : u.role === 'DOCUMENT_OFFICER').length };
  }
  const roleUsersMatch = path.match(/^\/roles\/([^/]+)\/users$/);
  if (roleUsersMatch && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'roles.view');
    const role = db.roles.find(r => r.id === roleUsersMatch[1]);
    if (!role) throw new MockApiError(404, 'Role not found');
    const roleApi = role.id === 'role-system-admin' ? 'SYSTEM_ADMIN' : role.id === 'role-office-admin' ? 'OFFICE_ADMIN' : role.id === 'role-document-encoder' ? 'DOCUMENT_ENCODER' : 'DOCUMENT_OFFICER';
    return db.users.filter(u => u.role === roleApi).map(u => {
      const emp = db.employees.find(e => e.id === u.employeeId);
      return { id: u.id, fullName: emp ? `${emp.firstName} ${emp.lastName}` : u.username ?? u.email ?? u.id, email: u.email ?? '', username: u.username ?? '', role: u.role, status: u.status, officeName: emp?.office?.name ?? null, position: emp?.position ?? null, createdAt: u.createdAt };
    });
  }
  if (roleById && method === 'PATCH') {
    const user = currentUser(db);
    requirePermission(user, 'permissions.assign');
    const role = db.roles.find(r => r.id === roleById[1]);
    if (!role) throw new MockApiError(404, 'Role not found');
    const incoming = (body?.permissions ?? []) as string[];
    const reserved = new Set(['roles.create', 'roles.delete', 'backup.view', 'backup.create', 'backup.restore']);
    const allowed = incoming.filter(p => !reserved.has(p));
    role.permissions = allowed;
    // Propagate to users with this role.
    const roleApi = role.id === 'role-system-admin' ? 'SYSTEM_ADMIN' : role.id === 'role-office-admin' ? 'OFFICE_ADMIN' : role.id === 'role-document-encoder' ? 'DOCUMENT_ENCODER' : 'DOCUMENT_OFFICER';
    // Permissions are resolved from role at auth time, so no per-user storage needed.
    void roleApi;
    saveDb(db);
    addAudit(db, user, 'role.permissions.update', 'Roles', `Updated permissions for ${role.name}`, role.id, 'Role');
    saveDb(db);
    return { permissions: role.permissions };
  }

  // Notifications
  if (path === '/notifications' && method === 'GET') {
    const user = currentUser(db);
    let items = db.notifications.filter(n => n.userId === user.id);
    const type = params.get('type');
    const read = params.get('read');
    if (type) items = items.filter(n => n.type === type);
    if (read !== null) items = items.filter(n => String(n.read) === read);
    const page = Number(params.get('page') || 1);
    const pageSize = Number(params.get('pageSize') || 20);
    const paged = paginate(items, page, pageSize);
    return { items: paged.items, total: paged.total, page: paged.page, pageSize: paged.pageSize };
  }
  if (path === '/notifications/unread-count' && method === 'GET') {
    const user = currentUser(db);
    return { count: db.notifications.filter(n => n.userId === user.id && !n.read).length };
  }
  if (path === '/notifications/mark-read' && method === 'POST') {
    const user = currentUser(db);
    const ids = body?.ids ?? [];
    let count = 0;
    db.notifications.forEach(n => { if (n.userId === user.id && ids.includes(n.id) && !n.read) { n.read = true; n.readAt = new Date().toISOString(); count++; } });
    saveDb(db);
    return { count };
  }
  if (path === '/notifications/mark-all-read' && method === 'POST') {
    const user = currentUser(db);
    let count = 0;
    db.notifications.forEach(n => { if (n.userId === user.id && !n.read) { n.read = true; n.readAt = new Date().toISOString(); count++; } });
    saveDb(db);
    return { count };
  }
  const notificationById = path.match(/^\/notifications\/([^/]+)$/);
  if (notificationById && method === 'DELETE') {
    const user = currentUser(db);
    db.notifications = db.notifications.filter(n => !(n.id === notificationById[1] && n.userId === user.id));
    saveDb(db);
    return { success: true };
  }

  // Settings
  if (path === '/settings' && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'settings.view');
    return cloneValue(db.settings);
  }
  if (path === '/settings' && method === 'PATCH') {
    const user = currentUser(db);
    requirePermission(user, 'settings.edit');
    Object.assign(db.settings, body, { updatedAt: new Date().toISOString(), updatedById: user.id });
    if (body?.smtpPass) db.settings.hasSmtpPassword = true;
    saveDb(db);
    addAudit(db, user, 'settings.update', 'Settings', 'Updated system settings', db.settings.id, 'SystemSettings');
    saveDb(db);
    return cloneValue(db.settings);
  }
  if (path === '/settings/health' && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'settings.view');
    return cloneValue(db.health);
  }
  if (path === '/settings/notification-preferences' && method === 'GET') {
    const user = currentUser(db);
    if (!db.notificationPrefs[user.id]) db.notificationPrefs[user.id] = { id: `np-${user.id}`, userId: user.id, incomingDocuments: true, receiptAcknowledged: true, recipientNotes: true, overdueDocuments: true, archivedDocuments: true, soundEffects: true, emailEnabled: true };
    saveDb(db);
    return cloneValue(db.notificationPrefs[user.id]);
  }
  if (path === '/settings/notification-preferences' && method === 'PATCH') {
    const user = currentUser(db);
    const current = db.notificationPrefs[user.id] ?? { id: `np-${user.id}`, userId: user.id, incomingDocuments: true, receiptAcknowledged: true, recipientNotes: true, overdueDocuments: true, archivedDocuments: true, soundEffects: true, emailEnabled: true };
    Object.assign(current, body);
    db.notificationPrefs[user.id] = current;
    saveDb(db);
    return cloneValue(current);
  }
  if (path === '/settings/email/test' && method === 'POST') {
    const user = currentUser(db);
    requirePermission(user, 'settings.edit');
    return { ok: true };
  }
  if (path === '/settings/backups' && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'backup.view');
    return cloneValue(db.backups);
  }
  if (path === '/settings/backups' && method === 'POST') {
    const user = currentUser(db);
    requirePermission(user, 'backup.create');
    db.counters.backup += 1;
    const id = `backup-${db.counters.backup}`;
    const record = { id, filename: `backup-${id}.json`, sizeBytes: JSON.stringify(db).length, status: 'completed', notes: body?.notes ?? null, createdById: user.id, createdAt: new Date().toISOString() };
    db.backups.unshift(record);
    db.backupPayloads = db.backupPayloads ?? {};
    db.backupPayloads[id] = JSON.stringify(db);
    saveDb(db);
    addAudit(db, user, 'backup.create', 'Backup', 'Created backup', id, 'Backup');
    saveDb(db);
    return record;
  }
  const backupRestore = path.match(/^\/settings\/backups\/([^/]+)\/restore$/);
  if (backupRestore && method === 'POST') {
    const user = currentUser(db);
    requirePermission(user, 'backup.restore');
    if (body?.confirmation !== 'RESTORE') throw new MockApiError(400, 'Invalid confirmation');
    const payload = db.backupPayloads?.[backupRestore[1]];
    if (!payload) throw new MockApiError(404, 'Backup not found');
    const restored = JSON.parse(payload) as Db;
    restored.version = 1;
    saveDb(restored);
    addAudit(restored, user, 'backup.restore', 'Backup', 'Restored backup', backupRestore[1], 'Backup');
    saveDb(restored);
    return { ok: true };
  }
  const backupDownload = path.match(/^\/settings\/backups\/([^/]+)\/download$/);
  if (backupDownload && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'backup.view');
    const payload = db.backupPayloads?.[backupDownload[1]];
    if (!payload) throw new MockApiError(404, 'Backup not found');
    return payload;
  }

  // Audit logs
  if (path === '/audit-logs' && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'audit.view');
    let items = [...db.auditLogs];
    const actorId = params.get('actorId');
    const module = params.get('module');
    const action = params.get('action');
    const targetType = params.get('targetType');
    const dateFrom = params.get('dateFrom');
    const dateTo = params.get('dateTo');
    const order = params.get('order') ?? 'desc';
    if (actorId) items = items.filter(i => i.actorId === actorId);
    if (module) items = items.filter(i => i.module === module);
    if (action) items = items.filter(i => i.action === action);
    if (targetType) items = items.filter(i => i.targetType === targetType);
    if (dateFrom) items = items.filter(i => new Date(i.createdAt).getTime() >= new Date(dateFrom).getTime());
    if (dateTo) items = items.filter(i => new Date(i.createdAt).getTime() <= new Date(dateTo).getTime());
    items.sort((a, b) => order === 'asc' ? new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const page = Number(params.get('page') || 1);
    const pageSize = Number(params.get('pageSize') || 20);
    const paged = paginate(items, page, pageSize);
    return { items: paged.items, total: paged.total, page: paged.page, pageSize: paged.pageSize };
  }
  const auditById = path.match(/^\/audit-logs\/([^/]+)$/);
  if (auditById && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'audit.view');
    const item = db.auditLogs.find(i => i.id === auditById[1]);
    if (!item) throw new MockApiError(404, 'Audit log not found');
    return item;
  }

  // Form drafts
  const draftMatch = path.match(/^\/form-drafts\/(.+)$/);
  if (draftMatch && method === 'GET') {
    const key = decodeURIComponent(draftMatch[1]);
    const draft = db.drafts[key];
    return draft ?? null;
  }
  if (draftMatch && method === 'POST') {
    const key = decodeURIComponent(draftMatch[1]);
    const nowIso = new Date().toISOString();
    const existing = db.drafts[key];
    const draft = { id: existing?.id ?? `draft-${Date.now()}`, formKey: key, payload: body?.payload ?? {}, status: 'DRAFT' as const, createdAt: existing?.createdAt ?? nowIso, updatedAt: nowIso };
    db.drafts[key] = draft;
    saveDb(db);
    return draft;
  }
  if (draftMatch && method === 'DELETE') {
    const key = decodeURIComponent(draftMatch[1]);
    delete db.drafts[key];
    saveDb(db);
    return undefined;
  }

  // Mail test (already settings) and mail service test endpoint
  if (path === '/mail/test' && method === 'POST') {
    const user = currentUser(db);
    requirePermission(user, 'settings.edit');
    return { status: 'skipped', recipient: body?.to ?? user.email };
  }

  // Document number suggestion/check
  const suggestionMatch = path.match(/^\/documents\/document-number-suggestion\/([^/]+)$/);
  if (suggestionMatch && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'documents.create');
    const office = db.offices.find(o => o.id === suggestionMatch[1]);
    const code = office?.code ?? 'DOC';
    const year = new Date().getFullYear();
    const next = db.counters.document + 1;
    return { suggestion: `${code}-${year}-${String(next).padStart(4, '0')}` };
  }
  if (path === '/documents/check-document-number' && method === 'GET') {
    const user = currentUser(db);
    const number = params.get('documentNumber') ?? '';
    const officeId = params.get('originatingOfficeId');
    const existing = db.documents.find(d => d.documentNumber === number && (!officeId || d.originatingOfficeId === officeId));
    return { available: !existing, existing: existing ? { id: existing.id, trackingNumber: existing.trackingNumber, originatingOfficeCode: existing.originatingOfficeId ? db.offices.find(o => o.id === existing.originatingOfficeId)?.code ?? null : null, originatingOfficeName: existing.originatingOfficeName } : null };
  }

  // Documents
  if (path === '/documents/inbox' && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'inbox.view');
    const filters: any = Object.fromEntries(params.entries());
    filters.page = Number(filters.page || 1);
    filters.pageSize = Number(filters.pageSize || 10);
    const items = inboxFor(db, user, filters);
    const paged = paginate(items, filters.page, filters.pageSize);
    const result: InboxListResponse = { items: paged.items, total: paged.total, page: paged.page, pageSize: paged.pageSize, summary: inboxSummary(items, user) };
    return result;
  }
  if (path === '/documents/outbox' && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'outbox.view');
    const filters: any = Object.fromEntries(params.entries());
    filters.page = Number(filters.page || 1);
    filters.pageSize = Number(filters.pageSize || 10);
    const items = outboxFor(db, user, filters);
    const paged = paginate(items, filters.page, filters.pageSize);
    const result: OutboxListResponse = { items: paged.items, total: paged.total, page: paged.page, pageSize: paged.pageSize, summary: outboxSummary(items) };
    return result;
  }
  if (path === '/documents' && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'documents.view');
    const filters: any = Object.fromEntries(params.entries());
    if (filters.statuses) filters.statuses = String(filters.statuses).split(',');
    if (filters.fetchAll) { /* service handles repeated calls; return all matching */ }
    filters.page = Number(filters.page || 1);
    filters.pageSize = Number(filters.pageSize || 25);
    const items = filterDocuments(db, user, filters);
    const paged = paginate(items, filters.page, filters.pageSize);
    return { items: paged.items, total: paged.total, page: paged.page, pageSize: paged.pageSize };
  }
  const documentById = path.match(/^\/documents\/([^/]+)$/);
  if (documentById && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'documents.view');
    const doc = db.documents.find(d => d.id === documentById[1]);
    if (!doc) throw new MockApiError(404, 'Document not found');
    const visible = filterDocuments(db, user, {}).some(d => d.id === doc.id);
    if (!visible) throw new MockApiError(403, 'Forbidden');
    const attachments: any[] = []; // handled by attachments service
    const detail = { ...doc, attachments, archives: [], encodedBy: null, receivedBy: null };
    return normalizeDocument(detail as any);
  }
  if (path === '/documents' && method === 'POST') {
    const user = currentUser(db);
    requirePermission(user, 'documents.create');
    const payload = body as any;
    db.counters.document += 1;
    db.counters.recipient += 0;
    const office = payload.originatingOfficeId ? db.offices.find(o => o.id === payload.originatingOfficeId) : null;
    const recipients: DocumentRecipient[] = (payload.recipientOfficeIds ?? []).map((id: string) => {
      const o = db.offices.find(x => x.id === id)!;
      db.counters.recipient += 1;
      return {
        id: `recipient-${db.counters.recipient}`,
        officeId: o.id,
        office: { id: o.id, name: o.name, code: o.code },
        officeName: o.name,
        officeCode: o.code,
        status: 'pending',
        receivedById: null,
        receivedAt: null,
        remarks: null,
        note: null,
        noteById: null,
        noteAt: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    });
    if (payload.destinationsAllOffices) {
      db.offices.forEach(o => {
        if (!recipients.some(r => r.officeId === o.id)) {
          db.counters.recipient += 1;
          recipients.push({ id: `recipient-${db.counters.recipient}`, officeId: o.id, office: { id: o.id, name: o.name, code: o.code }, officeName: o.name, officeCode: o.code, status: 'pending', receivedById: null, receivedAt: null, remarks: null, note: null, noteById: null, noteAt: null, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
        }
      });
    }
    const doc: DocumentListItem = {
      id: `doc-${db.counters.document}`,
      trackingNumber: `DMS-${new Date().getFullYear()}-${String(db.counters.document).padStart(4, '0')}`,
      documentNumber: payload.documentNumber || `DOC-${db.counters.document}`,
      title: payload.title,
      description: payload.description ?? null,
      type: payload.typeId ? (db.documentTypes.find(t => t.id === payload.typeId)?.codes?.[0] ?? 'others') : 'others',
      typeId: payload.typeId,
      classification: payload.classification,
      priority: payload.priority ?? db.settings.defaultDocumentPriority,
      source: payload.source,
      status: 'registered',
      senderName: payload.senderName ?? null,
      tags: payload.tags ?? [],
      originatingOfficeId: payload.originatingOfficeId ?? null,
      originatingOfficeName: payload.originatingOfficeName ?? office?.name ?? null,
      destinationsAllOffices: !!payload.destinationsAllOffices,
      recipients,
      encodedById: user.id,
      receivedById: null,
      dateReceived: null,
      dueDate: payload.dueDate ?? null,
      attachmentCount: 0,
      counts: { archives: 0 },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.documents.unshift(doc);
    saveDb(db);
    // Notifications to recipient offices' users.
    const recipientOfficeIds = recipients.map(r => r.officeId).filter(Boolean) as string[];
    db.users.forEach(u => {
      const emp = db.employees.find(e => e.id === u.employeeId);
      if (emp?.officeId && recipientOfficeIds.includes(emp.officeId)) {
        addNotification(db, u.id, 'document', 'New document received', `${doc.title} was routed to your office.`, `/documents/${doc.id}`);
      }
    });
    addAudit(db, user, 'document.register', 'Documents', `Registered document ${doc.trackingNumber}`, doc.id, 'Document');
    saveDb(db);
    window.dispatchEvent(new Event('documents:invalidate'));
    return normalizeDocument(doc);
  }
  if (documentById && method === 'PATCH') {
    const user = currentUser(db);
    requirePermission(user, 'documents.edit');
    const doc = db.documents.find(d => d.id === documentById[1]);
    if (!doc) throw new MockApiError(404, 'Document not found');
    Object.assign(doc, body, { updatedAt: new Date().toISOString() });
    if (body?.recipientOfficeIds) {
      // Replace recipients not implemented fully; keep existing.
    }
    saveDb(db);
    addAudit(db, user, 'document.update', 'Documents', `Updated document ${doc.trackingNumber}`, doc.id, 'Document');
    saveDb(db);
    window.dispatchEvent(new Event('documents:invalidate'));
    return normalizeDocument(doc);
  }
  const receiveMatch = path.match(/^\/documents\/([^/]+)\/receive$/);
  if (receiveMatch && method === 'POST') {
    const user = currentUser(db);
    requirePermission(user, 'documents.receive');
    const doc = db.documents.find(d => d.id === receiveMatch[1]);
    if (!doc) throw new MockApiError(404, 'Document not found');
    const recipient = doc.recipients.find(r => r.officeId === user.officeId);
    if (!recipient) throw new MockApiError(403, 'Your office is not a recipient');
    recipient.status = 'received';
    recipient.receivedById = user.id;
    recipient.receivedAt = new Date().toISOString();
    recipient.remarks = body?.remarks ?? recipient.remarks;
    recipient.updatedAt = new Date().toISOString();
    const active = doc.recipients.filter(r => r.officeId !== null);
    const received = active.filter(r => r.status === 'received').length;
    if (active.length > 0 && received === active.length) {
      doc.status = 'received';
      doc.receivedById = user.id;
      doc.dateReceived = new Date().toISOString();
    }
    doc.updatedAt = new Date().toISOString();
    saveDb(db);
    // Notify encoder/origin office.
    if (doc.encodedById && doc.encodedById !== user.id) addNotification(db, doc.encodedById, 'document', 'Document received', `${doc.title} was received by ${officeName(db, user.officeId)}.`, `/documents/${doc.id}`);
    addAudit(db, user, 'document.receive', 'Documents', `Received document ${doc.trackingNumber}`, doc.id, 'Document');
    saveDb(db);
    window.dispatchEvent(new Event('documents:invalidate'));
    const progress = { total: active.length, received, pending: active.length - received, percentage: active.length ? Math.round((received / active.length) * 100) : 0, state: active.length === 0 || received === 0 ? 'awaiting' : received === active.length ? 'fully_received' : 'partial' };
    return { recipient: cloneValue(recipient), documentStatus: doc.status, receiptProgress: progress };
  }
  const recipientNoteMatch = path.match(/^\/documents\/([^/]+)\/recipients\/([^/]+)\/note$/);
  if (recipientNoteMatch && method === 'POST') {
    const user = currentUser(db);
    requirePermission(user, 'documents.receive');
    const doc = db.documents.find(d => d.id === recipientNoteMatch[1]);
    const recipient = doc?.recipients.find(r => r.officeId === recipientNoteMatch[2]);
    if (!doc || !recipient) throw new MockApiError(404, 'Recipient not found');
    recipient.note = body?.note ?? null;
    recipient.noteById = user.id;
    recipient.noteAt = new Date().toISOString();
    recipient.updatedAt = new Date().toISOString();
    saveDb(db);
    addNotification(db, doc.encodedById ?? user.id, 'document', 'Recipient note added', `A note was added to ${doc.title}.`, `/documents/${doc.id}`);
    return cloneValue(recipient);
  }
  if (recipientNoteMatch && method === 'DELETE') {
    const user = currentUser(db);
    requirePermission(user, 'documents.receive');
    const doc = db.documents.find(d => d.id === recipientNoteMatch[1]);
    const recipient = doc?.recipients.find(r => r.officeId === recipientNoteMatch[2]);
    if (!doc || !recipient) throw new MockApiError(404, 'Recipient not found');
    recipient.note = null;
    recipient.noteById = null;
    recipient.noteAt = null;
    recipient.updatedAt = new Date().toISOString();
    saveDb(db);
    return { id: recipient.id, officeId: recipient.officeId, deleted: true };
  }
  const historyMatch = path.match(/^\/documents\/([^/]+)\/history$/);
  if (historyMatch && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'documents.view');
    const doc = db.documents.find(d => d.id === historyMatch[1]);
    if (!doc) throw new MockApiError(404, 'Document not found');
    const entries: any[] = [
      { id: `hist-${doc.id}-1`, documentId: doc.id, fromStatus: null, toStatus: 'registered', actorId: doc.encodedById, remarks: 'Document registered', occurredAt: doc.createdAt },
    ];
    if (doc.status === 'received' || doc.status === 'archived') entries.push({ id: `hist-${doc.id}-2`, documentId: doc.id, fromStatus: 'registered', toStatus: 'received', actorId: doc.receivedById, remarks: 'All recipients acknowledged', occurredAt: doc.dateReceived ?? doc.updatedAt });
    if (doc.status === 'archived') entries.push({ id: `hist-${doc.id}-3`, documentId: doc.id, fromStatus: 'received', toStatus: 'archived', actorId: null, remarks: 'Auto-archived', occurredAt: doc.updatedAt });
    return entries;
  }
  const timelineMatch = path.match(/^\/documents\/([^/]+)\/timeline$/);
  if (timelineMatch && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'documents.view');
    const doc = db.documents.find(d => d.id === timelineMatch[1]);
    if (!doc) throw new MockApiError(404, 'Document not found');
    return [
      { id: `tl-${doc.id}-1`, documentId: doc.id, actorId: doc.encodedById, event: 'document.registered', payload: { title: doc.title }, occurredAt: doc.createdAt },
      ...doc.recipients.map((r, i) => ({ id: `tl-${doc.id}-r${i}`, documentId: doc.id, actorId: r.receivedById, event: r.status === 'received' ? 'document.received' : 'document.routed', payload: { officeId: r.officeId }, occurredAt: r.receivedAt ?? r.createdAt })),
    ];
  }

  // Attachments list handled by attachments service direct; router supports if called.
  const attachmentListMatch = path.match(/^\/document-attachments\/document\/([^/]+)$/);
  if (attachmentListMatch && method === 'GET') {
    const user = currentUser(db);
    requirePermission(user, 'documents.view');
    return []; // Binary content is handled by mockAttachments; metadata not persisted in this mock.
  }

  throw new MockApiError(404, `Mock endpoint not implemented: ${method} ${path}`);
}

export async function mockFetch<T = any>(path: string, init: RequestInit = {}, options?: any): Promise<T> {
  if (!USE_MOCK_DATA) throw new Error('Mock mode is disabled');
  await delay();
  const url = new URL(path, 'http://mock.local');
  const body = parseBody(init);
  const result = route(url.pathname, url.search, (init.method || 'GET').toUpperCase(), body, init);
  return result as T;
}

export function isMockEnabled() {
  return USE_MOCK_DATA;
}