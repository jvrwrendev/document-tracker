import { Link, useLocation } from 'react-router-dom'
import { ChevronRight, Menu } from 'lucide-react'
import { PAGE_META } from '../../config/navigation'
import { IconButton } from '../ui/IconButton'
import { GlobalSearch } from './GlobalSearch'
import { NotificationPanel } from './NotificationPanel'
import { ProfileMenu } from './ProfileMenu'

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const location = useLocation()
  const meta = PAGE_META[location.pathname] ?? {
    title: 'Page not found',
    breadcrumb: 'Administration',
  }
  const isDashboard = location.pathname === '/ticketing' || location.pathname === '/ticketing/dashboard'

  return (
    <header className="header">
      <div className="header__left">
        <IconButton
          icon={Menu}
          label="Open navigation"
          className="header__menu-button"
          onClick={onMenuClick}
        />
        <div className="header__titles">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/ticketing/dashboard" className="breadcrumbs__link">
              ITSD
            </Link>
            {!isDashboard ? (
              <>
                <ChevronRight size={12} className="breadcrumbs__separator" aria-hidden="true" />
                <span className="breadcrumbs__item">{meta.breadcrumb}</span>
              </>
            ) : null}
            <ChevronRight size={12} className="breadcrumbs__separator" aria-hidden="true" />
            <span className="breadcrumbs__current" aria-current="page">
              {meta.title}
            </span>
          </nav>
          <h1 className="header__page-title">{meta.title}</h1>
        </div>
      </div>

      <div className="header__right">
        <GlobalSearch />
        <NotificationPanel />
        <span className="header__divider" aria-hidden="true" />
        <ProfileMenu />
      </div>
    </header>
  )
}
