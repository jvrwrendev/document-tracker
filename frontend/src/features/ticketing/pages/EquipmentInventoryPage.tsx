import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  Eye,
  Filter,
  Layers,
  MoreHorizontal,
  Package,
  Pencil,
  Plus,
  Wrench,
  X,
} from 'lucide-react'
import { useAppData } from '../context/AppDataContext'
import { EQUIPMENT_ICONS } from '../config/equipmentIcons'
import { peso } from '../data/format'
import {
  EQUIPMENT_CATEGORIES,
  EQUIPMENT_STATUSES,
  type Equipment,
  type EquipmentCategory,
  type EquipmentStatus,
} from '../data/types'
import { cx } from '../lib/cx'
import { EquipmentStatusBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardBody, CardHeader } from '../components/ui/Card'
import { DataTable, type DataTableColumn } from '../components/ui/DataTable'
import { Dropdown, DropdownItem } from '../components/ui/Dropdown'
import { FilterSelect, SearchInput } from '../components/ui/Fields'
import { PageHeader } from '../components/ui/PageHeader'
import { EquipmentFormModal } from '../components/inventory/EquipmentFormModal'
import { EquipmentDetailDrawer } from '../components/inventory/EquipmentDetailDrawer'

export function EquipmentInventoryPage() {
  const { state } = useAppData()
  const [categoryFilter, setCategoryFilter] = useState<EquipmentCategory | 'All'>('All')
  const [statusFilter, setStatusFilter] = useState<EquipmentStatus | 'All'>('All')
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Equipment | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const counts = useMemo(() => {
    const map: Record<EquipmentStatus, number> = {
      Available: 0,
      Borrowed: 0,
      'Under Repair': 0,
      Unavailable: 0,
      Retired: 0,
    }
    let totalValue = 0
    state.equipment.forEach((item) => {
      map[item.status] += 1
      totalValue += item.amount
    })
    return { map, totalValue }
  }, [state.equipment])

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase()
    return state.equipment.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false
      if (statusFilter !== 'All' && item.status !== statusFilter) return false
      if (needle) {
        const hay = [
          item.name,
          item.tagNumber,
          item.serialNumber,
          item.brand,
          item.model,
          item.parNumber,
          item.parAssignedTo,
          item.location,
          item.category,
        ]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(needle)) return false
      }
      return true
    })
  }, [state.equipment, categoryFilter, statusFilter, search])

  const selectedEquipment = useMemo(
    () => (selectedId ? state.equipment.find((e) => e.id === selectedId) ?? null : null),
    [selectedId, state.equipment],
  )

  const hasFilters = categoryFilter !== 'All' || statusFilter !== 'All' || search.trim().length > 0

  const columns: DataTableColumn<Equipment>[] = [
    {
      key: 'name',
      header: 'Equipment & tag',
      sortValue: (item) => item.name,
      render: (item) => {
        const Icon = EQUIPMENT_ICONS[item.category] ?? Boxes
        return (
          <div className="ops-tech-cell">
            <span className="card-header__icon" aria-hidden="true">
              <Icon size={15} />
            </span>
            <div className="stacked-cell">
              <span className="stacked-cell__primary">{item.name}</span>
              <span className="stacked-cell__secondary">
                {item.tagNumber} · S/N {item.serialNumber}
              </span>
            </div>
          </div>
        )
      },
    },
    {
      key: 'category',
      header: 'Category',
      sortValue: (item) => item.category,
      width: '150px',
      render: (item) => (
        <div className="stacked-cell">
          <span className="stacked-cell__primary">{item.category}</span>
          <span className="stacked-cell__secondary">{item.brand} {item.model}</span>
        </div>
      ),
    },
    {
      key: 'par',
      header: 'PAR accountability',
      sortValue: (item) => item.parNumber,
      width: '21%',
      render: (item) => (
        <div className="stacked-cell">
          <span className="stacked-cell__primary">{item.parNumber}</span>
          <span className="stacked-cell__secondary">{item.parAssignedTo}</span>
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Location',
      sortValue: (item) => item.location,
      width: '17%',
      render: (item) => (
        <div className="stacked-cell">
          <span className="stacked-cell__primary">{item.location}</span>
          <span className="stacked-cell__secondary">Condition: {item.condition}</span>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      sortValue: (item) => item.amount,
      width: '108px',
      render: (item) => (
        <span className="stacked-cell__primary stacked-cell__primary--date">
          {peso(item.amount)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (item) => item.status,
      width: '132px',
      render: (item) => <EquipmentStatusBadge status={item.status} />,
    },
    {
      key: 'actions',
      header: '',
      width: '48px',
      render: (item) => (
        <div className="table__actions" onClick={(e) => e.stopPropagation()}>
          <Dropdown
            width={185}
            menuLabel={`Actions for ${item.tagNumber}`}
            trigger={(props) => (
              <button type="button" className="row-action" aria-label={`Actions for ${item.tagNumber}`} {...props}>
                <MoreHorizontal size={17} />
              </button>
            )}
          >
            <DropdownItem icon={Eye} onClick={() => setSelectedId(item.id)}>
              View specs &amp; history
            </DropdownItem>
            <DropdownItem
              icon={Pencil}
              onClick={() => {
                setEditing(item)
                setFormOpen(true)
              }}
            >
              Edit equipment
            </DropdownItem>
          </Dropdown>
        </div>
      ),
    },
  ]

  return (
    <div className="ops-page">
      <PageHeader
        eyebrow="Resources"
        title="Equipment Inventory"
        description="Official ITSD ICT asset registry tracking tag numbers, serial numbers, Property Acknowledgment Receipts (PAR), availability, and borrowing/repair history."
        actions={
          <Button
            icon={Plus}
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            Add equipment
          </Button>
        }
      />

      <section className="stats-grid" aria-label="Inventory summary">
        <button
          type="button"
          className={cx('stat-card stat-card--total', statusFilter === 'All' && 'is-selected')}
          onClick={() => setStatusFilter('All')}
        >
          <div className="stat-card__head">
            <span className="stat-card__label">Registered units</span>
            <span className="stat-card__icon"><Boxes size={17} /></span>
          </div>
          <p className="stat-card__value">{state.equipment.length}</p>
          <p className="stat-card__meta">All categories</p>
        </button>

        <button
          type="button"
          className={cx('stat-card stat-card--approved', statusFilter === 'Available' && 'is-selected')}
          onClick={() => setStatusFilter(statusFilter === 'Available' ? 'All' : 'Available')}
        >
          <div className="stat-card__head">
            <span className="stat-card__label">Available</span>
            <span className="stat-card__icon"><CheckCircle2 size={17} /></span>
          </div>
          <p className="stat-card__value">{counts.map.Available}</p>
          <p className="stat-card__meta">Ready for borrowing</p>
        </button>

        <button
          type="button"
          className={cx('stat-card stat-card--progress', statusFilter === 'Borrowed' && 'is-selected')}
          onClick={() => setStatusFilter(statusFilter === 'Borrowed' ? 'All' : 'Borrowed')}
        >
          <div className="stat-card__head">
            <span className="stat-card__label">Borrowed</span>
            <span className="stat-card__icon"><Package size={17} /></span>
          </div>
          <p className="stat-card__value">{counts.map.Borrowed}</p>
          <p className="stat-card__meta">Released to offices</p>
        </button>

        <button
          type="button"
          className={cx('stat-card stat-card--pending', statusFilter === 'Under Repair' && 'is-selected')}
          onClick={() => setStatusFilter(statusFilter === 'Under Repair' ? 'All' : 'Under Repair')}
        >
          <div className="stat-card__head">
            <span className="stat-card__label">Under repair</span>
            <span className="stat-card__icon"><Wrench size={17} /></span>
          </div>
          <p className="stat-card__value">{counts.map['Under Repair']}</p>
          <p className="stat-card__meta">In ITSD servicing</p>
        </button>

        <button
          type="button"
          className={cx('stat-card stat-card--rejected', statusFilter === 'Unavailable' && 'is-selected')}
          onClick={() => setStatusFilter(statusFilter === 'Unavailable' ? 'All' : 'Unavailable')}
        >
          <div className="stat-card__head">
            <span className="stat-card__label">Unavailable / Retired</span>
            <span className="stat-card__icon"><AlertTriangle size={17} /></span>
          </div>
          <p className="stat-card__value">{counts.map.Unavailable + counts.map.Retired}</p>
          <p className="stat-card__meta">Blocked from loans</p>
        </button>

        <div className="stat-card stat-card--assigned">
          <div className="stat-card__head">
            <span className="stat-card__label">Asset valuation</span>
            <span className="stat-card__icon"><Layers size={17} /></span>
          </div>
          <p className="stat-card__value" style={{ fontSize: 19 }}>{peso(counts.totalValue)}</p>
          <p className="stat-card__meta">Total PAR value</p>
        </div>
      </section>

      <Card>
        <CardHeader
          title="Equipment register"
          subtitle="Click any equipment row to inspect PAR accountability, borrowing history, and repair history."
          icon={<Boxes size={17} />}
          count={filtered.length}
        />

        <div className="ops-toolbar">
          <div className="ops-toolbar__filters">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search name, tag #, serial #, PAR #, office…"
              compact
              aria-label="Search equipment inventory"
              className="ops-toolbar__search"
            />
            <FilterSelect
              value={categoryFilter}
              options={[
                { value: 'All', label: 'All categories' },
                ...EQUIPMENT_CATEGORIES.map((c) => ({ value: c, label: c })),
              ]}
              onChange={setCategoryFilter}
              ariaLabel="Filter by category"
              icon={<Layers size={14} />}
              compact
              className="ops-toolbar__select--wide"
            />
            <FilterSelect
              value={statusFilter}
              options={[
                { value: 'All', label: 'All statuses' },
                ...EQUIPMENT_STATUSES.map((s) => ({ value: s, label: s })),
              ]}
              onChange={setStatusFilter}
              ariaLabel="Filter by status"
              icon={<Filter size={14} />}
              compact
              className="ops-toolbar__select"
            />
            {hasFilters ? (
              <button
                type="button"
                className="ops-clear-btn"
                onClick={() => {
                  setCategoryFilter('All')
                  setStatusFilter('All')
                  setSearch('')
                }}
              >
                <X size={13} /> Clear filters
              </button>
            ) : null}
          </div>
        </div>

        <CardBody padded={false}>
          <DataTable
            data={filtered}
            columns={columns}
            rowKey={(item) => item.id}
            pageSize={10}
            onRowClick={(item) => setSelectedId(item.id)}
            initialSort={{ key: 'name', direction: 'asc' }}
            emptyTitle="No equipment matches your filters"
            emptyDescription="Adjust filters or register a new equipment unit."
            paginationLabel="equipment units"
            rowsLabel="Equipment inventory table"
          />
        </CardBody>
      </Card>

      <EquipmentFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        editing={editing}
      />

      <EquipmentDetailDrawer
        equipment={selectedEquipment}
        onClose={() => setSelectedId(null)}
        onEdit={(item) => {
          setEditing(item)
          setFormOpen(true)
        }}
      />
    </div>
  )
}
