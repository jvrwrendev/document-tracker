import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarDays, Layers, RefreshCw } from 'lucide-react'
import { useAppData } from '../context/AppDataContext'
import { useToast } from '../context/ToastContext'
import {
  filterRequests,
  getDashboardStats,
  getDistribution,
  getMonthlyTrends,
  getOverdueReturns,
  getTechnicianWorkload,
  RANGE_OPTIONS,
  TYPE_FILTER_OPTIONS,
  rangeLabel,
  type RangeKey,
  type TypeFilter,
} from '../data/selectors'
import { NOW, formatTime } from '../data/format'
import type { RequestStatus, ServiceType } from '../data/types'
import { FilterSelect } from '../components/ui/Fields'
import { IconButton } from '../components/ui/IconButton'
import { PageHeader } from '../components/ui/PageHeader'
import { StatCards } from '../components/dashboard/StatCards'
import { RecentRequests } from '../components/dashboard/RecentRequests'
import { PendingApprovals } from '../components/dashboard/PendingApprovals'
import { MonthlyTrends } from '../components/dashboard/MonthlyTrends'
import { RequestDistribution } from '../components/dashboard/RequestDistribution'
import { TechnicianWorkload } from '../components/dashboard/TechnicianWorkload'
import { RecentActivities } from '../components/dashboard/RecentActivities'
import { OverdueReturns } from '../components/dashboard/OverdueReturns'

export function DashboardPage() {
  const { state } = useAppData()
  const { pushToast } = useToast()
  const navigate = useNavigate()
  const [range, setRange] = useState<RangeKey>('90d')
  const [type, setType] = useState<TypeFilter>('All')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    const timeout = window.setTimeout(() => setLoading(false), 750)
    return () => window.clearTimeout(timeout)
  }, [])

  const filtered = useMemo(
    () => filterRequests(state.requests, range, type),
    [state.requests, range, type],
  )
  const recent = useMemo(
    () =>
      [...filtered].sort(
        (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
      ),
    [filtered],
  )
  const pending = useMemo(
    () =>
      filtered
        .filter((request) => request.status === 'Pending')
        .sort((a, b) => new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime()),
    [filtered],
  )
  const stats = useMemo(
    () => getDashboardStats(state.requests, range, type),
    [state.requests, range, type],
  )
  const distribution = useMemo(() => getDistribution(filtered), [filtered])
  const trends = useMemo(() => getMonthlyTrends(state.requests, type), [state.requests, type])
  const workload = useMemo(
    () => getTechnicianWorkload(state.requests, state.technicians),
    [state.requests, state.technicians],
  )
  const overdue = useMemo(
    () => getOverdueReturns(state.loans, state.equipment, state.offices),
    [state.loans, state.equipment, state.offices],
  )

  const hasFilters = range !== '90d' || type !== 'All'

  function openFilteredRequests(status?: RequestStatus) {
    const params = new URLSearchParams()
    if (status) params.set('status', status)
    if (type !== 'All') params.set('type', type)
    const query = params.toString()
    navigate(`/ticketing/service-requests${query ? `?${query}` : ''}`)
  }

  function handleRefresh() {
    if (refreshing) return
    setRefreshing(true)
    window.setTimeout(() => {
      setRefreshing(false)
      pushToast({
        title: 'Dashboard refreshed',
        description: 'Operational data has been synchronized with current ITSD records.',
        variant: 'success',
      })
    }, 650)
  }

  function resetFilters() {
    setRange('90d')
    setType('All')
  }

  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow="Operations overview"
        title="Operational dashboard"
        description="A consolidated view of service requests, technician workload and equipment activity across the Information Technology Services Division."
        meta={
          <span className="page-meta">
            <span className="live-indicator" aria-hidden="true" />
            Data as of {formatTime(NOW)} · {filtered.length} requests in view
          </span>
        }
        actions={
          <div className="dashboard-filters">
            <FilterSelect
              value={range}
              options={RANGE_OPTIONS}
              onChange={setRange}
              ariaLabel="Filter dashboard by period"
              icon={<CalendarDays size={15} />}
              className="dashboard-filter-range"
            />
            <FilterSelect
              value={type}
              options={TYPE_FILTER_OPTIONS}
              onChange={setType}
              ariaLabel="Filter dashboard by service type"
              icon={<Layers size={15} />}
              className="dashboard-filter-type"
            />
            <IconButton
              icon={RefreshCw}
              label={refreshing ? 'Refreshing dashboard' : 'Refresh dashboard'}
              variant="bordered"
              onClick={handleRefresh}
              disabled={refreshing}
              className={refreshing ? 'is-spinning' : undefined}
            />
          </div>
        }
      />

      <StatCards
        stats={stats}
        range={range}
        loading={loading}
        onSelectStatus={openFilteredRequests}
      />

      <div className="dashboard-grid dashboard-grid--main">
        <RecentRequests
          requests={recent}
          loading={loading}
          hasFilters={hasFilters}
          onResetFilters={resetFilters}
        />
        <PendingApprovals
          requests={pending}
          loading={loading}
          totalPending={pending.length}
        />
      </div>

      <div className="dashboard-grid dashboard-grid--charts">
        <MonthlyTrends
          points={trends}
          loading={loading}
          typeFilter={type}
          onClearTypeFilter={() => setType('All')}
        />
        <RequestDistribution
          distribution={distribution}
          total={filtered.length}
          loading={loading}
          activeType={type}
          onSelectType={(next: ServiceType | 'All') => setType(next)}
          rangeDescription={rangeLabel(range).toLowerCase()}
        />
      </div>

      <div className="dashboard-grid dashboard-grid--lower">
        <TechnicianWorkload rows={workload} loading={loading} />
        <RecentActivities activities={state.activities} loading={loading} />
        <OverdueReturns rows={overdue} loading={loading} />
      </div>
    </div>
  )
}
