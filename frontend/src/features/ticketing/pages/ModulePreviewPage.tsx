import { useMemo } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Filter,
  LayoutDashboard,
  Lock,
  X,
} from 'lucide-react'
import { MODULE_CATALOG, DELIVERY_PHASES } from '../config/moduleCatalog'
import { useAppData } from '../context/AppDataContext'
import { formatDate, NOW } from '../data/format'
import { filterRequests, getOverdueReturns } from '../data/selectors'
import { REQUEST_STATUSES, SERVICE_TYPES } from '../data/types'
import type { RequestStatus, ServiceType } from '../data/types'
import { Callout } from '../components/ui/Callout'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { NotFoundPage } from './NotFoundPage'

interface PreviewMetric {
  label: string
  value: string | number
  hint: string
}

export function ModulePreviewPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { state } = useAppData()
  const config = MODULE_CATALOG[location.pathname]

  const params = new URLSearchParams(location.search)
  const rawStatus = params.get('status')
  const rawType = params.get('type')
  const statusFilter = REQUEST_STATUSES.includes(rawStatus as RequestStatus)
    ? (rawStatus as RequestStatus)
    : null
  const typeFilter = SERVICE_TYPES.includes(rawType as ServiceType)
    ? (rawType as ServiceType)
    : null
  const contextualCount = state.requests.filter(
    (request) =>
      (!statusFilter || request.status === statusFilter) &&
      (!typeFilter || request.type === typeFilter),
  ).length

  const metrics = useMemo<PreviewMetric[]>(() => {
    if (!config) return []
    const repairs = state.requests.filter((request) => request.type === 'Hardware Repair')
    const cctv = state.requests.filter((request) => request.type === 'CCTV Review')
    const borrowing = state.requests.filter((request) => request.type === 'Equipment Borrowing')
    const activeLoans = state.loans.filter((loan) => !loan.returnedAt)
    const overdue = getOverdueReturns(state.loans, state.equipment, state.offices)
    const last90 = filterRequests(state.requests, '90d', 'All')
    const activeAssignments = state.requests.filter(
      (request) =>
        (request.status === 'Approved' || request.status === 'In Progress') &&
        Boolean(request.assignedTechnicianId),
    ).length

    switch (config.key) {
      case 'service-requests':
        return [
          { label: 'All requests on record', value: state.requests.length, hint: 'Across all three service types' },
          { label: 'Pending decisions', value: state.requests.filter((request) => request.status === 'Pending').length, hint: 'Awaiting administrative review' },
          { label: 'Completed requests', value: state.requests.filter((request) => request.status === 'Completed').length, hint: 'Verified and closed' },
        ]
      case 'repair-management':
        return [
          { label: 'Repair requests', value: repairs.length, hint: 'Hardware repair records' },
          { label: 'Active repairs', value: repairs.filter((request) => request.status === 'Approved' || request.status === 'In Progress').length, hint: 'Approved or in progress' },
          { label: 'Verified completions', value: repairs.filter((request) => request.status === 'Completed').length, hint: 'Closed after administrative verification' },
        ]
      case 'cctv-review':
        return [
          { label: 'CCTV requests', value: cctv.length, hint: 'Review requests on record' },
          { label: 'Scheduled / active', value: cctv.filter((request) => request.status === 'Approved' || request.status === 'In Progress').length, hint: 'Awaiting or undergoing review' },
          { label: 'Acknowledged reviews', value: cctv.filter((request) => request.status === 'Completed').length, hint: 'Completion acknowledged and verified' },
        ]
      case 'equipment-borrowing':
        return [
          { label: 'Active loans', value: activeLoans.length, hint: 'Equipment currently released' },
          { label: 'Overdue returns', value: overdue.length, hint: 'Past committed return dates' },
          { label: 'Borrowing requests', value: borrowing.length, hint: 'All borrowing records' },
        ]
      case 'equipment-inventory':
        return [
          { label: 'Registered equipment', value: state.equipment.length, hint: 'All categories on record' },
          { label: 'Available units', value: state.equipment.filter((item) => item.status === 'Available').length, hint: 'Ready for assignment' },
          { label: 'Borrowed units', value: state.equipment.filter((item) => item.status === 'Borrowed').length, hint: 'Currently released to offices' },
        ]
      case 'technicians':
        return [
          { label: 'ITSD technicians', value: state.technicians.length, hint: 'Technical personnel records' },
          { label: 'Available now', value: state.technicians.filter((technician) => technician.availability === 'Available').length, hint: 'Ready for assignment' },
          { label: 'Active assignments', value: activeAssignments, hint: 'Open tickets across technicians' },
        ]
      case 'offices':
        return [
          { label: 'Registered offices', value: state.offices.length, hint: 'City Government offices' },
          { label: 'Active offices', value: state.offices.filter((office) => office.active).length, hint: 'Eligible to lodge requests' },
          { label: 'Offices with requests', value: new Set(last90.map((request) => request.officeCode)).size, hint: 'In the last 90 days' },
        ]
      case 'reports':
        return [
          { label: 'Requests this year', value: state.requests.length, hint: 'Source records for reporting' },
          {
            label: 'Overall completion',
            value: `${Math.round((state.requests.filter((request) => request.status === 'Completed').length / Math.max(1, state.requests.length)) * 100)}%`,
            hint: 'Completed against total requests',
          },
          { label: 'Report categories', value: 8, hint: 'Operational and management reports' },
        ]
      case 'notifications':
        return [
          { label: 'Unread notifications', value: state.notifications.filter((notification) => !notification.read).length, hint: 'Require administrator attention' },
          { label: 'Notifications today', value: state.notifications.filter((notification) => formatDate(notification.timestamp) === formatDate(NOW)).length, hint: 'Generated on the current date' },
          { label: 'Total notifications', value: state.notifications.length, hint: 'Retained in the notification center' },
        ]
      case 'audit-logs':
        return [
          { label: 'Administrative actions', value: state.activities.length, hint: 'Recorded in the activity trail' },
          { label: 'Request decisions', value: state.requests.filter((request) => request.status === 'Approved' || request.status === 'Rejected').length, hint: 'Approvals and rejections' },
          { label: 'Modules covered', value: new Set(state.activities.map((activity) => activity.module)).size, hint: 'Operational areas with activity' },
        ]
      case 'settings':
        return [
          { label: 'Configurable areas', value: 6, hint: 'Categories, statuses, priorities and more' },
          { label: 'Request statuses', value: 6, hint: 'Current administrative workflow' },
          { label: 'Document format', value: 'SR-2026-####', hint: 'Ticket numbering pattern' },
        ]
      default:
        return []
    }
  }, [config, state])

  if (!config) return <NotFoundPage />

  const Icon = config.icon
  const metaLabel = `${contextualCount} matching record${contextualCount === 1 ? '' : 's'}`

  return (
    <div className="preview-page">
      <PageHeader
        eyebrow={config.eyebrow}
        title={config.title}
        description={config.description}
        actions={
          <div className="preview-actions">
            <Button
              variant="secondary"
              icon={LayoutDashboard}
              onClick={() => navigate('/ticketing/dashboard')}
            >
              Back to dashboard
            </Button>
          </div>
        }
      />

      <Callout tone="info" title={`Scheduled for Phase ${config.phase} — ${config.phaseName}`}>
        Phase 1 (Foundation) and Phase 2 (Core Operations: Service Requests &amp; Repair
        Management) are complete. This preview defines the operational scope scheduled for Phase{' '}
        {config.phase}.
      </Callout>

      {statusFilter || typeFilter ? (
        <div className="preview-filterbar">
          <span className="preview-filterbar__icon" aria-hidden="true">
            <Filter size={16} />
          </span>
          <div className="preview-filterbar__body">
            <p className="preview-filterbar__title">Dashboard selection applied</p>
            <div className="preview-filterbar__chips">
              {statusFilter ? <span className="filter-chip">Status · {statusFilter}</span> : null}
              {typeFilter ? <span className="filter-chip">Type · {typeFilter}</span> : null}
              <span className="filter-chip filter-chip--count">{metaLabel}</span>
            </div>
          </div>
          <button
            type="button"
            className="preview-filterbar__clear"
            onClick={() => navigate(location.pathname)}
          >
            <X size={14} />
            Clear selection
          </button>
        </div>
      ) : null}

      <div className="preview-metrics">
        {metrics.map((metric) => (
          <div className="preview-metric" key={metric.label}>
            <p className="preview-metric__label">{metric.label}</p>
            <p
              className={`preview-metric__value${String(metric.value).length > 8 ? ' preview-metric__value--compact' : ''}`}
            >
              {metric.value}
            </p>
            <p className="preview-metric__hint">{metric.hint}</p>
          </div>
        ))}
      </div>

      <div className="preview-columns">
        <Card>
          <CardHeader
            title="Planned capabilities"
            subtitle={`Defined scope for ${config.phaseName.toLowerCase()}.`}
            icon={<Icon size={17} />}
          />
          <CardBody>
            <ul className="feature-list">
              {config.features.map((feature) => (
                <li className="feature-list__item" key={feature}>
                  <span className="feature-list__check" aria-hidden="true">
                    <Check size={13} strokeWidth={2.4} />
                  </span>
                  {feature}
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Delivery roadmap"
            subtitle="Incremental build sequence for the admin console."
          />
          <CardBody>
            <ol className="roadmap">
              {DELIVERY_PHASES.map((phase) => {
                const isComplete = phase.number <= 2
                const isNext = phase.number === config.phase
                return (
                  <li
                    className={`roadmap__item${isComplete ? ' is-complete' : ''}${isNext ? ' is-next' : ''}`}
                    key={phase.number}
                  >
                    <span className="roadmap__number">
                      {isComplete ? <Check size={13} strokeWidth={2.6} /> : phase.number}
                    </span>
                    <div className="roadmap__body">
                      <p className="roadmap__name">{phase.name}</p>
                      <p className="roadmap__detail">{phase.detail}</p>
                    </div>
                    <span className="roadmap__status">
                      {isComplete ? 'Complete' : isNext ? 'Up next' : 'Planned'}
                    </span>
                  </li>
                )
              })}
            </ol>
            <div className="roadmap__note">
              <CheckCircle2 size={14} />
              Phases 1 &amp; 2 complete — ready for Phase 3.
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="preview-footnote">
        <span className="preview-footnote__icon" aria-hidden="true">
          <Lock size={16} />
        </span>
        <div className="preview-footnote__text">
          <p>Administrator-only module</p>
          <p>
            Every operational action delivered in this module will require ITSD administrator
            authorization and will be written to the audit trail.
          </p>
        </div>
        <Link to="/ticketing/audit-logs" className="text-link">
          Preview audit logs
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  )
}
