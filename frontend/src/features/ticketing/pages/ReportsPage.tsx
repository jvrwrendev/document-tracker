import { useMemo, useState } from 'react'
import {
  BarChart3,
  Boxes,
  Building2,
  CalendarDays,
  Download,
  FileText,
  Filter,
  HardHat,
  Inbox,
  Layers,
  Package,
  Printer,
  Video,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import { useAppData } from '../context/AppDataContext'
import { useToast } from '../context/ToastContext'
import { formatDate, formatFullDate, NOW, peso } from '../data/format'
import { getTechnician } from '../data/mockData'
import { getMonthlyTrends, getTechnicianWorkload } from '../data/selectors'
import {
  REQUEST_STATUSES,
  SERVICE_TYPES,
  type RequestStatus,
  type ServiceType,
} from '../data/types'
import { cx } from '../lib/cx'
import { Button } from '../components/ui/Button'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { DataTable, type DataTableColumn } from '../components/ui/DataTable'
import { FilterSelect } from '../components/ui/Fields'
import { PageHeader } from '../components/ui/PageHeader'

type ReportCategoryKey =
  | 'service-requests'
  | 'repairs'
  | 'cctv'
  | 'borrowing'
  | 'inventory'
  | 'technicians'
  | 'offices'
  | 'operational'

type DatePreset = 'all' | '7d' | '30d' | '90d' | 'year'

const REPORT_CATEGORIES: {
  key: ReportCategoryKey
  label: string
  description: string
  icon: LucideIcon
}[] = [
  { key: 'service-requests', label: 'Service Requests', description: 'Consolidated requests across all ITSD services', icon: Inbox },
  { key: 'repairs', label: 'Hardware Repairs', description: 'Repair lifecycle, diagnoses, and verified completions', icon: Wrench },
  { key: 'cctv', label: 'CCTV Reviews', description: 'Scheduled sessions, custodians, and client acknowledgments', icon: Video },
  { key: 'borrowing', label: 'Equipment Borrowing', description: 'Borrowing requests, active loans, and return compliance', icon: Package },
  { key: 'inventory', label: 'Equipment Inventory', description: 'PAR asset valuation, categories, and availability status', icon: Boxes },
  { key: 'technicians', label: 'Technician Performance', description: 'Ticket assignments, workload utilization, and completion rates', icon: HardHat },
  { key: 'offices', label: 'Office Requests', description: 'Service demand and completion breakdown by government office', icon: Building2 },
  { key: 'operational', label: 'Monthly & Annual', description: 'Monthly volume trends and annual operational summary', icon: BarChart3 },
]

interface ReportRow {
  id: string
  col1: string
  col2: string
  col3: string
  col4: string
  col5: string
}

function escapeCsv(value: string): string {
  const safe = value.replace(/"/g, '""')
  return /[",\n]/.test(safe) ? `"${safe}"` : safe
}

export function ReportsPage() {
  const { state } = useAppData()
  const { pushToast } = useToast()

  const [category, setCategory] = useState<ReportCategoryKey>('service-requests')
  const [dateRange, setDateRange] = useState<DatePreset>('year')
  const [serviceType, setServiceType] = useState<ServiceType | 'All'>('All')
  const [statusFilter, setStatusFilter] = useState<RequestStatus | 'All'>('All')
  const [officeFilter, setOfficeFilter] = useState('All')
  const [techFilter, setTechFilter] = useState('All')

  const filteredRequests = useMemo(() => {
    const nowMs = NOW.getTime()
    return state.requests.filter((req) => {
      const submittedMs = new Date(req.submittedAt).getTime()
      if (dateRange === '7d' && submittedMs < nowMs - 7 * 86400000) return false
      if (dateRange === '30d' && submittedMs < nowMs - 30 * 86400000) return false
      if (dateRange === '90d' && submittedMs < nowMs - 90 * 86400000) return false
      if (dateRange === 'year' && submittedMs < new Date('2026-01-01T00:00:00+08:00').getTime())
        return false

      if (category === 'repairs' && req.type !== 'Hardware Repair') return false
      if (category === 'cctv' && req.type !== 'CCTV Review') return false
      if (category === 'borrowing' && req.type !== 'Equipment Borrowing') return false
      if (
        (category === 'service-requests' || category === 'operational' || category === 'offices') &&
        serviceType !== 'All' &&
        req.type !== serviceType
      ) {
        return false
      }
      if (statusFilter !== 'All' && req.status !== statusFilter) return false
      if (officeFilter !== 'All' && req.officeCode !== officeFilter) return false
      if (techFilter !== 'All' && req.assignedTechnicianId !== techFilter) return false
      return true
    })
  }, [state.requests, category, dateRange, serviceType, statusFilter, officeFilter, techFilter])

  const reportData = useMemo<{
    headers: [string, string, string, string, string]
    rows: ReportRow[]
    kpis: { label: string; value: string | number; hint: string }[]
    bars: { label: string; value: number; color?: string }[]
  }>(() => {
    if (category === 'inventory') {
      const items = state.equipment
      const totalVal = items.reduce((s, e) => s + e.amount, 0)
      const byCat = items.reduce<Record<string, number>>((acc, e) => {
        acc[e.category] = (acc[e.category] ?? 0) + 1
        return acc
      }, {})
      return {
        headers: ['Tag / PAR', 'Equipment', 'Category', 'Location & Status', 'Amount'],
        rows: items.map((e) => ({
          id: e.id,
          col1: `${e.tagNumber} · ${e.parNumber}`,
          col2: `${e.name} (${e.brand})`,
          col3: e.category,
          col4: `${e.location} · ${e.status}`,
          col5: peso(e.amount),
        })),
        kpis: [
          { label: 'Total assets', value: items.length, hint: 'Registered ICT units' },
          { label: 'Available', value: items.filter((e) => e.status === 'Available').length, hint: 'Ready for issue' },
          { label: 'Borrowed / Repair', value: items.filter((e) => e.status === 'Borrowed' || e.status === 'Under Repair').length, hint: 'Active custody or service' },
          { label: 'Total PAR value', value: peso(totalVal), hint: 'Combined acquisition value' },
        ],
        bars: Object.entries(byCat)
          .sort((a, b) => b[1] - a[1])
          .map(([label, value]) => ({ label, value })),
      }
    }

    if (category === 'technicians') {
      const rows = getTechnicianWorkload(filteredRequests, state.technicians)
      const totalDone = rows.reduce((s, r) => s + r.completed, 0)
      const totalActive = rows.reduce((s, r) => s + r.active, 0)
      return {
        headers: ['Technician', 'Position', 'Active Load', 'Completed', 'Completion Rate'],
        rows: rows.map((r) => ({
          id: r.technician.id,
          col1: r.technician.name,
          col2: r.technician.position,
          col3: `${r.active} / ${r.technician.capacity} (${r.utilization}%)`,
          col4: String(r.completed),
          col5: `${r.totalAssigned > 0 ? Math.round((r.completed / r.totalAssigned) * 100) : 0}%`,
        })),
        kpis: [
          { label: 'Active technicians', value: state.technicians.filter((t) => t.active).length, hint: 'ITSD technical staff' },
          { label: 'Active assignments', value: totalActive, hint: 'Open assigned tickets' },
          { label: 'Completed tickets', value: totalDone, hint: 'Verified completions' },
          {
            label: 'Avg utilization',
            value: `${Math.round(rows.reduce((s, r) => s + r.utilization, 0) / Math.max(1, rows.length))}%`,
            hint: 'Across active roster',
          },
        ],
        bars: rows.map((r) => ({ label: r.technician.name, value: r.completed + r.active })),
      }
    }

    if (category === 'offices') {
      const officeStats = state.offices
        .map((office) => {
          const reqs = filteredRequests.filter((r) => r.officeCode === office.code)
          const done = reqs.filter((r) => r.status === 'Completed').length
          const pending = reqs.filter((r) => r.status === 'Pending').length
          return { office, total: reqs.length, done, pending }
        })
        .sort((a, b) => b.total - a.total)

      return {
        headers: ['Office Code', 'Office Name', 'Representative', 'Total / Pending', 'Completed'],
        rows: officeStats.map((o) => ({
          id: o.office.code,
          col1: o.office.code,
          col2: o.office.name,
          col3: o.office.representative,
          col4: `${o.total} total · ${o.pending} pending`,
          col5: `${o.done} (${o.total > 0 ? Math.round((o.done / o.total) * 100) : 0}%)`,
        })),
        kpis: [
          { label: 'Registered offices', value: state.offices.length, hint: 'City Government directory' },
          { label: 'Offices with requests', value: officeStats.filter((o) => o.total > 0).length, hint: 'In selected period' },
          { label: 'Total requests', value: filteredRequests.length, hint: 'Filtered records' },
          { label: 'Top office', value: officeStats[0]?.office.code ?? '—', hint: `${officeStats[0]?.total ?? 0} requests` },
        ],
        bars: officeStats.slice(0, 7).map((o) => ({ label: `${o.office.code} · ${o.office.shortName}`, value: o.total })),
      }
    }

    if (category === 'operational') {
      const trends = getMonthlyTrends(filteredRequests, serviceType)
      const total = filteredRequests.length
      const completed = filteredRequests.filter((r) => r.status === 'Completed').length
      return {
        headers: ['Month (2026)', 'Hardware Repair', 'CCTV Review', 'Equipment Borrowing', 'Monthly Total'],
        rows: trends.map((t) => ({
          id: t.key,
          col1: `${t.label} 2026`,
          col2: String(t.repair),
          col3: String(t.cctv),
          col4: String(t.borrowing),
          col5: String(t.total),
        })),
        kpis: [
          { label: 'Annual / Period volume', value: total, hint: 'All service requests' },
          { label: 'Completion rate', value: `${Math.round((completed / Math.max(1, total)) * 100)}%`, hint: `${completed} verified closed` },
          { label: 'Hardware repairs', value: filteredRequests.filter((r) => r.type === 'Hardware Repair').length, hint: 'Repair demand' },
          { label: 'CCTV + Borrowing', value: filteredRequests.filter((r) => r.type !== 'Hardware Repair').length, hint: 'Specialized services' },
        ],
        bars: trends.map((t) => ({ label: `${t.label} 2026`, value: t.total })),
      }
    }

    // Request-based reports (service-requests, repairs, cctv, borrowing)
    const completed = filteredRequests.filter((r) => r.status === 'Completed').length
    const pending = filteredRequests.filter((r) => r.status === 'Pending').length
    const active = filteredRequests.filter((r) => r.status === 'Approved' || r.status === 'In Progress').length
    const byStatus = REQUEST_STATUSES.map((st) => ({
      label: st,
      value: filteredRequests.filter((r) => r.status === st).length,
    })).filter((b) => b.value > 0)

    return {
      headers: ['Ticket / IBR', 'Summary & Equipment', 'Requester & Office', 'Assigned / Date', 'Status'],
      rows: filteredRequests.map((r) => ({
        id: r.id,
        col1: `${r.ticketNumber} · ${r.ibrNumber}`,
        col2: `${r.summary}${r.equipment ? ` (${r.equipment})` : ''}`,
        col3: `${r.requesterName} · ${r.officeCode}`,
        col4: `${getTechnician(r.assignedTechnicianId)?.name ?? 'Unassigned'} · ${formatDate(r.submittedAt)}`,
        col5: r.status,
      })),
      kpis: [
        { label: 'Total records', value: filteredRequests.length, hint: 'Matching report filters' },
        { label: 'Pending review', value: pending, hint: 'Awaiting decision' },
        { label: 'Approved / Active', value: active, hint: 'Currently in workflow' },
        { label: 'Completed', value: `${completed} (${Math.round((completed / Math.max(1, filteredRequests.length)) * 100)}%)`, hint: 'Verified & closed' },
      ],
      bars: byStatus,
    }
  }, [category, filteredRequests, serviceType, state.equipment, state.offices, state.technicians])

  const activeCategoryMeta = REPORT_CATEGORIES.find((c) => c.key === category)!
  const maxBar = Math.max(1, ...reportData.bars.map((b) => b.value))

  function handleExportExcel() {
    const csvLines = [
      reportData.headers.map(escapeCsv).join(','),
      ...reportData.rows.map((r) =>
        [r.col1, r.col2, r.col3, r.col4, r.col5].map(escapeCsv).join(','),
      ),
    ]
    const blob = new Blob(['\uFEFF' + csvLines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `ITSD-${category}-report-2026-12-01.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    pushToast({
      title: 'Excel spreadsheet exported',
      description: `Downloaded ${reportData.rows.length} live records as ITSD-${category}-report-2026-12-01.csv.`,
      variant: 'success',
    })
  }

  function handlePrintOrPdf(kind: 'print' | 'pdf') {
    pushToast({
      title: kind === 'pdf' ? 'Preparing PDF export' : 'Opening print layout',
      description: 'Choose "Save as PDF" or a printer in the browser print dialog.',
      variant: 'info',
    })
    window.setTimeout(() => window.print(), 250)
  }

  const columns: DataTableColumn<ReportRow>[] = [
    { key: 'c1', header: reportData.headers[0], render: (r) => <span className="request-cell__ticket">{r.col1}</span> },
    { key: 'c2', header: reportData.headers[1], render: (r) => <span className="stacked-cell__primary">{r.col2}</span> },
    { key: 'c3', header: reportData.headers[2], render: (r) => <span>{r.col3}</span> },
    { key: 'c4', header: reportData.headers[3], render: (r) => <span className="stacked-cell__secondary">{r.col4}</span> },
    { key: 'c5', header: reportData.headers[4], align: 'right', render: (r) => <strong>{r.col5}</strong> },
  ]

  return (
    <div className="ops-page reports-page">
      <div className="print-letterhead">
        <p className="print-letterhead__gov">Republic of the Philippines · {state.settings.organizationName}</p>
        <h1 className="print-letterhead__title">{state.settings.divisionName}</h1>
        <p className="print-letterhead__sub">
          {activeCategoryMeta.label} Report · Generated {formatFullDate(NOW)}
        </p>
      </div>

      <PageHeader
        eyebrow="Administration"
        title="Reports & Analytics"
        description="Generate official ITSD operational reports from live system records with multi-facet filtering, visual breakdowns, printable layouts, and Excel/PDF export."
        actions={
          <div className="ops-header-actions no-print">
            <Button variant="secondary" icon={Printer} onClick={() => handlePrintOrPdf('print')}>
              Print report
            </Button>
            <Button variant="secondary" icon={FileText} onClick={() => handlePrintOrPdf('pdf')}>
              Export PDF
            </Button>
            <Button icon={Download} onClick={handleExportExcel}>
              Export Excel
            </Button>
          </div>
        }
      />

      <div className="report-category-grid no-print" role="tablist" aria-label="Report categories">
        {REPORT_CATEGORIES.map((item) => {
          const Icon = item.icon
          const active = category === item.key
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              className={cx('report-cat-btn', active && 'is-active')}
              onClick={() => setCategory(item.key)}
            >
              <span className="report-cat-btn__icon"><Icon size={16} /></span>
              <span className="report-cat-btn__text">
                <strong>{item.label}</strong>
                <span>{item.description}</span>
              </span>
            </button>
          )
        })}
      </div>

      <Card className="no-print">
        <div className="ops-toolbar" style={{ borderBottom: 0 }}>
          <div className="ops-toolbar__filters">
            <FilterSelect
              value={dateRange}
              options={[
                { value: '7d', label: 'Last 7 days' },
                { value: '30d', label: 'Last 30 days' },
                { value: '90d', label: 'Last 90 days' },
                { value: 'year', label: 'This year (2026)' },
                { value: 'all', label: 'All records' },
              ]}
              onChange={setDateRange}
              ariaLabel="Report date range"
              icon={<CalendarDays size={14} />}
              compact
            />
            <FilterSelect
              value={serviceType}
              options={[
                { value: 'All', label: 'All service types' },
                ...SERVICE_TYPES.map((t) => ({ value: t, label: t })),
              ]}
              onChange={setServiceType}
              ariaLabel="Filter by service type"
              icon={<Layers size={14} />}
              compact
            />
            <FilterSelect
              value={statusFilter}
              options={[
                { value: 'All', label: 'All statuses' },
                ...REQUEST_STATUSES.map((s) => ({ value: s, label: s })),
              ]}
              onChange={setStatusFilter}
              ariaLabel="Filter by status"
              icon={<Filter size={14} />}
              compact
            />
            <FilterSelect
              value={officeFilter}
              options={[
                { value: 'All', label: 'All offices' },
                ...state.offices.map((o) => ({ value: o.code, label: `${o.code} · ${o.shortName}` })),
              ]}
              onChange={setOfficeFilter}
              ariaLabel="Filter by office"
              icon={<Building2 size={14} />}
              compact
              className="ops-toolbar__select--wide"
            />
            <FilterSelect
              value={techFilter}
              options={[
                { value: 'All', label: 'All technicians' },
                ...state.technicians.map((t) => ({ value: t.id, label: t.name })),
              ]}
              onChange={setTechFilter}
              ariaLabel="Filter by technician"
              icon={<HardHat size={14} />}
              compact
              className="ops-toolbar__select--wide"
            />
          </div>
        </div>
      </Card>

      <section className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
        {reportData.kpis.map((kpi) => (
          <div key={kpi.label} className="stat-card stat-card--total">
            <div className="stat-card__head">
              <span className="stat-card__label">{kpi.label}</span>
            </div>
            <p className="stat-card__value">{kpi.value}</p>
            <p className="stat-card__meta">{kpi.hint}</p>
          </div>
        ))}
      </section>

      {reportData.bars.length > 0 ? (
        <Card>
          <CardHeader
            title={`${activeCategoryMeta.label} breakdown`}
            subtitle="Visual distribution computed directly from live filtered ITSD records."
            icon={<BarChart3 size={17} />}
          />
          <CardBody>
            <div className="report-bars">
              {reportData.bars.map((bar) => (
                <div key={bar.label} className="report-bar-row">
                  <span className="report-bar-row__label">{bar.label}</span>
                  <div className="report-bar-row__track">
                    <div
                      className="report-bar-row__fill"
                      style={{ width: `${Math.max(4, Math.round((bar.value / maxBar) * 100))}%` }}
                    />
                  </div>
                  <strong className="report-bar-row__value">{bar.value}</strong>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      ) : null}

      <Card>
        <CardHeader
          title={`${activeCategoryMeta.label} dataset`}
          subtitle={activeCategoryMeta.description}
          count={reportData.rows.length}
        />
        <CardBody padded={false}>
          <DataTable
            data={reportData.rows}
            columns={columns}
            rowKey={(row) => row.id}
            pageSize={12}
            emptyTitle="No report records match the selected filters"
            emptyDescription="Broaden the date range, office, or status filters."
            paginationLabel="report rows"
            rowsLabel="Report preview table"
          />
        </CardBody>
      </Card>
    </div>
  )
}
