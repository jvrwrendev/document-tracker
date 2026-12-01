import { NavLink } from 'react-router-dom'
import { CircleDot, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { NAV_ITEMS, NAV_SECTIONS } from '../../config/navigation'
import { useAppData } from '../../context/AppDataContext'
import { cx } from '../../lib/cx'
import { BrandMark } from './BrandMark'

export function Sidebar({
  open,
  collapsed,
  onClose,
  onToggleCollapse,
}: {
  open: boolean
  collapsed: boolean
  onClose: () => void
  onToggleCollapse: () => void
}) {
  const { pendingCount, unreadCount } = useAppData()

  return (
    <>
      <aside
        className={cx('sidebar', open && 'is-open', collapsed && 'sidebar--collapsed')}
        aria-label="Main navigation"
      >
        <div className="sidebar__brand">
          <NavLink to="/ticketing/dashboard" className="sidebar__brand-link" onClick={onClose} title="ITSD Dashboard">
            <BrandMark size={collapsed ? 28 : 34} />
            <span className="sidebar__brand-text">
              <span className="sidebar__brand-name">
                ITSD<span className="sidebar__brand-tag">Admin</span>
              </span>
              <span className="sidebar__brand-sub">City Government of Valencia</span>
            </span>
          </NavLink>
        </div>

        <nav className="sidebar__nav">
          {NAV_SECTIONS.map((section) => {
            const items = NAV_ITEMS.filter((item) => item.section === section.key)
            if (items.length === 0) return null
            return (
              <div className="sidebar__group" key={section.key}>
                <p className="sidebar__section-label">{section.label}</p>
                {items.map((item) => {
                  const Icon = item.icon
                  const count =
                    item.badge === 'pendingRequests'
                      ? pendingCount
                      : item.badge === 'unreadNotifications'
                        ? unreadCount
                        : 0
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={onClose}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) => cx('nav-link', isActive && 'is-active')}
                    >
                      <Icon size={18} strokeWidth={1.9} className="nav-link__icon" aria-hidden="true" />
                      <span className="nav-link__label">{item.label}</span>
                      {count > 0 ? (
                        <span
                          className={cx(
                            'nav-link__badge',
                            item.badge === 'unreadNotifications' && 'nav-link__badge--soft',
                          )}
                          aria-label={`${count} ${item.badge === 'pendingRequests' ? 'pending requests' : 'unread notifications'}`}
                        >
                          {count > 99 ? '99+' : count}
                        </span>
                      ) : null}
                    </NavLink>
                  )
                })}
              </div>
            )
          })}
        </nav>

        <div className="sidebar__footer">
          <button
            type="button"
            className="sidebar__collapse"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
            aria-pressed={collapsed}
            title={collapsed ? 'Expand navigation' : 'Collapse navigation'}
          >
            {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>
          <div className="sidebar__footer-text">
            <div className="sidebar__status">
              <CircleDot size={12} className="sidebar__status-dot" aria-hidden="true" />
              <span>Systems operational</span>
            </div>
            <p className="sidebar__version">ITSD Admin Console · v1.0.0</p>
            <p className="sidebar__copyright">© 2026 City Government of Valencia</p>
          </div>
        </div>
      </aside>
      <div
        className={cx('sidebar-scrim', open && 'is-visible')}
        onClick={onClose}
        aria-hidden="true"
      />
    </>
  )
}
