import type { LucideIcon } from 'lucide-react'
import {
  BarChart3,
  Bell,
  Boxes,
  Building2,
  HardHat,
  Inbox,
  Package,
  ScrollText,
  Settings,
  Video,
  Wrench,
} from 'lucide-react'

export interface ModuleCatalogEntry {
  key: string
  route: string
  title: string
  eyebrow: string
  description: string
  phase: 2 | 3 | 4 | 5
  phaseName: string
  icon: LucideIcon
  features: string[]
}

export const MODULE_CATALOG: Record<string, ModuleCatalogEntry> = {
  '/service-requests': {
    key: 'service-requests',
    route: '/ticketing/service-requests',
    title: 'Service Request Management',
    eyebrow: 'Operations · Module preview',
    description:
      'A single administrative queue for every request submitted to ITSD — hardware repair, CCTV review and equipment borrowing — with the original paper-form information preserved.',
    phase: 2,
    phaseName: 'Core Operations',
    icon: Inbox,
    features: [
      'Unified queue across all ITSD service types',
      'Search by ticket, requester, office and submission date',
      'Approve or reject with recorded reasons and remarks',
      'Complete paper-form fields including IBR number and power details',
      'Full request history linked to administrative decisions',
      'Duplicate detection and traceable ticket numbering',
    ],
  },
  '/repair-management': {
    key: 'repair-management',
    route: '/ticketing/repair-management',
    title: 'Repair Management',
    eyebrow: 'Operations · Module preview',
    description:
      'Manage the ITSD hardware repair workflow from request review and technician assignment through completion report verification and final closure.',
    phase: 2,
    phaseName: 'Core Operations',
    icon: Wrench,
    features: [
      'Repair request queue with complete equipment information',
      'Technician assignment with current workload visibility',
      'Priority management and reassignment controls',
      'Completion report review with diagnosis and parts replaced',
      'Administrative verification before a repair is closed',
      'Repair history synchronized with equipment status',
    ],
  },
  '/cctv-review': {
    key: 'cctv-review',
    route: '/ticketing/cctv-review',
    title: 'CCTV Review Management',
    eyebrow: 'Operations · Module preview',
    description:
      'Schedule CCTV review sessions, assign ITSD personnel, track client acknowledgments and verify completed reviews with privacy-conscious access controls.',
    phase: 3,
    phaseName: 'Specialized Operations',
    icon: Video,
    features: [
      'CCTV request queue with incident and camera details',
      'Review scheduling and assigned ITSD personnel',
      'Client acknowledgment tracking after each review',
      'Privacy-conscious access to sensitive CCTV records',
      'Verification of completed review acknowledgments',
      'Scheduling and access changes recorded in the audit trail',
    ],
  },
  '/equipment-borrowing': {
    key: 'equipment-borrowing',
    route: '/ticketing/equipment-borrowing',
    title: 'Equipment Borrowing Management',
    eyebrow: 'Operations · Module preview',
    description:
      'Process formal borrowing letters, check equipment availability, manage borrower slips, record releases and returns, and monitor overdue units.',
    phase: 3,
    phaseName: 'Specialized Operations',
    icon: Package,
    features: [
      'Formal borrowing letter and approval records',
      'Equipment availability verification before approval',
      'Complete borrower slip with PAR and signature fields',
      'Equipment release and return processing',
      'Overdue monitoring and return condition assessment',
      'Borrowing history linked to inventory records',
    ],
  },
  '/equipment-inventory': {
    key: 'equipment-inventory',
    route: '/ticketing/equipment-inventory',
    title: 'Equipment Inventory',
    eyebrow: 'Resources · Module preview',
    description:
      'Maintain the ITSD equipment register with tag, serial and PAR information, availability status, office assignment and complete borrowing and repair history.',
    phase: 4,
    phaseName: 'Resource Management',
    icon: Boxes,
    features: [
      'Equipment register with tag, serial and PAR information',
      'Equipment categories and availability statuses',
      'Search, filtering and office assignment tracking',
      'Borrowing and repair history for each unit',
      'Availability enforcement for borrowing requests',
      'Condition monitoring and retirement records',
    ],
  },
  '/technicians': {
    key: 'technicians',
    route: '/ticketing/technicians',
    title: 'Technician Management',
    eyebrow: 'Resources · Module preview',
    description:
      'Maintain ITSD technical personnel records, monitor assignment workloads and review completed repairs and performance statistics.',
    phase: 4,
    phaseName: 'Resource Management',
    icon: HardHat,
    features: [
      'Technician records with specialization and availability',
      'Activation and deactivation of technician records',
      'Assigned tickets and workload monitoring',
      'Ongoing and completed repair views',
      'Performance statistics and assignment history',
      'Capacity-aware assignment support',
    ],
  },
  '/offices': {
    key: 'offices',
    route: '/ticketing/offices',
    title: 'Office Management',
    eyebrow: 'Resources · Module preview',
    description:
      'Maintain the registry of City Government offices, their designated representatives and contact information, with request statistics for each office.',
    phase: 4,
    phaseName: 'Resource Management',
    icon: Building2,
    features: [
      'Government office registry with office codes',
      'Contact details and designated representatives',
      'Service request statistics by office',
      'Office-level request history',
      'Contact information maintenance',
      'Active and inactive office records',
    ],
  },
  '/reports': {
    key: 'reports',
    route: '/ticketing/reports',
    title: 'Reports & Analytics',
    eyebrow: 'Administration · Module preview',
    description:
      'Generate operational reports from live ITSD records, with filtering, summary statistics, printable layouts and PDF and Excel export.',
    phase: 5,
    phaseName: 'Administrative Tools',
    icon: BarChart3,
    features: [
      'Eight operational report categories',
      'Date range, service type, status, office and technician filters',
      'Summary statistics and visual analysis',
      'Printable report layouts',
      'PDF and Excel export',
      'Monthly and annual operational reporting',
    ],
  },
  '/notifications': {
    key: 'notifications',
    route: '/ticketing/notifications',
    title: 'Notification Center',
    eyebrow: 'Administration · Module preview',
    description:
      'The dedicated administrative notification center for new requests, pending approvals, completed reports, upcoming reviews and equipment due dates.',
    phase: 5,
    phaseName: 'Administrative Tools',
    icon: Bell,
    features: [
      'Central notification center for administrative events',
      'Read and unread status tracking',
      'Notification categories and timestamps',
      'Direct navigation to related transactions',
      'Mark one or all notifications as read',
      'Alerts for approvals, CCTV reviews and equipment due dates',
    ],
  },
  '/audit-logs': {
    key: 'audit-logs',
    route: '/ticketing/audit-logs',
    title: 'Audit Logs',
    eyebrow: 'Administration · Module preview',
    description:
      'A permanent, searchable record of administrative decisions — approvals, assignments, releases, verifications and configuration changes.',
    phase: 5,
    phaseName: 'Administrative Tools',
    icon: ScrollText,
    features: [
      'Immutable administrative audit trail',
      'Approval, rejection and assignment tracking',
      'Equipment release and return records',
      'CCTV scheduling and verification events',
      'Previous and new value comparison',
      'Searchable, filterable audit history',
    ],
  },
  '/settings': {
    key: 'settings',
    route: '/ticketing/settings',
    title: 'System Settings',
    eyebrow: 'Administration · Module preview',
    description:
      'Configure service categories, priorities, equipment categories, notification preferences, organization information and document numbering.',
    phase: 5,
    phaseName: 'Administrative Tools',
    icon: Settings,
    features: [
      'Service and equipment category configuration',
      'Request priority and status configuration',
      'Notification preference controls',
      'Organization and system information',
      'Document numbering format configuration',
      'Configuration changes recorded in the audit trail',
    ],
  },
}

export const DELIVERY_PHASES = [
  { number: 1, name: 'Foundation', detail: 'Design system, shell, navigation and dashboard' },
  { number: 2, name: 'Core Operations', detail: 'Service requests, repairs, assignment and verification' },
  { number: 3, name: 'Specialized Operations', detail: 'CCTV review, borrowing, slips and returns' },
  { number: 4, name: 'Resource Management', detail: 'Inventory, technicians and offices' },
  { number: 5, name: 'Administrative Tools', detail: 'Reports, notifications, audit logs and settings' },
] as const
