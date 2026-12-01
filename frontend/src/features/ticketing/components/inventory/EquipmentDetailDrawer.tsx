import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Pencil, X } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { useRequestDrawer } from '../../context/RequestDrawerContext'
import { formatDate, peso } from '../../data/format'
import { getOffice } from '../../data/mockData'
import type { Equipment } from '../../data/types'
import { EquipmentStatusBadge, StatusBadge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Tabs } from '../ui/Tabs'

export function EquipmentDetailDrawer({
  equipment,
  onClose,
  onEdit,
}: {
  equipment: Equipment | null
  onClose: () => void
  onEdit: (item: Equipment) => void
}) {
  const { state } = useAppData()
  const { openRequest } = useRequestDrawer()
  const [tab, setTab] = useState<'specs' | 'borrowing' | 'repairs'>('specs')

  if (!equipment) return null

  const loanHistory = state.loans.filter((loan) => loan.equipmentId === equipment.id)
  const borrowingRequests = state.requests.filter(
    (r) =>
      r.type === 'Equipment Borrowing' &&
      (r.equipmentId === equipment.id || r.equipment?.includes(equipment.tagNumber)),
  )
  const repairHistory = state.requests.filter(
    (r) =>
      r.type === 'Hardware Repair' &&
      (r.equipmentId === equipment.id || r.equipment?.includes(equipment.tagNumber)),
  )

  return createPortal(
    <div className="ticketing-app">
      <div
        className="drawer-backdrop"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose()
        }}
      >
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={equipment.name}>
        <header className="drawer__header">
          <div className="drawer__heading">
            <p className="drawer__eyebrow">Equipment inventory · {equipment.category}</p>
            <div className="drawer__title-row">
              <h2 className="drawer__title">{equipment.name}</h2>
              <EquipmentStatusBadge status={equipment.status} />
            </div>
            <p className="drawer__meta">
              {equipment.tagNumber} · {equipment.parNumber} · {peso(equipment.amount)}
            </p>
          </div>
          <button type="button" className="drawer__close" onClick={onClose} aria-label="Close equipment details">
            <X size={19} />
          </button>
        </header>

        <div className="drawer__tabs">
          <Tabs
            items={[
              { id: 'specs', label: 'Specifications & PAR' },
              { id: 'borrowing', label: 'Borrowing history', count: loanHistory.length + borrowingRequests.length },
              { id: 'repairs', label: 'Repair history', count: repairHistory.length },
            ]}
            activeId={tab}
            onChange={(id) => setTab(id as 'specs' | 'borrowing' | 'repairs')}
          />
        </div>

        <div className="drawer__body">
          {tab === 'specs' ? (
            <>
              <section className="detail-section">
                <div className="detail-section__head">
                  <h3 className="detail-section__title">Hardware identification</h3>
                </div>
                <dl className="detail-grid">
                  <div className="detail-field">
                    <dt className="detail-field__label">Tag number</dt>
                    <dd className="detail-field__value">{equipment.tagNumber}</dd>
                  </div>
                  <div className="detail-field">
                    <dt className="detail-field__label">Serial number</dt>
                    <dd className="detail-field__value">{equipment.serialNumber}</dd>
                  </div>
                  <div className="detail-field">
                    <dt className="detail-field__label">Brand</dt>
                    <dd className="detail-field__value">{equipment.brand}</dd>
                  </div>
                  <div className="detail-field">
                    <dt className="detail-field__label">Model</dt>
                    <dd className="detail-field__value">{equipment.model}</dd>
                  </div>
                  <div className="detail-field">
                    <dt className="detail-field__label">Category</dt>
                    <dd className="detail-field__value">{equipment.category}</dd>
                  </div>
                  <div className="detail-field">
                    <dt className="detail-field__label">Condition</dt>
                    <dd className="detail-field__value">{equipment.condition}</dd>
                  </div>
                </dl>
              </section>
              <section className="detail-section">
                <div className="detail-section__head">
                  <h3 className="detail-section__title">Accountability &amp; assignment</h3>
                </div>
                <dl className="detail-grid">
                  <div className="detail-field">
                    <dt className="detail-field__label">PAR number</dt>
                    <dd className="detail-field__value">{equipment.parNumber}</dd>
                  </div>
                  <div className="detail-field">
                    <dt className="detail-field__label">Acquisition amount</dt>
                    <dd className="detail-field__value">{peso(equipment.amount)}</dd>
                  </div>
                  <div className="detail-field detail-field--wide">
                    <dt className="detail-field__label">PAR assigned to</dt>
                    <dd className="detail-field__value">{equipment.parAssignedTo}</dd>
                  </div>
                  <div className="detail-field detail-field--wide">
                    <dt className="detail-field__label">Current office / location</dt>
                    <dd className="detail-field__value">{equipment.location}</dd>
                  </div>
                  <div className="detail-field detail-field--wide">
                    <dt className="detail-field__label">Remarks</dt>
                    <dd className="detail-field__value">{equipment.remarks ?? '—'}</dd>
                  </div>
                </dl>
              </section>
            </>
          ) : tab === 'borrowing' ? (
            <section className="detail-section">
              <div className="detail-section__head">
                <h3 className="detail-section__title">Loans &amp; borrowing requests</h3>
              </div>
              {loanHistory.length === 0 && borrowingRequests.length === 0 ? (
                <p className="review-card__empty">No borrowing history recorded for this unit.</p>
              ) : (
                <div className="entity-list">
                  {loanHistory.map((loan) => (
                    <div key={loan.id} className="entity-list__row">
                      <div>
                        <p className="entity-list__title">
                          {loan.borrowerName} · {getOffice(loan.officeCode)?.shortName ?? loan.officeCode}
                        </p>
                        <p className="entity-list__meta">
                          Released {formatDate(loan.releasedAt)} · Due {formatDate(loan.dueAt)}
                          {loan.returnedAt ? ` · Returned ${formatDate(loan.returnedAt)}` : ' · Currently out'}
                        </p>
                      </div>
                      <EquipmentStatusBadge status={loan.returnedAt ? 'Available' : 'Borrowed'} dot={false} />
                    </div>
                  ))}
                  {borrowingRequests.map((req) => (
                    <button
                      key={req.id}
                      type="button"
                      className="entity-list__row entity-list__row--clickable"
                      onClick={() => {
                        onClose()
                        openRequest(req.id)
                      }}
                    >
                      <div>
                        <p className="entity-list__title">{req.ticketNumber} · {req.summary}</p>
                        <p className="entity-list__meta">
                          {req.requesterName} ({req.officeCode}) · {formatDate(req.submittedAt)}
                        </p>
                      </div>
                      <StatusBadge status={req.status} />
                    </button>
                  ))}
                </div>
              )}
            </section>
          ) : (
            <section className="detail-section">
              <div className="detail-section__head">
                <h3 className="detail-section__title">Hardware repair history</h3>
              </div>
              {repairHistory.length === 0 ? (
                <p className="review-card__empty">No repair history recorded for this unit.</p>
              ) : (
                <div className="entity-list">
                  {repairHistory.map((req) => (
                    <button
                      key={req.id}
                      type="button"
                      className="entity-list__row entity-list__row--clickable"
                      onClick={() => {
                        onClose()
                        openRequest(req.id)
                      }}
                    >
                      <div>
                        <p className="entity-list__title">{req.ticketNumber} · {req.summary}</p>
                        <p className="entity-list__meta">
                          {req.officeCode} · {formatDate(req.submittedAt)}
                          {req.diagnosis ? ` · ${req.diagnosis}` : ''}
                        </p>
                      </div>
                      <StatusBadge status={req.status} />
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>

        <footer className="drawer__footer">
          <span className="drawer__footer-note">PAR accountability record</span>
          <div className="drawer__footer-actions">
            <Button variant="secondary" onClick={onClose}>Close</Button>
            <Button
              icon={Pencil}
              onClick={() => {
                onClose()
                onEdit(equipment)
              }}
            >
              Edit equipment
            </Button>
          </div>
        </footer>
      </aside>
      </div>
    </div>,
    document.body,
  )
}
