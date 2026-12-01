import type { ServiceType } from '../data/types'
import type { LucideIcon } from 'lucide-react'
import {
  BarChart3,
  Bell,
  Boxes,
  Building2,
  HardHat,
  Inbox,
  LayoutDashboard,
  Package,
  ScrollText,
  Settings,
  Video,
  Wrench,
} from 'lucide-react'

export type SectionKey = 'overview' | 'operations' | 'resources' | 'administration'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  section: SectionKey
  end?: boolean
  badge?: 'pendingRequests' | 'unreadNotifications'
}

export interface NavSection {
  key: SectionKey
  label: string
}

export const NAV_SECTIONS: NavSection[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'operations', label: 'Operations' },
  { key: 'resources', label: 'Resources' },
  { key: 'administration', label: 'Administration' },
]

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/ticketing/dashboard', icon: LayoutDashboard, section: 'overview', end: true },
  { label: 'Service Requests', to: '/ticketing/service-requests', icon: Inbox, section: 'operations', badge: 'pendingRequests' },
  { label: 'Repair Management', to: '/ticketing/repair-management', icon: Wrench, section: 'operations' },
  { label: 'CCTV Review', to: '/ticketing/cctv-review', icon: Video, section: 'operations' },
  { label: 'Equipment Borrowing', to: '/ticketing/equipment-borrowing', icon: Package, section: 'operations' },
  { label: 'Equipment Inventory', to: '/ticketing/equipment-inventory', icon: Boxes, section: 'resources' },
  { label: 'Technician Management', to: '/ticketing/technicians', icon: HardHat, section: 'resources' },
  { label: 'Office Management', to: '/ticketing/offices', icon: Building2, section: 'resources' },
  { label: 'Reports & Analytics', to: '/ticketing/reports', icon: BarChart3, section: 'administration' },
  { label: 'Notifications', to: '/ticketing/notifications', icon: Bell, section: 'administration', badge: 'unreadNotifications' },
  { label: 'Audit Logs', to: '/ticketing/audit-logs', icon: ScrollText, section: 'administration' },
  { label: 'System Settings', to: '/ticketing/settings', icon: Settings, section: 'administration' },
]

export interface PageMeta {
  title: string
  breadcrumb: string
}

export const PAGE_META: Record<string, PageMeta> = {
  '/ticketing': { title: 'Dashboard', breadcrumb: 'Operations overview' },
  '/ticketing/dashboard': { title: 'Dashboard', breadcrumb: 'Operations overview' },
  '/ticketing/service-requests': { title: 'Service Requests', breadcrumb: 'Operations' },
  '/ticketing/repair-management': { title: 'Repair Management', breadcrumb: 'Operations' },
  '/ticketing/cctv-review': { title: 'CCTV Review', breadcrumb: 'Operations' },
  '/ticketing/equipment-borrowing': { title: 'Equipment Borrowing', breadcrumb: 'Operations' },
  '/ticketing/equipment-inventory': { title: 'Equipment Inventory', breadcrumb: 'Resources' },
  '/ticketing/technicians': { title: 'Technician Management', breadcrumb: 'Resources' },
  '/ticketing/offices': { title: 'Office Management', breadcrumb: 'Resources' },
  '/ticketing/reports': { title: 'Reports & Analytics', breadcrumb: 'Administration' },
  '/ticketing/notifications': { title: 'Notifications', breadcrumb: 'Administration' },
  '/ticketing/audit-logs': { title: 'Audit Logs', breadcrumb: 'Administration' },
  '/ticketing/settings': { title: 'System Settings', breadcrumb: 'Administration' },
}

export interface ServiceTypeMeta {
  label: ServiceType
  shortLabel: string
  icon: LucideIcon
  route: string
  chartColor: string
}

export const SERVICE_TYPE_META: Record<ServiceType, ServiceTypeMeta> = {
  'Hardware Repair': {
    label: 'Hardware Repair',
    shortLabel: 'Repair',
    icon: Wrench,
    route: '/ticketing/repair-management',
    chartColor: '#4449e0',
  },
  'CCTV Review': {
    label: 'CCTV Review',
    shortLabel: 'CCTV',
    icon: Video,
    route: '/ticketing/cctv-review',
    chartColor: '#8093f8',
  },
  'Equipment Borrowing': {
    label: 'Equipment Borrowing',
    shortLabel: 'Borrowing',
    icon: Package,
    route: '/ticketing/equipment-borrowing',
    chartColor: '#64748b',
  },
}

export const ROUTES = {
  dashboard: '/ticketing/dashboard',
  serviceRequests: '/ticketing/service-requests',
  repairs: '/ticketing/repair-management',
  cctv: '/ticketing/cctv-review',
  borrowing: '/ticketing/equipment-borrowing',
  inventory: '/ticketing/equipment-inventory',
  technicians: '/ticketing/technicians',
  offices: '/ticketing/offices',
  reports: '/ticketing/reports',
  notifications: '/ticketing/notifications',
  auditLogs: '/ticketing/audit-logs',
  settings: '/ticketing/settings',
  signedOut: '/ticketing/signed-out',
} as const
