import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Pencil, X } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { useRequestDrawer } from '../../context/RequestDrawerContext'
import { formatDate, initialsOf } from '../../data/format'
import type { Technician } from '../../data/types'
import { Avatar } from '../ui/Avatar'
import { AvailabilityBadge, StatusBadge, TypeBadge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Tabs } from '../ui/Tabs'

export function TechnicianDetailDrawer({
  technician,
  onClose,
  onEdit,
}: {
  technician: Technician | null
  onClose: () => void
  onEdit: (tech: Technician) => void
}) {
  const { state } = useAppData()
  const { openRequest } = useRequestDrawer()
  const [tab, setTab] = useState<'overview' | 'ongoing' | 'completed'>('overview')

  if (!technician) return null

  const assigned = state.requests.filter((r) => r.assignedTechnicianId === technician.id)
  const ongoing = assigned.filter((r) => r.status === 'Approved' || r.status === 'In Progress')
  const completed = assigned.filter((r) => r.status === 'Completed')
  const completionRate =
    assigned.length > 0 ? Math.round((completed.length / assigned.length) * 100) : 0

  return createPortal(
    <div className="ticketing-app">
      <div
        className="drawer-backdrop"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose()
        }}
      >
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={technician.name}>
        <header className="drawer__header">
          <div className="drawer__heading">
            <p className="drawer__eyebrow">ITSD technical personnel</p>
            <div className="drawer__title-row">
              <Avatar initials={initialsOf(technician.name)} size={34} tone="navy" />
              <h2 className="drawer__title">{technician.name}</h2>
            </div>
            <p className="drawer__meta">{technician.position}</p>
            <div className="drawer__badges">
              <AvailabilityBadge availability={technician.availability} />
              <span className="drawer__ibr">{technician.active ? 'Active' : 'Inactive'}</span>
            </div>
          </div>
          <button type="button" className="drawer__close" onClick={onClose} aria-label="Close technician details">
            <X size={19} />
          </button>
        </header>

        <div className="drawer__tabs">
          <Tabs
            items={[
              { id: 'overview', label: 'Profile & stats' },
              { id: 'ongoing', label: 'Ongoing tickets', count: ongoing.length },
              { id: 'completed', label: 'Completed history', count: completed.length },
            ]}
            activeId={tab}
            onChange={(id) => setTab(id as 'overview' | 'ongoing' | 'completed')}
          />
        </div>

        <div className="drawer__body">
          {tab === 'overview' ? (
            <>
              <section className="detail-section">
                <div className="detail-section__head">
                  <h3 className="detail-section__title">Performance metrics</h3>
                </div>
                <div className="mini-kpi-grid">
                  <div className="mini-kpi">
                    <span className="mini-kpi__label">Total assigned</span>
                    <strong className="mini-kpi__value">{assigned.length}</strong>
                  </div>
                  <div className="mini-kpi">
                    <span className="mini-kpi__label">Active load</span>
                    <strong className="mini-kpi__value">
                      {ongoing.length} / {technician.capacity}
                    </strong>
                  </div>
                  <div className="mini-kpi">
                    <span className="mini-kpi__label">Completed</span>
                    <strong className="mini-kpi__value">{completed.length}</strong>
                  </div>
                  <div className="mini-kpi">
                    <span className="mini-kpi__label">Completion rate</span>
                    <strong className="mini-kpi__value">{completionRate}%</strong>
                  </div>
                </div>
              </section>

              <section className="detail-section">
                <div className="detail-section__head">
                  <h3 className="detail-section__title">Contact &amp; specialization</h3>
                </div>
                <dl className="detail-grid">
                  <div className="detail-field">
                    <dt className="detail-field__label">Contact number</dt>
                    <dd className="detail-field__value">{technician.contact}</dd>
                  </div>
                  <div className="detail-field">
                    <dt className="detail-field__label">Official email</dt>
                    <dd className="detail-field__value">{technician.email}</dd>
                  </div>
                  <div className="detail-field detail-field--wide">
                    <dt className="detail-field__label">Specializations</dt>
                    <dd className="detail-field__value">
                      <div className="tech-option__tags" style={{ marginTop: 4 }}>
                        {technician.specialization.map((s) => (
                          <span key={s} className="tech-option__tag">{s}</span>
                        ))}
                      </div>
                    </dd>
                  </div>
                </dl>
              </section>
            </>
          ) : (
            <section className="detail-section">
              <div className="detail-section__head">
                <h3 className="detail-section__title">
                  {tab === 'ongoing' ? 'Ongoing assignments' : 'Completed assignments'}
                </h3>
              </div>
              {(tab === 'ongoing' ? ongoing : completed).length === 0 ? (
                <p className="review-card__empty">
                  {tab === 'ongoing'
                    ? 'No ongoing assignments at this time.'
                    : 'No completed assignments recorded yet.'}
                </p>
              ) : (
                <div className="entity-list">
                  {(tab === 'ongoing' ? ongoing : completed).map((req) => (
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
          <span className="drawer__footer-note">ITSD personnel assignment record</span>
          <div className="drawer__footer-actions">
            <Button variant="secondary" onClick={onClose}>Close</Button>
            <Button
              icon={Pencil}
              onClick={() => {
                onClose()
                onEdit(technician)
              }}
            >
              Edit record
            </Button>
          </div>
        </footer>
      </aside>
      </div>
    </div>,
    document.body,
  )
}
