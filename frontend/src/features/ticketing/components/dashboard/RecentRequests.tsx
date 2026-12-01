import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ClipboardCheck, Copy, Eye, MoreHorizontal } from 'lucide-react'
import type { ServiceRequest } from '../../data/types'
import { formatDateShort, formatRelative } from '../../data/format'
import { useRequestDrawer } from '../../context/RequestDrawerContext'
import { useToast } from '../../context/ToastContext'
import { Button } from '../ui/Button'
import { Card, CardBody, CardHeader } from '../ui/Card'
import { DataTable, type DataTableColumn } from '../ui/DataTable'
import { Dropdown, DropdownItem } from '../ui/Dropdown'
import { SearchInput } from '../ui/Fields'
import { StatusBadge, TypeBadge } from '../ui/Badge'

export function RecentRequests({
  requests,
  loading,
  hasFilters,
  onResetFilters,
}: {
  requests: ServiceRequest[]
  loading: boolean
  hasFilters: boolean
  onResetFilters: () => void
}) {
  const { openRequest } = useRequestDrawer()
  const { pushToast } = useToast()
  const [search, setSearch] = useState('')

  const searched = useMemo(() => {
    const needle = search.trim().toLowerCase()
    if (!needle) return requests
    return requests.filter((request) =>
      [
        request.ticketNumber,
        request.requesterName,
        request.officeName,
        request.officeCode,
        request.summary,
        request.type,
      ]
        .join(' ')
        .toLowerCase()
        .includes(needle),
    )
  }, [requests, search])

  async function copyTicket(ticketNumber: string) {
    try {
      await navigator.clipboard.writeText(ticketNumber)
      pushToast({
        title: 'Ticket number copied',
        description: `${ticketNumber} is ready to paste.`,
        variant: 'success',
      })
    } catch {
      pushToast({
        title: 'Unable to copy',
        description: 'Copy the ticket number directly from the table.',
        variant: 'error',
      })
    }
  }

  const columns: DataTableColumn<ServiceRequest>[] = [
    {
      key: 'request',
      header: 'Request',
      sortValue: (request) => request.ticketNumber,
      render: (request) => (
        <div className="request-cell">
          <div className="request-cell__top">
            <span className="request-cell__ticket">{request.ticketNumber}</span>
            <TypeBadge type={request.type} short />
          </div>
          <p className="request-cell__summary">{request.summary}</p>
        </div>
      ),
    },
    {
      key: 'requester',
      header: 'Requester',
      sortValue: (request) => request.requesterName,
      width: '26%',
      render: (request) => (
        <div className="stacked-cell">
          <span className="stacked-cell__primary">{request.requesterName}</span>
          <span className="stacked-cell__secondary">{request.officeCode} · {request.officeName}</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (request) => request.status,
      render: (request) => <StatusBadge status={request.status} />,
      width: '128px',
    },
    {
      key: 'submitted',
      header: 'Submitted',
      sortValue: (request) => new Date(request.submittedAt).getTime(),
      render: (request) => (
        <div className="stacked-cell">
          <span className="stacked-cell__primary stacked-cell__primary--date">
            {formatDateShort(request.submittedAt)}
          </span>
          <span className="stacked-cell__secondary">{formatRelative(request.submittedAt)}</span>
        </div>
      ),
      width: '92px',
    },
    {
      key: 'actions',
      header: '',
      width: '44px',
      render: (request) => (
        <div className="table__actions" onClick={(event) => event.stopPropagation()}>
          <Dropdown
            width={196}
            menuLabel={`Actions for ${request.ticketNumber}`}
            trigger={(props) => (
              <button
                type="button"
                className="row-action"
                aria-label={`Actions for ${request.ticketNumber}`}
                {...props}
              >
                <MoreHorizontal size={17} />
              </button>
            )}
          >
            <DropdownItem icon={Eye} onClick={() => openRequest(request.id)}>
              View details
            </DropdownItem>
            {request.status === 'Pending' ? (
              <DropdownItem icon={ClipboardCheck} onClick={() => openRequest(request.id)}>
                Review approval
              </DropdownItem>
            ) : null}
            <DropdownItem icon={Copy} onClick={() => void copyTicket(request.ticketNumber)}>
              Copy ticket number
            </DropdownItem>
          </Dropdown>
        </div>
      ),
    },
  ]

  const isSearching = search.trim().length > 0
  const emptyTitle = hasFilters
    ? 'No requests match the selected filters'
    : isSearching
      ? 'No requests match your search'
      : 'No recent service requests'
  const emptyDescription = hasFilters
    ? 'Adjust the period or service type to see more requests.'
    : isSearching
      ? 'Try a different ticket number, requester or office.'
      : 'New submissions will appear here as offices lodge requests.'

  return (
    <Card className="recent-requests-card">
      <CardHeader
        title="Recent service requests"
        subtitle="Latest submissions across all ITSD service types."
        actions={
          <div className="card-header__tools">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search requests"
              compact
              aria-label="Search recent requests"
              className="recent-requests-search"
            />
            <Link to="/ticketing/service-requests" className="text-link">
              View all
              <ArrowRight size={14} />
            </Link>
          </div>
        }
      />
      <CardBody padded={false}>
        <DataTable
          data={searched}
          columns={columns}
          rowKey={(request) => request.id}
          pageSize={5}
          loading={loading}
          onRowClick={(request) => openRequest(request.id)}
          emptyTitle={emptyTitle}
          emptyDescription={emptyDescription}
          emptyAction={
            hasFilters ? (
              <Button variant="secondary" size="sm" onClick={onResetFilters}>
                Reset filters
              </Button>
            ) : undefined
          }
          initialSort={{ key: 'submitted', direction: 'desc' }}
          paginationLabel="requests"
          rowsLabel="Recent service requests"
        />
      </CardBody>
    </Card>
  )
}
