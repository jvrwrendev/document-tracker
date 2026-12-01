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
  Ticket,
  Video,
  Wrench,
} from 'lucide-react'
import { ROUTES } from '../config/navigation'

export type TicketingSection = 'overview' | 'operations' | 'resources' | 'administration'

export interface TicketingNavItem {
  id: string
  label: string
  to: string
  icon: keyof typeof ticketingIconMap
  section: TicketingSection
}

export const ticketingNavigation: TicketingNavItem[] = [
  { id: 'dashboard', label: 'Dashboard', to: ROUTES.dashboard, icon: 'LayoutDashboard', section: 'overview' },
  { id: 'service-requests', label: 'Service Requests', to: ROUTES.serviceRequests, icon: 'Inbox', section: 'operations' },
  { id: 'repair-management', label: 'Repair Management', to: ROUTES.repairs, icon: 'Wrench', section: 'operations' },
  { id: 'cctv-review', label: 'CCTV Review', to: ROUTES.cctv, icon: 'Video', section: 'operations' },
  { id: 'equipment-borrowing', label: 'Equipment Borrowing', to: ROUTES.borrowing, icon: 'Package', section: 'operations' },
  { id: 'equipment-inventory', label: 'Equipment Inventory', to: ROUTES.inventory, icon: 'Boxes', section: 'resources' },
  { id: 'technicians', label: 'Technician Management', to: ROUTES.technicians, icon: 'HardHat', section: 'resources' },
  { id: 'offices', label: 'Office Management', to: ROUTES.offices, icon: 'Building2', section: 'resources' },
  { id: 'reports', label: 'Reports & Analytics', to: ROUTES.reports, icon: 'BarChart3', section: 'administration' },
  { id: 'notifications', label: 'Notifications', to: ROUTES.notifications, icon: 'Bell', section: 'administration' },
  { id: 'audit-logs', label: 'Audit Logs', to: ROUTES.auditLogs, icon: 'ScrollText', section: 'administration' },
  { id: 'settings', label: 'System Settings', to: ROUTES.settings, icon: 'Settings', section: 'administration' },
]

export const ticketingSections: Array<{ key: TicketingSection; label: string }> = [
  { key: 'overview', label: 'Overview' },
  { key: 'operations', label: 'Operations' },
  { key: 'resources', label: 'Resources' },
  { key: 'administration', label: 'Administration' },
]

export const ticketingIconMap = {
  LayoutDashboard,
  Inbox,
  Wrench,
  Video,
  Package,
  Boxes,
  HardHat,
  Building2,
  BarChart3,
  Bell,
  ScrollText,
  Settings,
  Ticket,
} as const
