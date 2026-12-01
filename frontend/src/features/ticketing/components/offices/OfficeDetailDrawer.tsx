import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Pencil, X } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { useRequestDrawer } from '../../context/RequestDrawerContext'
import { formatDate } from '../../data/format'
import type { Office } from '../../data/types'
import { cx } from '../../lib/cx'
import { StatusBadge, TypeBadge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Tabs } from '../ui/Tabs'

export function OfficeDetailDrawer({
  office,
  onClose,
  onEdit,
}: {
  office: Office | null
  onClose: () => void
  onEdit: (office: Office) => void
}) {
  const { state } = useAppData()
  const { openRequest } = useRequestDrawer()
  const [tab, setTab] = useState<'info' | 'requests'>('info')

  if (!office) return null

  const officeRequests = state.requests
    .filter((r) => r.officeCode === office.code)
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
  const repairs = officeRequests.filter((r) => r.type === 'Hardware Repair').length
  const cctv = officeRequests.filter((r) => r.type === 'CCTV Review').length
  const borrowing = officeRequests.filter((r) => r.type === 'Equipment Borrowing').length
  const completed = officeRequests.filter((r) => r.status === 'Completed').length

  return createPortal(
    <div className="ticketing-app">
      <div
        className="drawer-backdrop"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose()
        }}
      >
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={office.name}>
        <header className="drawer__header">
          <div className="drawer__heading">
            <p className="drawer__eyebrow">City Government office · {office.code}</p>
            <div className="drawer__title-row">
              <h2 className="drawer__title">{office.name}</h2>
            </div>
            <p className="drawer__meta">{office.address}</p>
            <div className="drawer__badges">
              <span className={cx('badge status-badge', office.active ? 'badge--approved' : 'badge--cancelled')}>
                <span className="badge__dot" aria-hidden="true" />
                {office.active ? 'Active' : 'Inactive'}
              </span>
              <span className="drawer__ibr">{officeRequests.length} requests logged</span>
            </div>
          </div>
          <button type="button" className="drawer__close" onClick={onClose} aria-label="Close office details">
            <X size={19} />
          </button>
        </header>

        <div className="drawer__tabs">
          <Tabs
            items={[
              { id: 'info', label: 'Office information' },
              { id: 'requests', label: 'Service requests', count: officeRequests.length },
            ]}
            activeId={tab}
            onChange={(id) => setTab(id as 'info' | 'requests')}
          />
        </div>

        <div className="drawer__body">
          {tab === 'info' ? (
            <>
              <section className="detail-section">
                <div className="detail-section__head">
                  <h3 className="detail-section__title">Request statistics</h3>
                </div>
                <div className="mini-kpi-grid">
                  <div className="mini-kpi">
                    <span className="mini-kpi__label">Repairs</span>
                    <strong className="mini-kpi__value">{repairs}</strong>
                  </div>
                  <div className="mini-kpi">
                    <span className="mini-kpi__label">CCTV reviews</span>
                    <strong className="mini-kpi__value">{cctv}</strong>
                  </div>
                  <div className="mini-kpi">
                    <span className="mini-kpi__label">Borrowings</span>
                    <strong className="mini-kpi__value">{borrowing}</strong>
                  </div>
                  <div className="mini-kpi">
                    <span className="mini-kpi__label">Completed</span>
                    <strong className="mini-kpi__value">{completed}</strong>
                  </div>
                </div>
              </section>
              <section className="detail-section">
                <div className="detail-section__head">
                  <h3 className="detail-section__title">Contact &amp; representative</h3>
                </div>
                <dl className="detail-grid">
                  <div className="detail-field">
                    <dt className="detail-field__label">Office code</dt>
                    <dd className="detail-field__value">{office.code}</dd>
                  </div>
                  <div className="detail-field">
                    <dt className="detail-field__label">Representative</dt>
                    <dd className="detail-field__value">{office.representative}</dd>
                  </div>
                  <div className="detail-field">
                    <dt className="detail-field__label">Contact number</dt>
                    <dd className="detail-field__value">{office.contact}</dd>
                  </div>
                  <div className="detail-field">
                    <dt className="detail-field__label">Email address</dt>
                    <dd className="detail-field__value">{office.email}</dd>
                  </div>
                  <div className="detail-field detail-field--wide">
                    <dt className="detail-field__label">Office address</dt>
                    <dd className="detail-field__value">{office.address}</dd>
                  </div>
                </dl>
              </section>
            </>
          ) : (
            <section className="detail-section">
              <div className="detail-section__head">
                <h3 className="detail-section__title">Requests lodged by {office.code}</h3>
              </div>
              {officeRequests.length === 0 ? (
                <p className="review-card__empty">No requests recorded for this office.</p>
              ) : (
                <div className="entity-list">
                  {officeRequests.map((req) => (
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
                          {req.requesterName} · {formatDate(req.submittedAt)}
                        </p>
                      </div>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <TypeBadge type={req.type} short />
                        <StatusBadge status={req.status} />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>

        <footer className="drawer__footer">
          <span className="drawer__footer-note">City Government of Valencia registry</span>
          <div className="drawer__footer-actions">
            <Button variant="secondary" onClick={onClose}>Close</Button>
            <Button
              icon={Pencil}
              onClick={() => {
                onClose()
                onEdit(office)
              }}
            >
              Edit office
            </Button>
          </div>
        </footer>
      </aside>
      </div>
    </div>,
    document.body,
  )
}
