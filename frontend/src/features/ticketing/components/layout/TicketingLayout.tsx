import { useEffect, useRef } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { PAGE_META, ROUTES } from '../../config/navigation'
import { GlobalSearch } from './GlobalSearch'
import { NotificationPanel } from './NotificationPanel'

export function TicketingLayout() {
  const location = useLocation()
  const previousTitleRef = useRef<string | null>(null)
  const meta = PAGE_META[location.pathname] ?? {
    title: 'Page not found',
    breadcrumb: 'Administration',
  }
  const isDashboard =
    location.pathname === '/ticketing' ||
    location.pathname === '/ticketing/' ||
    location.pathname === ROUTES.dashboard

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [location.pathname])

  useEffect(() => {
    if (previousTitleRef.current === null) {
      previousTitleRef.current = document.title
    }
    document.title = meta
      ? `${meta.title} · ITSD Admin Console`
      : 'ITSD Admin Console · City Government of Valencia'
  }, [meta])

  useEffect(() => {
    return () => {
      if (previousTitleRef.current !== null) {
        document.title = previousTitleRef.current
      }
    }
  }, [])

  return (
    <div className="ticketing-app ticketing-workspace">
      <div className="ticketing-topbar no-print">
        <div className="ticketing-topbar__left">
          <div className="header__titles">
            <nav className="breadcrumbs" aria-label="Ticketing breadcrumb">
              <Link to={ROUTES.dashboard} className="breadcrumbs__link">
                ITSD
              </Link>
              {!isDashboard ? (
                <>
                  <ChevronRight
                    size={12}
                    className="breadcrumbs__separator"
                    aria-hidden="true"
                  />
                  <span className="breadcrumbs__item">{meta.breadcrumb}</span>
                </>
              ) : null}
              <ChevronRight
                size={12}
                className="breadcrumbs__separator"
                aria-hidden="true"
              />
              <span className="breadcrumbs__current" aria-current="page">
                {meta.title}
              </span>
            </nav>
            <h1 className="header__page-title">{meta.title}</h1>
          </div>
        </div>

        <div className="ticketing-topbar__right">
          <GlobalSearch />
          <NotificationPanel />
        </div>
      </div>

      <div className="ticketing-workspace__body">
        <Outlet />
      </div>

      <footer className="app-footer no-print">
        <p>City Government of Valencia · Information Technology Services Division</p>
        <p>For authorized ITSD personnel only · Internal administrative system</p>
      </footer>
    </div>
  )
}
